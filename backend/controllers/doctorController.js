const pool = require('../config/database');
const { buildReportData, isValidDateStr, getTodayStr } = require('./reportsController');
const { sendPatientAssignedEmail } = require('../utils/mailer');

function isValidId(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}

const getPatients = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, dp.status,
              CASE WHEN dp.status = 'approved' THEN COUNT(r.id)::int ELSE 0 END AS total_readings,
              CASE WHEN dp.status = 'approved' THEN TO_CHAR(MAX(r.reading_date), 'YYYY-MM-DD') ELSE NULL END AS last_reading_date
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       LEFT JOIN readings r ON r.user_id = u.id
       WHERE dp.doctor_id = $1
       GROUP BY u.id, u.name, u.email, dp.status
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
  if (!email || !email.trim()) {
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
      `INSERT INTO doctor_patients (doctor_id, patient_id, status)
       VALUES ($1, $2, 'pending')
       ON CONFLICT (doctor_id, patient_id) DO NOTHING
       RETURNING id, status`,
      [req.userId, patient.id]
    );

    const isNew = insertRes.rows.length > 0;
    let emailSent = false;

    if (isNew) {
      const doctorRes = await pool.query('SELECT name, email FROM users WHERE id = $1', [req.userId]);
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
      }
    }

    let message = `A request for ${patient.name} already exists.`;
    if (isNew && emailSent) {
      message = `Access request sent to ${patient.name} (${patient.email}). Waiting for approval.`;
    } else if (isNew) {
      message = `Access request created for ${patient.name}. Waiting for approval.`;
    }

    res.status(201).json({
      message,
      patient: { ...patient, status: isNew ? 'pending' : undefined },
      emailSent,
    });
  } catch (error) {
    console.error('Assign patient error:', error);
    res.status(500).json({ error: 'Server error while assigning patient' });
  }
};

const removePatient = async (req, res) => {
  if (!isValidId(req.params.patientId)) {
    return res.status(400).json({ error: 'Invalid patient ID' });
  }

  try {
    await pool.query(
      'DELETE FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2',
      [req.userId, Number(req.params.patientId)]
    );
    res.json({ message: 'Patient removed' });
  } catch (error) {
    console.error('Remove patient error:', error);
    res.status(500).json({ error: 'Server error while removing patient' });
  }
};

const getPatientReports = async (req, res) => {
  const { patientId } = req.params;
  if (!isValidId(patientId)) {
    return res.status(400).json({ error: 'Invalid patient ID' });
  }

  const date = req.query.date || getTodayStr();
  if (!isValidDateStr(date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }

  try {
    const linkRes = await pool.query(
      `SELECT u.id, u.name, u.email, dp.status
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       WHERE dp.doctor_id = $1 AND dp.patient_id = $2`,
      [req.userId, Number(patientId)]
    );

    if (linkRes.rows.length === 0) {
      return res.status(403).json({ error: 'Patient is not assigned to you' });
    }

    if (linkRes.rows[0].status !== 'approved') {
      return res.status(403).json({ error: 'Waiting for patient approval before viewing reports.' });
    }

    const daily = await buildReportData(Number(patientId), 'daily', date);
    const monthToDate = await buildReportData(Number(patientId), 'month-to-date', date);
    const monthly = await buildReportData(Number(patientId), 'monthly', date);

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

// Patient endpoints to review, approve, or revoke doctor access
const getDoctorRequests = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT dp.id, dp.status, dp.created_at, u.id AS doctor_id, u.name AS doctor_name, u.email AS doctor_email
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.doctor_id
       WHERE dp.patient_id = $1
       ORDER BY dp.created_at DESC`,
      [req.userId]
    );
    res.json({ requests: result.rows });
  } catch (error) {
    console.error('Get doctor requests error:', error);
    res.status(500).json({ error: 'Server error while fetching doctor requests' });
  }
};

const approveDoctorRequest = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid request ID' });
  }

  try {
    const result = await pool.query(
      `UPDATE doctor_patients
       SET status = 'approved'
       WHERE id = $1 AND patient_id = $2
       RETURNING id, status`,
      [Number(req.params.id), req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json({ message: 'Doctor access approved', request: result.rows[0] });
  } catch (error) {
    console.error('Approve doctor request error:', error);
    res.status(500).json({ error: 'Server error while approving request' });
  }
};

const removeDoctorRequest = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid request ID' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM doctor_patients WHERE id = $1 AND patient_id = $2 RETURNING id',
      [Number(req.params.id), req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json({ message: 'Doctor access removed' });
  } catch (error) {
    console.error('Remove doctor request error:', error);
    res.status(500).json({ error: 'Server error while removing request' });
  }
};

module.exports = {
  getPatients,
  assignPatient,
  removePatient,
  getPatientReports,
  getDoctorRequests,
  approveDoctorRequest,
  removeDoctorRequest,
};
