const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
  emailReports,
} = require('../controllers/reportsController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/daily', getDailyReport);
router.get('/month-to-date', getMonthToDateReport);
router.get('/monthly', getMonthlyReport);
router.post('/email', emailReports);

module.exports = router;
