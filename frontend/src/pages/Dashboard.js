import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Dashboard.css';

function Dashboard() {
  return (
    <div>
      <Navbar />
      <div className="dashboard-container">
        <h2>Dashboard</h2>
        <p className="dashboard-subtitle">
          Log daily blood glucose readings and review your trends.
        </p>

        <div className="dashboard-cards">
          <Link to="/readings" className="dashboard-card">
            <h3>Readings</h3>
            <p>Add, edit, or delete your fasting and after-meal readings.</p>
            <span className="card-link">Open readings &rarr;</span>
          </Link>

          <Link to="/reports" className="dashboard-card">
            <h3>Reports</h3>
            <p>Check daily, month-to-date, and previous month averages.</p>
            <span className="card-link">View reports &rarr;</span>
          </Link>
        </div>

        <div className="info-section">
          <h3>Daily reading slots</h3>
          <p>
            Sweety stores up to 4 readings per day so your logs stay easy to compare:
          </p>
          <ul>
            <li><strong>Morning (fasting):</strong> Before breakfast</li>
            <li><strong>After breakfast:</strong> 2 hours after your morning meal</li>
            <li><strong>After lunch:</strong> 2 hours after your afternoon meal</li>
            <li><strong>After dinner:</strong> 2 hours after your evening meal</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
