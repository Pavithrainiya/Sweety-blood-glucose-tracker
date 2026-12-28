# Sweety - Blood Glucose Tracker

A full-stack web application for diabetes patients to track blood glucose readings and generate insightful reports.

## 🎯 Features

### Required Features
- ✅ **User Authentication**: Register with name, email, and password; log in with bcrypt-hashed passwords and JWT sessions; users only see their own readings
- ✅ **Reading Management**: Add, view, edit, and delete glucose readings across 4 daily slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`)
- ✅ **Validation Rules** (client and server):
  - Empty value: `"Please enter a glucose value."`
  - Non-integer or outside 40–600: `"Value must be between 40 and 600 mg/dl."`
  - Duplicate slot on the same date: `"You already have an After lunch reading for this date."`
  - More than 4 readings on the same date: `"You can add only 4 readings per day."`
  - Future date: `"Date cannot be in the future."`
- ✅ **Reports** (timezone-safe date ranges):
  - **Daily**: Selected date (e.g. `15 Oct 2026`), lists each reading with its slot
  - **Month-to-date**: 1st of the month to selected date (e.g. `1 Oct – 15 Oct 2026`)
  - **Monthly**: Entire previous month (e.g. `1 Sep – 30 Sep 2026`)
  - Shows highest, lowest, average (rounded to 1 decimal), and count, with an empty state when there are no readings
- ✅ **Theme Switcher**: Switch between **Light**, **Dark**, and **Teal** modes across all pages (saved in `localStorage`)
- ✅ **Seed Script**: `npm run seed` creates a demo account with 60 days of sample readings when needed

### Bonus & Extra Features
- ✅ **Email Reports via Gmail SMTP**: `POST /api/reports/email` and an **Email my report** button on Reports (`nodemailer`)
- ✅ **Pagination**: `GET /api/readings?page=1&limit=20` with Previous / Next controls in the Readings page
- ✅ **Charts**: Interactive **Recharts** line chart for Month-to-Date and Previous Month trends with a `70–140 mg/dl` normal band
- ✅ **Docker**: `docker-compose.yml` starts PostgreSQL, Redis, backend, and frontend together (`docker compose up --build`)
- ✅ **Frontend Tests**: React Testing Library suite for `ReadingForm` (`npm test -- --watchAll=false` inside `frontend/`)
- ✅ **Redis Report Caching**: Caches daily, month-to-date, and monthly reports when `REDIS_URL` is configured, automatically cleared on reading create/update/delete
- ✅ **BullMQ Daily Reminder Job**: Schedules a daily 20:00 reminder log for patients with fewer than 4 readings when `REDIS_URL` is set (test manually with `node backend/utils/reminderJob.js`)
- ✅ **Doctor Role**: Register as a `Doctor`, assign patients by email, and view their reports + trend chart at `/doctor`

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- PostgreSQL database
- bcrypt for password hashing
- JWT for authentication
- dotenv for environment variables

**Frontend:**
- React
- React Router for navigation
- Axios for API calls
- Context API for state management

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v14 or higher)
- [PostgreSQL](https://www.postgresql.org/) (v12 or higher)
- npm (comes with Node.js)

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd "SWEETY BLOOD GLUCOSE TRACKER"
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit the `.env` file with your PostgreSQL credentials:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=sweety_db
JWT_SECRET=your_jwt_secret_key_change_this_in_production
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

The frontend `.env` file should contain:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🗄️ Database Setup

### Option 1: Create database manually

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE sweety_db;

# Exit psql
\q
```

Then run the setup script:

```bash
cd backend
npm run setup-db
```

### Option 2: Use the seed script (recommended)

The seed script will create the database schema AND populate it with demo data:

```bash
cd backend
npm run seed
```

This creates a demo user with 60 days of sample readings:
- **Email**: demo@sweety.com
- **Password**: demo123

## ▶️ Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

The API will run on `http://localhost:5000`

### Start the Frontend

Open a new terminal:

```bash
cd frontend
npm start
```

The app will open in your browser at `http://localhost:3000`

## 🧪 Testing the Application

### Using the Demo Account

1. Navigate to `http://localhost:3000`
2. Click "Log in"
3. Use the demo credentials:
   - Email: `demo@sweety.com`
   - Password: `demo123`

### Testing Features

**Dashboard:**
- View welcome message and quick links

