const pool = require('../config/database');
const { buildReportData, isValidDateStr, getTodayStr } = require('./reportsController');
const { sendPatientAssignedEmail } = require('../utils/mailer');

const getPatients = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email,
              COUNT(r.id)::int AS total_readings,
              TO_CHAR(MAX(r.reading_date), 'YYYY-MM-DD') AS last_reading_date
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       LEFT JOIN readings r ON r.user_id = u.id
       WHERE dp.doctor_id = $1
       GROUP BY u.id, u.name, u.email
       ORDER BY u.name ASC`,
      [req.userId]
    );
    res.json({ patients: result.rows });
  } catch (error) {
    console.error('Doctor list patients error:', error);
    res.status(500).json({ error: 'Server error while fetching patients' });
  }
};

const assignPatient = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Patient email is required' });
  }

  try {
    const patientRes = await pool.query(
      "SELECT id, name, email FROM users WHERE email = $1 AND role = 'patient'",
      [email.toLowerCase().trim()]
    );

    if (patientRes.rows.length === 0) {
      return res.status(404).json({ error: 'No patient account found with that email' });
    }

    const patient = patientRes.rows[0];
    const insertRes = await pool.query(
      'INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2) ON CONFLICT (doctor_id, patient_id) DO NOTHING RETURNING id',
      [req.userId, patient.id]
    );

    const isNew = insertRes.rows.length > 0;
    let emailSent = false;
    let emailError = null;

    if (isNew) {
      const doctorRes = await pool.query(
        'SELECT name, email FROM users WHERE id = $1',
        [req.userId]
      );
      const doctor = doctorRes.rows[0];

      try {
        await sendPatientAssignedEmail({
          to: patient.email,
          patientName: patient.name,
          doctorName: doctor?.name || 'Your doctor',
          doctorEmail: doctor?.email || '',
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn('Assignment email failed:', mailErr.message);
        emailError = mailErr.message;
      }
    }

    let message = `${patient.name} is already assigned to you.`;
    if (isNew && emailSent) {
      message = `Assigned ${patient.name} and sent notification email to ${patient.email}.`;
    } else if (isNew) {
      message = `Assigned ${patient.name} (notification email could not be sent).`;
    }

    res.status(201).json({
      message,
      patient,
      emailSent,
      emailError,
    });
  } catch (error) {
    console.error('Assign patient error:', error);
    res.status(500).json({ error: 'Server error while assigning patient' });
  }
};

const removePatient = async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2',
      [req.userId, req.params.patientId]
    );
    res.json({ message: 'Patient removed' });
  } catch (error) {
    console.error('Remove patient error:', error);
    res.status(500).json({ error: 'Server error while removing patient' });
  }
};

const getPatientReports = async (req, res) => {
  const { patientId } = req.params;
  const date = req.query.date || getTodayStr();

  if (!isValidDateStr(date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }

  try {
    const linkRes = await pool.query(
      `SELECT u.id, u.name, u.email
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       WHERE dp.doctor_id = $1 AND dp.patient_id = $2`,
      [req.userId, patientId]
    );

    if (linkRes.rows.length === 0) {
      return res.status(403).json({ error: 'Patient is not assigned to you' });
    }

    const [daily, monthToDate, monthly] = await Promise.all([
      buildReportData(patientId, 'daily', date),
      buildReportData(patientId, 'month-to-date', date),
      buildReportData(patientId, 'monthly', date),
    ]);

    res.json({
      patient: linkRes.rows[0],
      daily,
      monthToDate,
      monthly,
    });
  } catch (error) {
    console.error('Doctor patient reports error:', error);
    res.status(500).json({ error: 'Server error while generating patient reports' });
  }
};

module.exports = {
  getPatients,
  assignPatient,
  removePatient,
  getPatientReports,
};
