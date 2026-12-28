import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const STEPS = [
  {
    number: '01',
    title: 'Log daily readings',
    text: 'Record your blood glucose value (40–600 mg/dl) with the date and meal slot. Sweety prevents duplicates and future dates.',
  },
  {
    number: '02',
    title: 'Keep a steady routine',
    text: 'Track up to four readings each day so you can compare fasting levels with post-meal checks over weeks and months.',
  },
  {
    number: '03',
    title: 'Private by default',
    text: 'Accounts are protected with bcrypt-hashed passwords and JWT sessions. You only ever see your own readings.',
  },
];

const SLOTS = [
  { name: 'Morning (fasting)', note: 'Taken before breakfast to show your baseline overnight level.' },
  { name: 'After breakfast', note: 'Measured roughly 2 hours after eating your morning meal.' },
  { name: 'After lunch', note: 'Measured roughly 2 hours after lunch to spot midday spikes.' },
  { name: 'After dinner', note: 'Measured roughly 2 hours after dinner before resting.' },
];

function Home() {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />

      <main className="home-page">
        {/* Intro / Hero */}
        <section className="home-hero">
          <div className="home-hero-copy">
            <p className="home-eyebrow">
              {user?.name ? `Welcome back, ${user.name}` : 'Welcome to Sweety'}
            </p>
            <h1>A simple way to track your blood glucose.</h1>
            <p className="home-lead">
              Sweety helps you log daily fasting and after-meal glucose readings, keep a reliable
              history of past days, and check your averages whenever you need them.
            </p>
            <div className="home-hero-actions">
              <Link to="/readings" className="home-btn home-btn-primary">
                Add or view readings
              </Link>
              <Link to="/dashboard" className="home-btn home-btn-secondary">
                Open dashboard
              </Link>
            </div>
          </div>

          <div className="home-range-card">
            <h3>Typical reference guide</h3>
            <p className="home-range-note">
              Color indicators in Sweety highlight where each reading falls (always follow your doctor&apos;s personal target).
            </p>
            <div className="home-range-list">
              <div className="home-range-item">
                <span className="home-dot dot-low" />
                <span className="home-range-label">Low</span>
                <strong>&lt; 70 mg/dl</strong>
              </div>
              <div className="home-range-item">
                <span className="home-dot dot-normal" />
                <span className="home-range-label">Normal range</span>
                <strong>70 – 140 mg/dl</strong>
              </div>
              <div className="home-range-item">
                <span className="home-dot dot-elevated" />
                <span className="home-range-label">Elevated</span>
                <strong>141 – 180 mg/dl</strong>
              </div>
              <div className="home-range-item">
                <span className="home-dot dot-high" />
                <span className="home-range-label">High</span>
                <strong>&gt; 180 mg/dl</strong>
              </div>
            </div>
          </div>
        </section>

        {/* About the website */}
        <section className="home-section">
          <div className="home-section-head">
            <h2>About Sweety</h2>
            <p>
              Built for everyday blood glucose monitoring without clutter. Everything is stored
              securely in PostgreSQL so your reading history stays intact every time you sign in.
            </p>
          </div>

          <div className="home-steps-grid">
            {STEPS.map((step) => (
              <div key={step.number} className="home-step-card">
                <span className="home-step-num">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Reading slots info */}
        <section className="home-section">
          <div className="home-section-head">
            <h2>Four daily time slots</h2>
            <p>
              Each date accepts up to one reading per slot (four total per day), keeping reports
              balanced and easy to compare.
            </p>
          </div>

          <div className="home-slots-grid">
            {SLOTS.map((slot) => (
              <div key={slot.name} className="home-slot-card">
                <h3>{slot.name}</h3>
                <p>{slot.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Reports & history call-to-action at bottom while scrolling */}
        <section className="home-reports-cta">
          <div className="home-cta-copy">
            <p className="home-eyebrow">History &amp; summaries</p>
            <h2>Check your reports and previous history</h2>
            <p>
              Pick any date to review your <strong>Daily</strong>, <strong>Month-to-Date</strong>,
              and <strong>Previous Month</strong> reports with highest, lowest, and average values
              rounded to one decimal place.
            </p>
          </div>

          <div className="home-cta-actions">
            <Link to="/reports" className="home-btn home-btn-primary">
              View Reports &rarr;
            </Link>
            <Link to="/readings" className="home-btn home-btn-secondary">
              Past Readings
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;
