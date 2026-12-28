import React from 'react';
import { formatDisplayDate } from '../utils/dateUtils';
import './ReadingsList.css';

function ReadingsList({ readings, onEdit, onDelete }) {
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

  const getValueColor = (value) => {
    if (value < 70) return '#dc2626';
    if (value <= 140) return '#16a34a';
    if (value <= 180) return '#d97706';
    return '#dc2626';
  };

  if (readings.length === 0) {
    return (
      <div className="empty-state">
        <h3>No readings yet</h3>
        <p>Click &ldquo;+ Add Reading&rdquo; to log your first blood glucose value.</p>
      </div>
    );
  }

  const groupedReadings = readings.reduce((groups, reading) => {
    const date = reading.reading_date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(reading);
    return groups;
  }, {});

  return (
    <div className="readings-list">
      {Object.keys(groupedReadings).map((date) => (
        <div key={date} className="reading-group">
          <h3 className="reading-date">{formatDisplayDate(date)}</h3>
          <div className="readings-cards">
            {groupedReadings[date].map((reading) => (
              <div key={reading.id} className="reading-card">
                <div className="reading-card-header">
                  <span
                    className="time-slot-badge"
                    style={{ backgroundColor: getSlotColor(reading.time_slot) }}
                  >
                    {reading.time_slot}
                  </span>
                </div>
                <div className="reading-card-body">
                  <div
                    className="glucose-value"
                    style={{ color: getValueColor(reading.glucose_value) }}
                  >
                    {reading.glucose_value}
                    <span className="unit">mg/dl</span>
                  </div>
                </div>
                <div className="reading-card-actions">
                  <button
                    onClick={() => onEdit(reading)}
                    className="btn-link-action"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(reading.id)}
                    className="btn-link-action btn-link-delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ReadingsList;
