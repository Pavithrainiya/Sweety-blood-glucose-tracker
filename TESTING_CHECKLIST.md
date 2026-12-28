# Testing Checklist for Sweety Blood Glucose Tracker

## ✅ Pre-Testing Setup

- [ ] PostgreSQL is installed and running
- [ ] Database `sweety_db` is created
- [ ] Backend dependencies installed (`cd backend && npm install`)
- [ ] Frontend dependencies installed (`cd frontend && npm install`)
- [ ] Backend `.env` file configured with database credentials
- [ ] Frontend `.env` file configured with API URL
- [ ] Database seeded with demo data (`npm run seed`)
- [ ] Backend server running on port 5000
- [ ] Frontend app running on port 3000

---

## 🔐 Authentication Tests

### Registration
- [ ] Navigate to `/register`
- [ ] Submit empty form → Should show validation errors
- [ ] Submit with password < 6 chars → Should show "Password must be at least 6 characters long"
- [ ] Submit with mismatched passwords → Should show "Passwords do not match"
- [ ] Register with valid credentials → Should redirect to dashboard
- [ ] Try to register with same email → Should show "Email already registered"

### Login
- [ ] Navigate to `/login`
- [ ] Submit with wrong credentials → Should show "Invalid email or password"
- [ ] Login with demo account (demo@sweety.com / demo123) → Should redirect to dashboard
- [ ] After login, JWT token should be stored in localStorage
- [ ] After login, user object should be stored in localStorage

### Protected Routes
- [ ] Try accessing `/dashboard` without login → Should redirect to `/login`
- [ ] Try accessing `/readings` without login → Should redirect to `/login`
- [ ] Try accessing `/reports` without login → Should redirect to `/login`
- [ ] After login, all protected routes should be accessible

### Logout
- [ ] Click logout button → Should clear localStorage
- [ ] After logout → Should redirect to login page
- [ ] After logout → Cannot access protected routes

---

## 📊 Readings Management Tests

### View Readings
- [ ] Navigate to `/readings`
- [ ] Should see readings grouped by date (most recent first)
- [ ] Each reading should display:
  - [ ] Date
  - [ ] Time slot with color badge
  - [ ] Glucose value in mg/dl
  - [ ] Edit and delete buttons
- [ ] Empty state message if no readings exist

### Add Reading - Valid Cases
- [ ] Click "+ Add Reading"
- [ ] Form should appear with:
  - [ ] Date field (default: today, max: today)
  - [ ] Time slot dropdown (4 options)
  - [ ] Glucose value input field
- [ ] Add reading with value 100 → Success
- [ ] Add reading with value 40 → Success (minimum)
- [ ] Add reading with value 600 → Success (maximum)
- [ ] After successful add → Form closes and reading appears in list

### Add Reading - Validation Tests
- [ ] Leave glucose value empty → "Please enter a glucose value."
- [ ] Enter glucose value 39 → "Value must be between 40 and 600 mg/dl."
- [ ] Enter glucose value 601 → "Value must be between 40 and 600 mg/dl."
- [ ] Enter glucose value 100.5 → "Value must be between 40 and 600 mg/dl." (must be integer)
- [ ] Select future date → "Date cannot be in the future."
- [ ] Add 2nd reading for same slot on same day → "You already have an [slot name] reading for this date."
- [ ] Add 5th reading in one day → "You can add only 4 readings per day."

### Edit Reading
- [ ] Click edit (✏️) button on any reading
- [ ] Form should pre-fill with existing data
- [ ] Change glucose value → Update successful
- [ ] Change date → Update successful (respecting all validation rules)
- [ ] Change time slot → Update successful (respecting duplicate rules)
- [ ] Try to change to duplicate slot → Should show error
- [ ] Click cancel → Form closes without changes

### Delete Reading
- [ ] Click delete (🗑️) button on any reading
- [ ] Confirmation dialog appears
- [ ] Click cancel → Reading not deleted
- [ ] Click OK → Reading deleted and disappears from list
- [ ] After delete → Stats should update

---

## 📈 Reports Tests

### Report Page Layout
- [ ] Navigate to `/reports`
- [ ] Should see date picker (default: today, max: today)
- [ ] Should see three report cards:
  - [ ] Daily Report
  - [ ] Month-to-Date Report
  - [ ] Monthly Report

### Daily Report
- [ ] Select a date with readings
- [ ] Should display:
  - [ ] Title: "Daily Report"
  - [ ] Date range: Selected date
  - [ ] Total Readings count
  - [ ] Average glucose (1 decimal)
  - [ ] Highest glucose value
  - [ ] Lowest glucose value
  - [ ] List of all readings for that day
- [ ] Select a date with no readings → "No readings available for this period"

### Month-to-Date Report
- [ ] Select date in middle of month (e.g., 15th)
- [ ] Should display:
  - [ ] Title: "Month-to-Date Report"
  - [ ] Date range: "1st of month – Selected date"
  - [ ] Statistics for all readings in that range
- [ ] Stats should be accurate (manually verify a few)

