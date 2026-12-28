import React from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import '../pages/Auth.css';

export function SweetyIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 3C16 3 6.5 13 6.5 19.5C6.5 24.7 10.8 29 16 29C21.2 29 25.5 24.7 25.5 19.5C25.5 13 16 3 16 3Z"
        fill="currentColor"
      />
      <path
        d="M10.5 20H13L14.7 16L17.2 23.2L19.1 18.5L20.3 20H22"
        stroke="var(--accent-text)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlucoseBackdrop() {
  const points = [
    { x: 40, y: 182, label: '92' },
    { x: 155, y: 122, label: '118' },
    { x: 270, y: 156, label: '104' },
    { x: 385, y: 108, label: '126' },
    { x: 500, y: 168, label: '98' },
  ];

  return (
    <div className="auth-bg" aria-hidden="true">
      <div className="auth-bg-grid" />
      <div className="auth-bg-drop" />

      <svg className="auth-curve" viewBox="0 0 600 280" preserveAspectRatio="xMinYMid slice" fill="none">
        {/* Normal target range band (70-140 mg/dL) */}
        <rect x="0" y="96" width="600" height="106" fill="var(--band-fill)" />
        <line x1="0" y1="96" x2="600" y2="96" stroke="var(--accent)" strokeOpacity="0.28" strokeDasharray="5 5" />
        <line x1="0" y1="202" x2="600" y2="202" stroke="var(--accent)" strokeOpacity="0.28" strokeDasharray="5 5" />

        <text x="16" y="88" className="auth-curve-label">140 mg/dL</text>
        <text x="16" y="218" className="auth-curve-label">70 mg/dL</text>

        <path
          d="M0 190 C20 188, 25 184, 40 182 C85 176, 115 112, 155 122 C200 132, 230 162, 270 156 C315 150, 345 100, 385 108 C430 118, 460 172, 500 168 C540 164, 570 144, 600 140"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {points.map((pt) => (
          <g key={pt.x}>
            <circle cx={pt.x} cy={pt.y} r="5" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.2" />
            <text x={pt.x} y={pt.y - 12} textAnchor="middle" className="auth-curve-value">
              {pt.label}
            </text>
          </g>
        ))}

        <text x="40" y="252" textAnchor="middle" className="auth-curve-time">6 AM</text>
        <text x="155" y="252" textAnchor="middle" className="auth-curve-time">9 AM</text>
        <text x="270" y="252" textAnchor="middle" className="auth-curve-time">1 PM</text>
        <text x="385" y="252" textAnchor="middle" className="auth-curve-time">6 PM</text>
        <text x="500" y="252" textAnchor="middle" className="auth-curve-time">9 PM</text>
      </svg>

      <div className="auth-bg-fade" />
    </div>
  );
}

function AuthLayout({ mode = 'login', title, subtitle, children }) {
  const isLogin = mode === 'login';

  return (
    <div className="auth-page">
      <GlucoseBackdrop />

      <header className="auth-header">
        <Link to="/login" className="auth-logo">
          <SweetyIcon className="auth-logo-icon" />
          <span>Sweety</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="auth-main">
        <div className="auth-intro">
          <p className="auth-intro-tag">Blood glucose tracker</p>
          <h2>
            {isLogin
              ? 'Keep track of your daily glucose.'
              : 'Start logging your readings.'}
          </h2>
          <p className="auth-intro-text">
            Record morning fasting and after-meal values, spot high or low days, and check daily or monthly averages.
          </p>
        </div>

        <section className="auth-form-area">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
