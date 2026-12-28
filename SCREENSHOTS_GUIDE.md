# Screenshots and Recording Guide

For your submission, capture these key screens to showcase the application.

## 📸 Required Screenshots

### 1. Login Page
**What to capture:**
- Clean login form
- Demo account credentials visible
- "Sign up" link
- Sweety branding

**How to capture:**
1. Navigate to `http://localhost:3000/login`
2. Take full-page screenshot
3. Save as: `01-login-page.png`

---

### 2. Dashboard Page (After Login)
**What to capture:**
- Welcome message
- User name in navbar
- Two feature cards (Manage Readings, View Reports)
- Information section about blood glucose monitoring

**How to capture:**
1. Login with demo account
2. Should land on dashboard automatically
3. Take full-page screenshot
4. Save as: `02-dashboard.png`

---

### 3. Readings Page - List View
**What to capture:**
- Multiple days of readings grouped by date
- Color-coded time slot badges
- Glucose values with units
- Edit and delete buttons
- "+ Add Reading" button in header

**How to capture:**
1. Click "Readings" in navigation
2. Scroll to show at least 2-3 days of data
3. Take screenshot
4. Save as: `03-readings-list.png`

---

### 4. Add Reading Form
**What to capture:**
- Form with all three fields visible
- Date picker
- Time slot dropdown
- Glucose value input
- "Add Reading" and "Cancel" buttons

**How to capture:**
1. On Readings page, click "+ Add Reading"
2. Take screenshot of the form
3. Save as: `04-add-reading-form.png`

---

### 5. Validation Error Example
**What to capture:**
- Form with error message displayed
- Example: "You already have a Morning (fasting) reading for this date."

**How to capture:**
1. Try to add a duplicate reading (same slot, same day)
2. Wait for error to appear
3. Take screenshot showing the red error message
4. Save as: `05-validation-error.png`

---

### 6. Reports Page - All Three Reports
**What to capture:**
- Date selector at top
- Three report cards visible:
  - Daily Report with detailed readings
  - Month-to-Date Report with stats
  - Monthly Report with stats
- Each showing count, average, highest, lowest

**How to capture:**
1. Click "Reports" in navigation
2. Select a date that has data
3. Take full-page screenshot showing all three reports
4. Save as: `06-reports-page.png`

---

### 7. Mobile/Responsive View
**What to capture:**
- Any page (Readings or Reports) in mobile view
- Shows responsive design

**How to capture:**
1. Press F12 to open DevTools
2. Click device toolbar icon (or Ctrl+Shift+M)
3. Select "iPhone 12 Pro" or similar
4. Navigate to Readings or Reports page
5. Take screenshot
6. Save as: `07-mobile-view.png`

---

## 🎥 Video Recording (Alternative to Screenshots)

Record a 2-3 minute walkthrough showing:

### Script for 2-3 Minute Demo Video

**0:00 - 0:15 | Introduction & Login**
- "Hi, this is Sweety, a blood glucose tracking app for diabetes patients"
- Show login page
- Enter demo credentials and login

**0:15 - 0:30 | Dashboard Overview**
- "After login, users see the dashboard with quick access to features"
- Hover over feature cards
- Show navbar with user name

**0:30 - 1:00 | Readings Management**
- Click "Readings"
- "Users can view all their readings grouped by date and color-coded by time slot"
- Scroll through some readings
- Click "+ Add Reading"
- "Let me add a new reading"
- Fill form with today's date, select slot, enter value (e.g., 110)
- Click "Add Reading"
- "The reading appears immediately in the list"

**1:00 - 1:20 | Validation Demo**
- "The app enforces strict validation rules"
- Try to add duplicate reading (same slot)
- Show error: "You already have a reading for this slot"
- "This ensures data quality"

**1:20 - 1:30 | Edit & Delete**
- Click edit button on a reading
- Change the value
- Click "Update Reading"
- "Users can easily edit their data"
- Optionally show delete with confirmation

**1:30 - 2:15 | Reports**
- Click "Reports"
- "The app provides three types of reports"
- Point to date selector
- "Daily report shows all readings for a specific day with statistics"
- "Month-to-date shows progress from the start of the month"
- "Monthly report provides insights on the previous full month"
- Point out highest, lowest, average, and count

**2:15 - 2:30 | Responsive Design**
- Open DevTools
- Toggle device view
- "The app is fully responsive and works on mobile devices"
- Navigate through pages in mobile view

**2:30 - 2:45 | Closing**
- "Key features recap:"
  - "Secure authentication with password hashing"
  - "Complete CRUD operations with validation"
  - "Three comprehensive report types"
  - "Responsive design for all devices"
- "Thank you!"

### Recording Tools

**Free options:**
- **Windows**: Xbox Game Bar (Win + G)
- **Chrome**: Loom extension
- **Desktop**: OBS Studio (free, professional)
- **Screen Recording**: Windows built-in screen recorder

**Tips:**
- Record at 1920x1080 resolution
- Use Chrome/Edge in incognito mode (clean browser)
- Close unnecessary browser tabs
- Hide bookmarks bar (Ctrl+Shift+B)
- Mute notifications
- Speak clearly and not too fast
- Do a test recording first

---

## 📁 File Naming Convention

```
sweety-screenshots/
├── 01-login-page.png
├── 02-dashboard.png
├── 03-readings-list.png
├── 04-add-reading-form.png
├── 05-validation-error.png
├── 06-reports-page.png
└── 07-mobile-view.png

OR

sweety-demo-video.mp4 (2-3 minutes)
```

---

## ✅ Screenshot Checklist

Before submitting, verify screenshots show:
- [ ] Clear, readable text (not blurry)
- [ ] No personal information visible (use demo account)
- [ ] Browser UI can be included or cropped out (your choice)
- [ ] Dark mode (if used) or light mode is consistent
- [ ] All key features are visible
- [ ] Error messages are readable
- [ ] Data is realistic (using seeded demo data)

---

## 🎨 Optional: Annotate Screenshots

If you want to highlight features, use a tool to add:
- Arrows pointing to key features
- Text boxes with brief descriptions
- Numbered callouts for multi-step processes

**Tools:**
- Windows: Snipping Tool with pen
- Online: Canva, Figma
- Professional: Snagit, Greenshot

---

## 📤 Submission Format

Include in your repository:
```
/screenshots/
  - All 7 screenshots
  
OR

/demo/
  - sweety-demo-video.mp4 (uploaded to Google Drive/YouTube if too large)
  - Link in README.md
```

Update README.md with:
```markdown
## 📸 Screenshots

See the [screenshots folder](./screenshots) for application screenshots.

## 🎥 Demo Video

Watch a 2-minute demo: [YouTube Link] or [Google Drive Link]
```

---

**Ready to capture?** Follow this guide and you'll have professional documentation of your application! 📸
