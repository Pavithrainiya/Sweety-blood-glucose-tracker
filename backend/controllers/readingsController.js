const pool = require('../config/database');
const { clearUserReportCache } = require('../utils/cache');

const TIME_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidId(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}

function isValidDateStr(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function validateReading(glucoseValue, date, timeSlot) {
  if (glucoseValue === undefined || glucoseValue === null || String(glucoseValue).trim() === '') {
    return 'Please enter a glucose value.';
  }

  const value = Number(glucoseValue);
  if (!Number.isInteger(value) || value < 40 || value > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  if (!isValidDateStr(date)) {
    return 'Please enter a valid date.';
  }

  if (date > getTodayStr()) {
    return 'Date cannot be in the future.';
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return 'Invalid time slot.';
  }

  return null;
}

function duplicateMessage(timeSlot) {
  const article = timeSlot.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${timeSlot} reading for this date.`;
}

const createReading = async (req, res) => {
  const { reading_date, time_slot, glucose_value } = req.body;
  const userId = req.userId;

  try {
    const validationError = validateReading(glucose_value, reading_date, time_slot);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const dailyCount = await pool.query(
      'SELECT COUNT(*) FROM readings WHERE user_id = $1 AND reading_date = $2',
      [userId, reading_date]
    );

    if (parseInt(dailyCount.rows[0].count, 10) >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    const duplicateCheck = await pool.query(
      'SELECT id FROM readings WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3',
      [userId, reading_date, time_slot]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({ error: duplicateMessage(time_slot) });
    }

    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date, time_slot, glucose_value, created_at, updated_at`,
      [userId, reading_date, time_slot, Number(glucose_value)]
    );

    await clearUserReportCache(userId);

    res.status(201).json({
      message: 'Reading created successfully',
      reading: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: duplicateMessage(time_slot || 'Morning (fasting)') });
    }
    if (error.code === '22P02' || error.code === '23514') {
      return res.status(400).json({ error: 'Invalid reading data.' });
    }
    console.error('Create reading error:', error);
    res.status(500).json({ error: 'Server error while creating reading' });
  }
};

// Supports pagination via ?page=1&limit=20
const getReadings = async (req, res) => {
  const userId = req.userId;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;

  try {
    const [countRes, rowsRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1', [userId]),
      pool.query(
        `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date, time_slot, glucose_value, created_at, updated_at
         FROM readings
         WHERE user_id = $1
         ORDER BY reading_date DESC,
           CASE time_slot
             WHEN 'Morning (fasting)' THEN 1
             WHEN 'After breakfast' THEN 2
             WHEN 'After lunch' THEN 3
             WHEN 'After dinner' THEN 4
           END
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      ),
    ]);

    const total = countRes.rows[0].total;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      readings: rowsRes.rows,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('Get readings error:', error);
    res.status(500).json({ error: 'Server error while fetching readings' });
  }
};

const getReadingById = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid reading ID' });
  }

  try {
    const result = await pool.query(
      `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date, time_slot, glucose_value, created_at, updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [Number(id), req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found' });
    }

    res.json({ reading: result.rows[0] });
  } catch (error) {
    console.error('Get reading error:', error);
    res.status(500).json({ error: 'Server error while fetching reading' });
  }
};

const updateReading = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid reading ID' });
  }

  const { reading_date, time_slot, glucose_value } = req.body;
  const userId = req.userId;

  try {
    const existingReading = await pool.query(
      'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
      [Number(id), userId]
    );

    if (existingReading.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found' });
    }

    const validationError = validateReading(glucose_value, reading_date, time_slot);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const duplicateCheck = await pool.query(
      'SELECT id FROM readings WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3 AND id != $4',
      [userId, reading_date, time_slot, Number(id)]
    );

    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({ error: duplicateMessage(time_slot) });
    }

    const dailyCount = await pool.query(
      'SELECT COUNT(*) FROM readings WHERE user_id = $1 AND reading_date = $2 AND id != $3',
      [userId, reading_date, Number(id)]
    );

    if (parseInt(dailyCount.rows[0].count, 10) >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1, time_slot = $2, glucose_value = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS reading_date, time_slot, glucose_value, created_at, updated_at`,
      [reading_date, time_slot, Number(glucose_value), Number(id), userId]
    );

    await clearUserReportCache(userId);

    res.json({
      message: 'Reading updated successfully',
      reading: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: duplicateMessage(time_slot || 'Morning (fasting)') });
    }
    if (error.code === '22P02' || error.code === '23514') {
      return res.status(400).json({ error: 'Invalid reading data.' });
    }
    console.error('Update reading error:', error);
    res.status(500).json({ error: 'Server error while updating reading' });
  }
};

const deleteReading = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid reading ID' });
  }

  try {
    const result = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [Number(id), req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found' });
    }

    await clearUserReportCache(req.userId);

    res.json({ message: 'Reading deleted successfully' });
  } catch (error) {
    console.error('Delete reading error:', error);
    res.status(500).json({ error: 'Server error while deleting reading' });
  }
};

module.exports = {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
};
