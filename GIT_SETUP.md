# Git Repository Setup Guide

This guide helps you create a GitHub repository with proper commit history (not one big commit).

## 📦 Initial Setup

### 1. Create GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click "New Repository"
3. Name it: `sweety-blood-glucose-tracker`
4. Description: "Blood glucose tracking web app for diabetes patients"
5. Set to **Public**
6. ❌ Don't initialize with README, .gitignore, or license (we have them)
7. Click "Create repository"

### 2. Initialize Local Git Repository

```bash
# Navigate to project root
cd "SWEETY BLOOD GLUCOSE TRACKER"

# Initialize git
git init

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/sweety-blood-glucose-tracker.git
```

## 📝 Commit Strategy (Regular Commits)

Instead of one big commit, we'll create logical commits:

### Commit 1: Initial Project Setup

```bash
git add .gitignore README.md QUICKSTART.md TESTING_CHECKLIST.md PROJECT_SUMMARY.md GIT_SETUP.md
git add backend/package.json backend/.env.example
git add frontend/package.json frontend/.env.example

git commit -m "Initial project setup with documentation

- Add comprehensive README with installation guide
- Add QUICKSTART guide for 5-minute setup
- Add testing checklist for QA
- Add project summary documentation
- Configure package.json for backend and frontend
- Add .env.example files for configuration"
```

### Commit 2: Backend Database Setup

```bash
git add backend/config/
git add backend/utils/setupDatabase.js

git commit -m "Add database configuration and schema

- Create PostgreSQL connection setup
- Define users and readings table schema
- Add indexes for performance
- Create database setup utility script"
```

### Commit 3: Backend Authentication

```bash
git add backend/middleware/auth.js
git add backend/controllers/authController.js
git add backend/routes/auth.js

git commit -m "Implement user authentication system

- Add JWT-based authentication middleware
- Create register endpoint with bcrypt password hashing
- Create login endpoint with token generation
- Add get current user endpoint
- Implement password validation (min 6 chars)"
```

### Commit 4: Backend Readings CRUD

```bash
git add backend/controllers/readingsController.js
git add backend/routes/readings.js

git commit -m "Implement readings CRUD with validation

- Create reading with full validation (40-600 mg/dl)
- Get all readings for authenticated user
- Update existing readings
- Delete readings
- Enforce business rules:
  * One reading per time slot per day
  * Maximum 4 readings per day
  * Date cannot be in future"
```

### Commit 5: Backend Reports

```bash
git add backend/controllers/reportsController.js
git add backend/routes/reports.js
git add backend/server.js

git commit -m "Add reports endpoints and configure server

- Daily report for selected date
- Month-to-date report (1st to selected date)
- Monthly report (entire previous month)
- Calculate stats: highest, lowest, average, count
- Configure Express server with all routes"
```

### Commit 6: Seed Script

```bash
git add backend/utils/seed.js

git commit -m "Add database seed script with demo data

- Create demo user (demo@sweety.com / demo123)
- Generate 60 days of realistic readings
- Vary readings by time slot with appropriate ranges
- Support re-running seed without duplicates"
```

### Commit 7: Frontend Base Setup

```bash
git add frontend/src/index.js
git add frontend/src/App.js
git add frontend/src/App.css
git add frontend/public/

git commit -m "Setup React app structure and routing

- Configure React Router with protected routes
- Setup base app layout and styling
- Add global CSS and theme colors"
```

### Commit 8: Frontend Authentication

```bash
git add frontend/src/services/api.js
git add frontend/src/services/authService.js
git add frontend/src/context/AuthContext.js
git add frontend/src/components/PrivateRoute.js
git add frontend/src/pages/Login.js
git add frontend/src/pages/Register.js
git add frontend/src/pages/Auth.css

git commit -m "Implement frontend authentication flow

- Create API service with Axios interceptors
- Add auth service for login/register/logout
- Create AuthContext for global auth state
- Build login and register pages with validation
- Add PrivateRoute component for route protection
- Store JWT token in localStorage"
```

### Commit 9: Frontend Navigation & Dashboard

```bash
git add frontend/src/components/Navbar.js
git add frontend/src/components/Navbar.css
git add frontend/src/pages/Dashboard.js
git add frontend/src/pages/Dashboard.css

git commit -m "Add navigation and dashboard page

- Create responsive navbar with user info
- Add dashboard with feature cards
- Link to readings and reports sections
- Display user greeting and logout option"
```

### Commit 10: Frontend Readings Management

```bash
git add frontend/src/services/readingsService.js
git add frontend/src/components/ReadingForm.js
git add frontend/src/components/ReadingForm.css
git add frontend/src/components/ReadingsList.js
git add frontend/src/components/ReadingsList.css
git add frontend/src/pages/Readings.js
git add frontend/src/pages/Readings.css

git commit -m "Build readings management interface

- Create readings service for API calls
- Build form component with validation
- Create readings list with color-coded slots
- Group readings by date
- Add edit and delete functionality
- Display empty states"
```

### Commit 11: Frontend Reports

```bash
git add frontend/src/services/reportsService.js
git add frontend/src/components/ReportCard.js
git add frontend/src/components/ReportCard.css
git add frontend/src/pages/Reports.js
git add frontend/src/pages/Reports.css

git commit -m "Implement reports with three report types

- Create reports service
- Build report card component for stats display
- Add date selector for report filtering
- Display daily, month-to-date, and monthly reports
- Show highest, lowest, average, and count
- Add empty states for no data"
```

### Commit 12: Final Polish

```bash
git add .

git commit -m "Final polish and production readiness

- Add responsive design improvements
- Enhance error handling and user feedback
- Optimize loading states
- Add demo account info to login page
- Final documentation updates"
```

## 🚀 Push to GitHub

```bash
# Push all commits to GitHub
git branch -M main
git push -u origin main
```

## ✅ Verify on GitHub

After pushing, verify:
- [ ] All 12 commits are visible in commit history
- [ ] README.md displays nicely on repository home
- [ ] All files are present
- [ ] .env files are NOT pushed (only .env.example)
- [ ] node_modules are NOT pushed

## 📸 Repository Settings

After pushing, consider:

1. **Add Topics**: 
   - `react`, `nodejs`, `postgresql`, `express`, `blood-glucose-tracker`, `diabetes`, `health-app`

2. **Update Description**:
   - "Full-stack blood glucose tracking app for diabetes patients. Built with React, Node.js, Express, and PostgreSQL. Features authentication, CRUD operations, and insightful reports."

3. **Add Website** (after deployment):
   - Your deployment URL

## 🔐 Security Notes

**Never commit:**
- ❌ `.env` files (only commit `.env.example`)
- ❌ `node_modules/` directories
- ❌ Database credentials
- ❌ JWT secrets
- ❌ API keys

**The `.gitignore` file handles this automatically!**

## 🎯 Submission URL

After pushing, your repository URL will be:
```
https://github.com/YOUR_USERNAME/sweety-blood-glucose-tracker
```

This is the URL to submit!

---

## 📝 Alternative: Squash Some Commits

If you prefer fewer commits (6-8 instead of 12), you can combine:

```bash
# Option 1: Create just 6 commits
# 1. Project setup + Backend config
# 2. Backend auth + CRUD + Reports
# 3. Backend seed script
# 4. Frontend setup + Auth
# 5. Frontend Readings + Reports
# 6. Final polish

# Option 2: Interactive rebase (after all commits)
git rebase -i HEAD~12  # Opens editor to combine commits
```

But having 12 logical commits shows good version control practices!

---

**Ready to push?** Follow the commits above and your repository will have a clean, professional commit history! 🎉