**Readings:**
- Click "Add Reading" to create a new reading
- Try adding duplicate slot (should show error)
- Try adding a 5th reading in one day (should show error)
- Edit existing readings
- Delete readings

**Reports:**
- Select different dates
- View Daily, Month-to-Date, and Monthly reports
- Observe statistics (highest, lowest, average)

## 📁 Project Structure

```
SWEETY BLOOD GLUCOSE TRACKER/
├── backend/
│   ├── config/
│   │   ├── database.js          # PostgreSQL connection
│   │   └── schema.sql            # Database schema
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── readingsController.js # CRUD operations
│   │   └── reportsController.js  # Report generation
│   ├── middleware/
│   │   └── auth.js               # JWT verification
│   ├── routes/
│   │   ├── auth.js               # Auth routes
│   │   ├── readings.js           # Reading routes
│   │   └── reports.js            # Report routes
│   ├── utils/
│   │   ├── setupDatabase.js      # DB setup script
│   │   └── seed.js               # Seed script
│   ├── server.js                 # Express app
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── PrivateRoute.js
│   │   │   ├── ReadingForm.js
│   │   │   ├── ReadingsList.js
│   │   │   └── ReportCard.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Readings.js
│   │   │   └── Reports.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── readingsService.js
│   │   │   └── reportsService.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Readings
- `POST /api/readings` - Create reading (protected)
- `GET /api/readings` - Get all user readings (protected)
- `GET /api/readings/:id` - Get single reading (protected)
- `PUT /api/readings/:id` - Update reading (protected)
- `DELETE /api/readings/:id` - Delete reading (protected)

### Reports
- `GET /api/reports/daily?date=YYYY-MM-DD` - Daily report (protected)
- `GET /api/reports/month-to-date?date=YYYY-MM-DD` - Month-to-date report (protected)
- `GET /api/reports/monthly?date=YYYY-MM-DD` - Monthly report (protected)

## 📝 Notes

### Assumptions Made

1. **Time Slots**: Fixed to 4 slots (Morning fasting, After breakfast, After lunch, After dinner)
2. **Glucose Units**: Only mg/dl is supported (not mmol/L)
3. **Date Validation**: Frontend and backend validate that dates cannot be in the future
4. **User Isolation**: Users can only see their own data
5. **Token Expiry**: JWT tokens expire after 7 days
6. **Previous Month Logic**: "Monthly report" shows data from the entire previous month relative to the selected date

### What I'd Improve with More Time

**Security & Performance:**
- Add rate limiting to prevent abuse
- Implement refresh tokens for better security
- Add request validation middleware (e.g., express-validator)
- Implement database connection pooling optimization
- Add Redis caching for frequently accessed reports
- Set up HTTPS in production

**Features:**
- Pagination for readings list
- Search and filter functionality
- Export reports to PDF/CSV
- Data visualization with charts (Recharts)
- Email notifications for unusual readings
- Multi-language support (i18n)
- Dark mode theme
- Mobile app version

**Testing:**
- Unit tests for backend controllers (Jest)
- Integration tests for API endpoints (Supertest)
- Frontend component tests (React Testing Library)
- E2E tests (Cypress)
- API documentation (Swagger/OpenAPI)

**DevOps:**
- Docker Compose for easy deployment
- CI/CD pipeline (GitHub Actions)
- Automated database migrations (Knex.js)
- Environment-specific configurations
- Error tracking (Sentry)
- Logging system (Winston)

**Code Quality:**
- Input sanitization
- Better error handling and user feedback
- Code splitting for faster load times
- Progressive Web App (PWA) features
- Accessibility improvements (ARIA labels, keyboard navigation)

## 🐛 Troubleshooting

### Database Connection Issues

If you see "Connection refused" errors:
1. Ensure PostgreSQL is running: `sudo service postgresql status`
2. Check your `.env` credentials match your PostgreSQL setup
3. Verify the database exists: `psql -U postgres -l`

### Port Already in Use

If port 5000 or 3000 is taken:
1. Change the port in `backend/.env` (PORT variable)
2. Update `frontend/.env` with the new backend URL

### Module Not Found Errors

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

## 📄 License

This project is for educational purposes.

## 👤 Author

Built as a diabetes management solution for Sweety.

---

**Demo Account Credentials:**
- Email: demo@sweety.com
- Password: demo123
