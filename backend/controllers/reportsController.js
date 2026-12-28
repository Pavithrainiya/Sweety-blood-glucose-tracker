const pool = require('../config/database');
const { getCached, setCached } = require('../utils/cache');
const { sendReportEmail } = require('../utils/mailer');

function isValidDateStr(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const parts = dateStr.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.getFullYear() === parts[0] && dt.getMonth() === parts[1] - 1 && dt.getDate() === parts[2];
}

function formatYMD(year, month, day) {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTodayStr() {
  const now = new Date();
  return formatYMD(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function calculateStats(readings) {
  if (readings.length === 0) {
    return { count: 0, highest: null, lowest: null, average: null };
  }

  let highest = readings[0].glucose_value;
  let lowest = readings[0].glucose_value;
  let total = 0;

  for (const r of readings) {
    if (r.glucose_value > highest) highest = r.glucose_value;
    if (r.glucose_value < lowest) lowest = r.glucose_value;
    total += r.glucose_value;
  }

  return {
    count: readings.length,
    highest,
    lowest,
    average: Math.round((total / readings.length) * 10) / 10,
  };
}

function getDateRange(type, date) {
  if (type === 'daily') {
    return { start: date, end: date };
  }

  const [year, month] = date.split('-').map(Number);

  if (type === 'month-to-date') {
    return { start: formatYMD(year, month, 1), end: date };
  }

  // Previous full month
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const lastDay = new Date(year, month - 1, 0).getDate();
  return {
    start: formatYMD(prevYear, prevMonth, 1),
    end: formatYMD(prevYear, prevMonth, lastDay),
  };
}

async function buildReportData(userId, type, date) {
  const cacheKey = `reports:${userId}:${type}:${date}`;
  const cached = await getCached(cacheKey);
  if (cached) {
    return cached;
  }

  const dateRange = getDateRange(type, date);
  const result = await pool.query(
    `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date, time_slot, glucose_value, created_at, updated_at
     FROM readings
     WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3
     ORDER BY reading_date ASC,
       CASE time_slot
         WHEN 'Morning (fasting)' THEN 1
         WHEN 'After breakfast' THEN 2
         WHEN 'After lunch' THEN 3
         WHEN 'After dinner' THEN 4
       END`,
    [userId, dateRange.start, dateRange.end]
  );

  const report = {
    reportType: type,
    dateRange,
    stats: calculateStats(result.rows),
    readings: result.rows,
  };

  await setCached(cacheKey, report, 300);
  return report;
}

async function getDailyReport(req, res) {
  const date = req.query.date;
  if (!date) return res.status(400).json({ error: 'Date parameter is required' });
  if (!isValidDateStr(date)) return res.status(400).json({ error: 'Invalid date format' });

  try {
    const report = await buildReportData(req.userId, 'daily', date);
    res.json(report);
  } catch (error) {
    console.error('Daily report error:', error);
    res.status(500).json({ error: 'Server error while generating daily report' });
  }
}

async function getMonthToDateReport(req, res) {
  const date = req.query.date;
  if (!date) return res.status(400).json({ error: 'Date parameter is required' });
  if (!isValidDateStr(date)) return res.status(400).json({ error: 'Invalid date format' });

  try {
    const report = await buildReportData(req.userId, 'month-to-date', date);
    res.json(report);
  } catch (error) {
    console.error('Month-to-date report error:', error);
    res.status(500).json({ error: 'Server error while generating month-to-date report' });
  }
}

async function getMonthlyReport(req, res) {
  const date = req.query.date;
  if (!date) return res.status(400).json({ error: 'Date parameter is required' });
  if (!isValidDateStr(date)) return res.status(400).json({ error: 'Invalid date format' });

  try {
    const report = await buildReportData(req.userId, 'monthly', date);
    res.json(report);
  } catch (error) {
    console.error('Monthly report error:', error);
    res.status(500).json({ error: 'Server error while generating monthly report' });
  }
}

async function emailReports(req, res) {
  const date = req.body.date || getTodayStr();
  if (!isValidDateStr(date)) {
    return res.status(400).json({ error: 'Invalid date format' });
  }

  try {
    const userRes = await pool.query('SELECT name, email FROM users WHERE id = $1', [req.userId]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userRes.rows[0];
    const daily = await buildReportData(req.userId, 'daily', date);
    const monthToDate = await buildReportData(req.userId, 'month-to-date', date);
    const monthly = await buildReportData(req.userId, 'monthly', date);

    await sendReportEmail({
      to: user.email,
      userName: user.name,
      selectedDate: date,
      daily,
      monthToDate,
      monthly,
    });

    res.json({ message: `Report sent to ${user.email}` });
  } catch (error) {
    console.error('Email report error:', error.message);
    res.status(error.statusCode || 500).json({ error: error.message || 'Failed to send report email' });
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
  emailReports,
  buildReportData,
  isValidDateStr,
  getTodayStr,
};
