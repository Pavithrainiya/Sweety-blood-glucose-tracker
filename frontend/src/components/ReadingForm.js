import React, { useState, useEffect } from 'react';
import { getTodayStr } from '../utils/dateUtils';
import './ReadingForm.css';

const TIME_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

function ReadingForm({ reading, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    reading_date: getTodayStr(),
    time_slot: TIME_SLOTS[0],
    glucose_value: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reading) {
      setFormData({
        reading_date: reading.reading_date,
        time_slot: reading.time_slot,
        glucose_value: String(reading.glucose_value),
      });
    } else {
      setFormData({
        reading_date: getTodayStr(),
        time_slot: TIME_SLOTS[0],
        glucose_value: '',
      });
    }
  }, [reading]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const rawValue = String(formData.glucose_value).trim();
    if (rawValue === '') {
      setError('Please enter a glucose value.');
      return;
    }

    const value = Number(rawValue);
    if (!Number.isInteger(value) || value < 40 || value > 600) {
      setError('Value must be between 40 and 600 mg/dl.');
      return;
    }

    if (!formData.reading_date || formData.reading_date > getTodayStr()) {
      setError('Date cannot be in the future.');
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        reading_date: formData.reading_date,
        time_slot: formData.time_slot,
        glucose_value: value,
      };

      if (reading) {
        await onSubmit(reading.id, submitData);
      } else {
        await onSubmit(submitData);
      }

      setFormData({
        reading_date: getTodayStr(),
        time_slot: TIME_SLOTS[0],
        glucose_value: '',
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save reading');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="reading-form" noValidate>
      {error && <div className="error-message" role="alert">{error}</div>}

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="reading_date">Date *</label>
          <input
            type="date"
            id="reading_date"
            name="reading_date"
            value={formData.reading_date}
            onChange={handleChange}
            max={getTodayStr()}
          />
        </div>

        <div className="form-group">
          <label htmlFor="time_slot">Time Slot *</label>
          <select
            id="time_slot"
            name="time_slot"
            value={formData.time_slot}
            onChange={handleChange}
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="glucose_value">Glucose Value (mg/dl) *</label>
          <input
            type="number"
            id="glucose_value"
            name="glucose_value"
            value={formData.glucose_value}
            onChange={handleChange}
            step="1"
            placeholder="e.g., 120"
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : (reading ? 'Update Reading' : 'Add Reading')}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ReadingForm;
