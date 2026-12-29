const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const test = require('node:test');
const assert = require('node:assert/strict');
const pool = require('../config/database');
const { escapeHtml, buildHtmlEmail } = require('../utils/mailer');
const { register, login } = require('../controllers/authController');
const {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
} = require('../controllers/readingsController');
const {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} = require('../controllers/reportsController');
const {
  assignPatient,
  getPatientReports,
  getDoctorRequests,
  approveDoctorRequest,
  removeDoctorRequest,
} = require('../controllers/doctorController');

function mockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

const createdUserIds = [];

test.after(async () => {
  if (createdUserIds.length > 0) {
    await pool.query('DELETE FROM users WHERE id = ANY($1::int[])', [createdUserIds]);
  }
  await pool.end();
});

test('mailer escapes HTML characters to prevent injection', () => {
  const html = buildHtmlEmail({
    userName: '<script>alert("xss")</script>',
    selectedDate: '2026-10-15',
    daily: { dateRange: { start: '2026-10-15', end: '2026-10-15' }, stats: { count: 0 }, readings: [] },
    monthToDate: { dateRange: { start: '2026-10-01', end: '2026-10-15' }, stats: { count: 0 }, readings: [] },
    monthly: { dateRange: { start: '2026-09-01', end: '2026-09-30' }, stats: { count: 0 }, readings: [] },
  });

  assert.equal(escapeHtml('<b>Hi & "bye"</b>'), '&lt;b&gt;Hi &amp; &quot;bye&quot;&lt;/b&gt;');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('auth rejects invalid email and weak passwords', async () => {
  const badEmailRes = mockRes();
  await register(
    { body: { name: 'Bad', email: 'not-an-email', password: 'Password1!' } },
    badEmailRes
  );
  assert.equal(badEmailRes.statusCode, 400);

  const weakPwRes = mockRes();
  await register(
    { body: { name: 'Weak', email: 'weak@example.com', password: 'weak' } },
    weakPwRes
  );
  assert.equal(weakPwRes.statusCode, 400);
});

test('readings validation, user isolation, reports, and doctor consent flow', async () => {
  const ts = Date.now();
  const patARes = mockRes();
  await register({ body: { name: 'Patient A', email: `pata_${ts}@test.local`, password: 'Password1!' } }, patARes);
  assert.equal(patARes.statusCode, 201);
  createdUserIds.push(patARes.body.user.id);

  const patBRes = mockRes();
  await register({ body: { name: 'Patient B', email: `patb_${ts}@test.local`, password: 'Password1!' } }, patBRes);
  assert.equal(patBRes.statusCode, 201);
  createdUserIds.push(patBRes.body.user.id);

  const docRes = mockRes();
  await register({ body: { name: 'Dr Test', email: `doc_${ts}@test.local`, password: 'Password1!', role: 'doctor' } }, docRes);
  assert.equal(docRes.statusCode, 201);
  createdUserIds.push(docRes.body.user.id);

  const patAId = patARes.body.user.id;
  const patBId = patBRes.body.user.id;
  const docId = docRes.body.user.id;

  // Login works with bcrypt hash
  const loginRes = mockRes();
  await login({ body: { email: `pata_${ts}@test.local`, password: 'Password1!' } }, loginRes);
  assert.equal(loginRes.statusCode, 200);
  assert.ok(loginRes.body.token);

  // Reading validations
  let r = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'Morning (fasting)', glucose_value: '' } }, r);
  assert.equal(r.body.error, 'Please enter a glucose value.');

  r = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'Morning (fasting)', glucose_value: 95.5 } }, r);
  assert.equal(r.body.error, 'Value must be between 40 and 600 mg/dl.');

  r = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2099-01-01', time_slot: 'Morning (fasting)', glucose_value: 100 } }, r);
  assert.equal(r.body.error, 'Date cannot be in the future.');

  // Invalid ID returns 400 instead of 500
  r = mockRes();
  await getReadingById({ userId: patAId, params: { id: 'abc' } }, r);
  assert.equal(r.statusCode, 400);

  // Seed readings for Patient A
  const sep = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-09-10', time_slot: 'Morning (fasting)', glucose_value: 90 } }, sep);
  assert.equal(sep.statusCode, 201);

  const lunch = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'After lunch', glucose_value: 132 } }, lunch);
  assert.equal(lunch.statusCode, 201);

  // Duplicate slot rejected
  r = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'After lunch', glucose_value: 140 } }, r);
  assert.equal(r.body.error, 'You already have an After lunch reading for this date.');

  // Add remaining 3 slots for 2026-10-15
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'Morning (fasting)', glucose_value: 92 } }, mockRes());
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'After breakfast', glucose_value: 120 } }, mockRes());
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'After dinner', glucose_value: 140 } }, mockRes());

  // 5th reading same day rejected
  r = mockRes();
  await createReading({ userId: patAId, body: { reading_date: '2026-10-15', time_slot: 'After lunch', glucose_value: 110 } }, r);
  assert.equal(r.body.error, 'You can add only 4 readings per day.');

  // User isolation: Patient B cannot read, update, or delete Patient A's reading
  r = mockRes();
  await getReadingById({ userId: patBId, params: { id: lunch.body.reading.id } }, r);
  assert.equal(r.statusCode, 404);

  r = mockRes();
  await updateReading({ userId: patBId, params: { id: lunch.body.reading.id }, body: { reading_date: '2026-10-15', time_slot: 'After lunch', glucose_value: 100 } }, r);
  assert.equal(r.statusCode, 404);

  r = mockRes();
  await deleteReading({ userId: patBId, params: { id: lunch.body.reading.id } }, r);
  assert.equal(r.statusCode, 404);

  // Pagination
  r = mockRes();
  await getReadings({ userId: patAId, query: { page: '1', limit: '2' } }, r);
  assert.equal(r.body.readings.length, 2);
  assert.deepEqual(r.body.pagination, { page: 1, limit: 2, total: 5, totalPages: 3 });

  // Reports timezone-safe ranges & 1-decimal avg
  const daily = mockRes();
  await getDailyReport({ userId: patAId, query: { date: '2026-10-15' } }, daily);
  assert.deepEqual(daily.body.dateRange, { start: '2026-10-15', end: '2026-10-15' });
  assert.deepEqual(daily.body.stats, { count: 4, highest: 140, lowest: 92, average: 121 });

  const mtd = mockRes();
  await getMonthToDateReport({ userId: patAId, query: { date: '2026-10-15' } }, mtd);
  assert.deepEqual(mtd.body.dateRange, { start: '2026-10-01', end: '2026-10-15' });

  const monthly = mockRes();
  await getMonthlyReport({ userId: patAId, query: { date: '2026-10-15' } }, monthly);
  assert.deepEqual(monthly.body.dateRange, { start: '2026-09-01', end: '2026-09-30' });
  assert.equal(monthly.body.stats.count, 1);

  // Doctor consent flow: pending -> blocked 403 -> approved -> allowed 200 -> revoked -> blocked 403
  const reqRes = mockRes();
  await assignPatient({ userId: docId, body: { email: `pata_${ts}@test.local` } }, reqRes);
  assert.equal(reqRes.statusCode, 201);

  r = mockRes();
  await getPatientReports({ userId: docId, params: { patientId: patAId }, query: { date: '2026-10-15' } }, r);
  assert.equal(r.statusCode, 403);

  const listReqs = mockRes();
  await getDoctorRequests({ userId: patAId }, listReqs);
  assert.equal(listReqs.body.requests.length, 1);
  assert.equal(listReqs.body.requests[0].status, 'pending');

  const reqId = listReqs.body.requests[0].id;
  const approveRes = mockRes();
  await approveDoctorRequest({ userId: patAId, params: { id: reqId } }, approveRes);
  assert.equal(approveRes.statusCode, 200);

  r = mockRes();
  await getPatientReports({ userId: docId, params: { patientId: patAId }, query: { date: '2026-10-15' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.daily.stats.count, 4);

  const revokeRes = mockRes();
  await removeDoctorRequest({ userId: patAId, params: { id: reqId } }, revokeRes);
  assert.equal(revokeRes.statusCode, 200);

  r = mockRes();
  await getPatientReports({ userId: docId, params: { patientId: patAId }, query: { date: '2026-10-15' } }, r);
  assert.equal(r.statusCode, 403);
});
