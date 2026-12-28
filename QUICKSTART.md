# Quick Start Guide

## Prerequisites Check

Before starting, verify you have:
- ✅ Node.js installed: `node --version` (should be v14+)
- ✅ PostgreSQL installed: `psql --version` (should be v12+)
- ✅ PostgreSQL running: `pg_isready` or check services

## Step-by-Step Setup (5 minutes)

### 1. Create PostgreSQL Database

```bash
# Connect to PostgreSQL (you may need to enter your postgres password)
psql -U postgres

# In the PostgreSQL prompt:
CREATE DATABASE sweety_db;
\q
```

### 2. Seed the Database

```bash
cd backend
npm run seed
```

**Expected output:**
```
Database seeded successfully!
=================================
Demo Account:
  Email: demo@sweety.com
  Password: demo123

Generated XXX readings over the last 60 days
=================================
```

### 3. Start the Backend (Terminal 1)

```bash
cd backend
npm run dev
```

**Expected output:**
```
Server is running on port 5000
Connected to PostgreSQL database
```

### 4. Start the Frontend (Terminal 2)

Open a NEW terminal window:

```bash
cd frontend
npm start
```

**Expected output:**
```
Compiled successfully!
App running at: http://localhost:3000
```

## Test the Application

### Login Test
1. Browser should open automatically to `http://localhost:3000`
2. Click "Log in"
3. Enter:
   - Email: `demo@sweety.com`
   - Password: `demo123`
4. Click "Log In"
5. ✅ You should see the Dashboard

### Readings Test
1. Click "Readings" in the navigation
2. ✅ You should see 60 days of sample readings grouped by date
3. Click "+ Add Reading"
4. Fill in the form:
   - Date: Select today
   - Time Slot: Select "Morning (fasting)"
   - Glucose Value: Enter `95`
5. Click "Add Reading"
6. ✅ The new reading should appear at the top

### Validation Test
1. Try to add another "Morning (fasting)" reading for today
2. ✅ You should see error: "You already have a Morning (fasting) reading for this date."

### Edit Test
1. Click the ✏️ (edit) button on any reading
2. Change the glucose value
3. Click "Update Reading"
4. ✅ The reading should update

### Delete Test
1. Click the 🗑️ (delete) button on a reading
2. Confirm deletion
3. ✅ The reading should disappear

### Reports Test
1. Click "Reports" in the navigation
2. Select today's date in the date picker
3. ✅ You should see three report cards:
   - **Daily Report**: Shows readings for today
   - **Month-to-Date Report**: Shows readings from 1st of month to today
   - **Monthly Report**: Shows readings from the previous month
4. Each report should display:
   - Total Readings count
   - Average glucose level
   - Highest reading
   - Lowest reading

### Registration Test
1. Log out (click "Logout" button)
2. Click "Sign up"
3. Enter:
   - Name: Your Name
   - Email: test@example.com
   - Password: test123
   - Confirm Password: test123
4. Click "Sign Up"
5. ✅ You should be logged in automatically and see an empty Dashboard

## Common Issues

### "Connection refused" error
- Make sure PostgreSQL is running
- Check your database credentials in `backend/.env`

### "Port 5000 already in use"
- Another app is using port 5000
- Change PORT in `backend/.env` to 5001
- Update `frontend/.env` with new URL: `http://localhost:5001/api`

### "Module not found" errors
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Database already exists error
```bash
# If you need to start fresh:
psql -U postgres
DROP DATABASE sweety_db;
CREATE DATABASE sweety_db;
\q

# Then run seed again:
cd backend
npm run seed
```

## Success! 🎉

If all tests pass, your Sweety Blood Glucose Tracker is working perfectly!

**Next Steps:**
- Explore the full README.md for detailed documentation
- Check the code structure in backend/ and frontend/
- Try creating your own test user and readings