### Monthly Report (Previous Month)
- [ ] Select any date
- [ ] Should display:
  - [ ] Title: "Monthly Report"
  - [ ] Date range: "1st of previous month – Last day of previous month"
  - [ ] Statistics for entire previous month
- [ ] Example: If selected date is Oct 15, should show Sep 1 - Sep 30

### Report Date Changes
- [ ] Change date in picker
- [ ] All three reports should update automatically
- [ ] No loading flickers (should be smooth)

### Report Statistics Accuracy
- [ ] Pick a day with known readings
- [ ] Verify average is correct (sum / count, rounded to 1 decimal)
- [ ] Verify highest value is correct
- [ ] Verify lowest value is correct
- [ ] Verify count matches visible readings

---

## 🎨 UI/UX Tests

### Navigation
- [ ] Navbar appears on all protected pages
- [ ] Clicking "Sweety" logo → Redirects to dashboard
- [ ] "Dashboard" link works
- [ ] "Readings" link works
- [ ] "Reports" link works
- [ ] Active page link is visually distinct
- [ ] User name displays in navbar
- [ ] Logout button works

### Responsive Design
- [ ] Test on desktop (> 1024px) → Layout looks good
- [ ] Test on tablet (768px - 1024px) → Layout adjusts
- [ ] Test on mobile (< 768px) → Layout is mobile-friendly
- [ ] Forms are usable on mobile
- [ ] Tables/cards stack properly on mobile

### Loading States
- [ ] Initial page load shows loading indicator
- [ ] Form submissions show loading state (button disabled)
- [ ] Reports page shows loading while fetching

### Error Handling
- [ ] API errors display user-friendly messages
- [ ] Network errors are caught and displayed
- [ ] 401 errors redirect to login
- [ ] Form validation errors are clear and specific

---

## 🔧 Backend API Tests

### Authentication Endpoints
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123"}'
# Expected: 201, returns user and token

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@sweety.com","password":"demo123"}'
# Expected: 200, returns user and token

# Get Current User (replace TOKEN)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns user object
```

### Readings Endpoints
```bash
# Create Reading (replace TOKEN)
curl -X POST http://localhost:5000/api/readings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"reading_date":"2026-12-28","time_slot":"Morning (fasting)","glucose_value":95}'
# Expected: 201, returns created reading

# Get All Readings
curl -X GET http://localhost:5000/api/readings \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns array of readings

# Update Reading (replace ID and TOKEN)
curl -X PUT http://localhost:5000/api/readings/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"reading_date":"2026-12-28","time_slot":"Morning (fasting)","glucose_value":100}'
# Expected: 200, returns updated reading

# Delete Reading (replace ID and TOKEN)
curl -X DELETE http://localhost:5000/api/readings/1 \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns success message
```

### Reports Endpoints
```bash
# Daily Report (replace TOKEN and DATE)
curl -X GET "http://localhost:5000/api/reports/daily?date=2026-12-28" \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns report with stats and readings

# Month-to-Date Report
curl -X GET "http://localhost:5000/api/reports/month-to-date?date=2026-12-28" \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns report with stats

# Monthly Report
curl -X GET "http://localhost:5000/api/reports/monthly?date=2026-12-28" \
  -H "Authorization: Bearer TOKEN"
# Expected: 200, returns report with stats
```

---

## 🎯 Business Logic Verification

### Time Slots
- [ ] Exactly 4 time slots are supported
- [ ] Slots are: Morning (fasting), After breakfast, After lunch, After dinner
- [ ] Slots display in correct order throughout app

### Validation Rules
- [ ] ✅ Value is required
- [ ] ✅ Value must be integer between 40-600
- [ ] ✅ Only one reading per slot per day
- [ ] ✅ Maximum 4 readings per day
- [ ] ✅ Date cannot be in the future

### Reports Logic
- [ ] Daily: Shows selected date only
- [ ] Month-to-Date: Shows 1st of month → selected date
- [ ] Monthly: Shows entire previous month (not current month)
- [ ] Average is rounded to 1 decimal place
- [ ] Empty states display when no data

### Data Isolation
- [ ] Users only see their own readings
- [ ] Cannot access other users' data via API
- [ ] Cannot edit other users' readings

---

## ✅ Final Verification

- [ ] All required features implemented
- [ ] All validation rules working
- [ ] All three report types working correctly
- [ ] Demo account with seed data works
- [ ] README.md is comprehensive
- [ ] .env.example files present
- [ ] Code is well-structured and commented
- [ ] No console errors in browser
- [ ] No unhandled errors in backend logs

---

## 📸 Screenshots/Recording Checklist

For submission, capture:
- [ ] Login page
- [ ] Dashboard page
- [ ] Readings page with data
- [ ] Add reading form
- [ ] Validation error example
- [ ] Reports page with all three reports
- [ ] Mobile responsive view

Or record a 2-3 minute video showing:
1. Login with demo account
2. View readings
3. Add a new reading
4. Edit a reading
5. View all three reports
6. Validation error example

---

**Testing Status:** ⬜ Not Started | 🟡 In Progress | ✅ Complete

**Date Tested:** __________
**Tester:** __________
**Result:** ⬜ Pass | ⬜ Fail
