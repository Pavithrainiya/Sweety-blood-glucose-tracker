const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getPatients,
  assignPatient,
  removePatient,
  getPatientReports,
} = require('../controllers/doctorController');

router.use(auth);
router.use(auth.requireDoctor);

router.get('/patients', getPatients);
router.post('/patients', assignPatient);
router.delete('/patients/:patientId', removePatient);
router.get('/patients/:patientId/reports', getPatientReports);

module.exports = router;
