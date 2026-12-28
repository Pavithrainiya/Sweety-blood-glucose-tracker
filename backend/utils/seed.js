const bcrypt = require('bcrypt');
const pool = require('../config/database');
const setupDatabase = require('./setupDatabase');

const TIME_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner'
];

// Generate random glucose values based on time slot
function getRandomGlucoseValue(timeSlot) {
  switch (timeSlot) {
    case 'Morning (fasting)':
      return Math.floor(Math.random() * (110 - 70 + 1)) + 70; // 70-110
    case 'After breakfast':
      return Math.floor(Math.random() * (180 - 120 + 1)) + 120; // 120-180
    case 'After lunch':
      return Math.floor(Math.random() * (160 - 110 + 1)) + 110; // 110-160
    case 'After dinner':
      return Math.floor(Math.random() * (170 - 115 + 1)) + 115; // 115-170
    default:
      return Math.floor(Math.random() * (140 - 90 + 1)) + 90;
  }
}

// Generate date in YYYY-MM-DD format
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function seedDatabase() {
  try {
    console.log('Starting database seed...');
    
    // First, set up the database schema
    await setupDatabase();
    
    // Check if demo user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      ['demo@sweety.com']
    );
    
    let userId;
    
    if (existingUser.rows.length > 0) {
      console.log('Demo user already exists, using existing user...');
      userId = existingUser.rows[0].id;
      
      // Clear existing readings for demo user
      await pool.query('DELETE FROM readings WHERE user_id = $1', [userId]);
      console.log('Cleared existing readings for demo user');
    } else {
      // Create demo user
      const hashedPassword = await bcrypt.hash('demo123', 10);
      const userResult = await pool.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
        ['Demo User', 'demo@sweety.com', hashedPassword]
      );
      userId = userResult.rows[0].id;
      console.log('Created demo user (email: demo@sweety.com, password: demo123)');
    }
    
    // Generate readings for the last 60 days
    const readings = [];
    const today = new Date();
    
    for (let daysAgo = 60; daysAgo >= 0; daysAgo--) {
      const date = new Date(today);
      date.setDate(date.getDate() - daysAgo);
      const dateStr = formatDate(date);
      
      // Randomly add 2-4 readings per day
      const numReadings = Math.floor(Math.random() * 3) + 2; // 2, 3, or 4 readings
      const selectedSlots = [];
      
      // Randomly select time slots
      const availableSlots = [...TIME_SLOTS];
      for (let i = 0; i < numReadings; i++) {
        const randomIndex = Math.floor(Math.random() * availableSlots.length);
        selectedSlots.push(availableSlots[randomIndex]);
        availableSlots.splice(randomIndex, 1);
      }
      
      // Create readings for selected slots
      for (const slot of selectedSlots) {
        readings.push({
          userId,
          date: dateStr,
          timeSlot: slot,
          value: getRandomGlucoseValue(slot)
        });
      }
    }
    
    // Insert all readings
    console.log(`Inserting ${readings.length} sample readings...`);
    
    for (const reading of readings) {
      await pool.query(
        'INSERT INTO readings (user_id, reading_date, time_slot, glucose_value) VALUES ($1, $2, $3, $4)',
        [reading.userId, reading.date, reading.timeSlot, reading.value]
      );
    }
    
    console.log('\n=================================');
    console.log('Database seeded successfully!');
    console.log('=================================');
    console.log('\nDemo Account:');
    console.log('  Email: demo@sweety.com');
    console.log('  Password: demo123');
    console.log(`\nGenerated ${readings.length} readings over the last 60 days`);
    console.log('=================================\n');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seedDatabase;
