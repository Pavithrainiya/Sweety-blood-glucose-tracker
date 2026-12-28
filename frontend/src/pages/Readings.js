import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import ReadingsList from '../components/ReadingsList';
import { readingsService } from '../services/readingsService';
import './Readings.css';

const PAGE_LIMIT = 20;

function Readings() {
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingReading, setEditingReading] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchReadings = useCallback(async (targetPage = page) => {
    try {
      setLoading(true);
      const data = await readingsService.getReadings(targetPage, PAGE_LIMIT);
      setReadings(data.readings);
      if (data.pagination) {
        setPagination(data.pagination);
      }
      setError('');
    } catch (err) {
      setError('Failed to load readings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchReadings(page);
  }, [page, fetchReadings]);

  const handleAddReading = async (reading) => {
    await readingsService.createReading(reading);
    setShowForm(false);
    setError('');
    if (page !== 1) {
      setPage(1);
    } else {
      await fetchReadings(1);
    }
  };

  const handleUpdateReading = async (id, reading) => {
    await readingsService.updateReading(id, reading);
    await fetchReadings(page);
    setEditingReading(null);
    setShowForm(false);
    setError('');
  };

  const handleDeleteReading = async (id) => {
    if (window.confirm('Are you sure you want to delete this reading?')) {
      try {
        await readingsService.deleteReading(id);
        await fetchReadings(page);
        setError('');
      } catch (err) {
        setError('Failed to delete reading');
        console.error(err);
      }
    }
  };

  const handleEdit = (reading) => {
    setEditingReading(reading);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingReading(null);
    setShowForm(false);
  };

  const handleAddNew = () => {
    setEditingReading(null);
    setShowForm(true);
  };

  return (
    <div>
      <Navbar />
      <div className="readings-container">
        <div className="readings-header">
          <div>
            <h2>Blood Glucose Readings</h2>
            {pagination.total > 0 && (
              <p className="readings-count">{pagination.total} total readings</p>
            )}
          </div>
          {!showForm && (
            <button onClick={handleAddNew} className="btn btn-primary">
              + Add Reading
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {showForm && (
          <div className="form-section">
            <h3>{editingReading ? 'Edit Reading' : 'Add New Reading'}</h3>
            <ReadingForm
              reading={editingReading}
              onSubmit={editingReading ? handleUpdateReading : handleAddReading}
              onCancel={handleCancelEdit}
            />
          </div>
        )}

        {loading ? (
          <div className="loading">Loading readings...</div>
        ) : (
          <>
            <ReadingsList
              readings={readings}
              onEdit={handleEdit}
              onDelete={handleDeleteReading}
            />

            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  &larr; Previous
                </button>
                <span className="pagination-info">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page >= pagination.totalPages}
                >
                  Next &rarr;
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Readings;
