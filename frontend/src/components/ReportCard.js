import React from 'react';
import './ReportCard.css';

function ReportCard({ title, description, stats, readings, showReadings }) {
  const getSlotColor = (slot) => {
    switch (slot) {
      case 'Morning (fasting)':
        return '#d97706';
      case 'After breakfast':
        return '#15803d';
      case 'After lunch':
        return '#0369a1';
      case 'After dinner':
        return '#6d28d9';
      default:
        return '#475569';
    }
  };

  if (!stats) {
    return (
      <div className="report-card">
        <h3 className="report-title">{title}</h3>
        <p className="report-description">{description}</p>
        <div className="empty-report">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (stats.count === 0) {
    return (
      <div className="report-card">
        <h3 className="report-title">{title}</h3>
        <p className="report-description">{description}</p>
        <div className="empty-report">
          <p>No readings for this period.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="report-card">
      <h3 className="report-title">{title}</h3>
      <p className="report-description">{description}</p>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-label">Readings</div>
          <div className="stat-value">{stats.count}</div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Average</div>
          <div className="stat-value stat-average">
            {Number(stats.average).toFixed(1)} <span className="unit">mg/dl</span>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Highest</div>
          <div className="stat-value stat-high">
            {stats.highest} <span className="unit">mg/dl</span>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Lowest</div>
          <div className="stat-value stat-low">
            {stats.lowest} <span className="unit">mg/dl</span>
          </div>
        </div>
      </div>

      {showReadings && readings && readings.length > 0 && (
        <div className="readings-section">
          <h4>Readings for this day</h4>
          <div className="readings-list-compact">
            {readings.map((reading) => (
              <div key={reading.id} className="reading-item-compact">
                <span
                  className="slot-badge-compact"
                  style={{ backgroundColor: getSlotColor(reading.time_slot) }}
                >
                  {reading.time_slot}
                </span>
                <span className="value-compact">
                  {reading.glucose_value} <span className="unit">mg/dl</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ReportCard;
