const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { Queue, Worker } = require('bullmq');
const pool = require('../config/database');

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function logMissingReadingReminders(dateStr = getTodayStr()) {
  const result = await pool.query(
    `SELECT u.id, u.name, u.email, COUNT(r.id)::int AS reading_count
     FROM users u
     LEFT JOIN readings r
       ON r.user_id = u.id AND r.reading_date = $1
     WHERE u.role = 'patient'
     GROUP BY u.id, u.name, u.email
     HAVING COUNT(r.id) < 4
     ORDER BY u.id`,
    [dateStr]
  );

  if (result.rows.length === 0) {
    console.log(`[Reminder Job] ${dateStr}: All patients have logged 4 readings.`);
    return [];
  }

  for (const user of result.rows) {
    const remaining = 4 - user.reading_count;
    console.log(
      `[Reminder Job] ${dateStr}: ${user.name} (${user.email}) has ${user.reading_count}/4 readings (${remaining} remaining).`
    );
  }
  return result.rows;
}

function parseRedisConnection(urlStr) {
  const parsed = new URL(urlStr);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    password: parsed.password || undefined,
    maxRetriesPerRequest: null,
  };
}

function startReminderWorker() {
  if (!process.env.REDIS_URL) {
    return null;
  }

  const connection = parseRedisConnection(process.env.REDIS_URL);
  const queue = new Queue('daily-reminders', { connection });

  const worker = new Worker(
    'daily-reminders',
    async (job) => {
      await logMissingReadingReminders(job.data?.date);
    },
    { connection }
  );

  worker.on('failed', (job, err) => {
    console.error(`[Reminder Job] Job ${job?.id} failed:`, err.message);
  });

  // Schedule repeatable daily check at 20:00 server time
  queue
    .add(
      'check-missing-readings',
      {},
      {
        repeat: { pattern: '0 20 * * *' },
        jobId: 'daily-missing-readings-check',
      }
    )
    .then(() => console.log('BullMQ daily reminder job scheduled (20:00 daily)'))
    .catch((err) => console.warn('Could not schedule BullMQ job:', err.message));

  return { queue, worker };
}

if (require.main === module) {
  logMissingReadingReminders()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = {
  logMissingReadingReminders,
  startReminderWorker,
};
