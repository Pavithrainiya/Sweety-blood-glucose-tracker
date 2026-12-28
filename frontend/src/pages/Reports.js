import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ReportCard from '../components/ReportCard';
import GlucoseChart from '../components/GlucoseChart';
import ReportCharts from '../components/ReportCharts';
import { reportsService } from '../services/reportsService';
import { getTodayStr, formatDateRange } from '../utils/dateUtils';
import './Reports.css';

function Reports() {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [chartMode, setChartMode] = useState('month-to-date');
  const [reports, setReports] = useState({
    daily: null,
    monthToDate: null,
    monthly: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailStatus, setEmailStatus] = useState({ type: '', text: '' });
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setLoading(true);
      setError('');

      try {
        const [daily, monthToDate, monthly] = await Promise.all([
          reportsService.getDailyReport(selectedDate),
          reportsService.getMonthToDateReport(selectedDate),
          reportsService.getMonthlyReport(selectedDate),
        ]);

        if (active) {
          setReports({ daily, monthToDate, monthly });
        }
      } catch (err) {
        if (active) {
          setError('Failed to load reports');
        }
        console.error(err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReports();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const handleEmailReport = async () => {
    setSendingEmail(true);
    setEmailStatus({ type: '', text: '' });
    try {
      const res = await reportsService.emailReport(selectedDate);
      setEmailStatus({ type: 'ok', text: res.message });
    } catch (err) {
      setEmailStatus({
        type: 'err',
        text: err.response?.data?.error || 'Could not send email report.',
      });
    } finally {
      setSendingEmail(false);
    }
  };

  const activeChartReport =
    chartMode === 'daily'
      ? reports.daily
      : chartMode === 'monthly'
      ? reports.monthly
      : reports.monthToDate;

  const chartReadings = activeChartReport?.readings || [];
  const chartAverage = activeChartReport?.stats?.average ?? null;

  const chartTitle =
    chartMode === 'daily'
      ? 'Daily Glucose Trend'
      : chartMode === 'monthly'
      ? 'Previous Month Glucose Trend'
      : 'Month-to-Date Glucose Trend';

  return (
    <div>
      <Navbar />
      <div className="reports-container">
        <div className="reports-header">
          <h2>Reports</h2>
          <div className="reports-controls">
            <div className="date-selector">
              <label htmlFor="report-date">Date:</label>
              <input
                type="date"
                id="report-date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={getTodayStr()}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleEmailReport}
              disabled={sendingEmail}
            >
              {sendingEmail ? 'Sending...' : 'Email my report'}
            </button>
          </div>
        </div>

        {emailStatus.text && (
          <div className={emailStatus.type === 'ok' ? 'success-message' : 'error-message'} role="status">
            {emailStatus.text}
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading reports...</div>
        ) : (
          <>
            <div className="reports-grid">
              <ReportCard
                title="Daily Report"
                description={formatDateRange(
                  reports.daily?.dateRange.start,
                  reports.daily?.dateRange.end
                )}
                stats={reports.daily?.stats}
                readings={reports.daily?.readings}
                showReadings={true}
              />

              <ReportCard
                title="Month-to-Date"
                description={formatDateRange(
                  reports.monthToDate?.dateRange.start,
                  reports.monthToDate?.dateRange.end
                )}
                stats={reports.monthToDate?.stats}
                readings={reports.monthToDate?.readings}
                showReadings={false}
              />

              <ReportCard
                title="Previous Month"
                description={formatDateRange(
                  reports.monthly?.dateRange.start,
                  reports.monthly?.dateRange.end
                )}
                stats={reports.monthly?.stats}
                readings={reports.monthly?.readings}
                showReadings={false}
              />
            </div>

            <div className="chart-section">
              <div className="chart-switch">
                <button
                  type="button"
                  className={chartMode === 'daily' ? 'active' : ''}
                  onClick={() => setChartMode('daily')}
                >
                  Daily
                </button>
                <button
                  type="button"
                  className={chartMode === 'month-to-date' ? 'active' : ''}
                  onClick={() => setChartMode('month-to-date')}
                >
                  Month-to-Date
                </button>
                <button
                  type="button"
                  className={chartMode === 'monthly' ? 'active' : ''}
                  onClick={() => setChartMode('monthly')}
                >
                  Previous Month
                </button>
              </div>
              <GlucoseChart
                title={chartTitle}
                readings={chartReadings}
                average={chartAverage}
                mode={chartMode}
              />
              <ReportCharts readings={chartReadings} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;
