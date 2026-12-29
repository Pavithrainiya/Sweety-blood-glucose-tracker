const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getPatients,
  assignPatient,
  removePatient,
  getPatientReports,
  getDoctorRequests,
  approveDoctorRequest,
  removeDoctorRequest,
} = require('../controllers/doctorController');

router.use(auth);

// Patient-side consent routes
router.get('/requests', getDoctorRequests);
router.patch('/requests/:id/approve', approveDoctorRequest);
router.delete('/requests/:id', removeDoctorRequest);

// Doctor-only routes
router.get('/patients', auth.requireDoctor, getPatients);
router.post('/patients', auth.requireDoctor, assignPatient);
router.delete('/patients/:patientId', auth.requireDoctor, removePatient);
router.get('/patients/:patientId/reports', auth.requireDoctor, getPatientReports);

module.exports = router;
