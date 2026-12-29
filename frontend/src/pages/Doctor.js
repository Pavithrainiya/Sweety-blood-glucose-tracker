import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ReportCard from '../components/ReportCard';
import GlucoseChart from '../components/GlucoseChart';
import ReportCharts from '../components/ReportCharts';
import { doctorService } from '../services/doctorService';
import { getTodayStr, formatDateRange } from '../utils/dateUtils';
import './Doctor.css';

function Doctor() {
  const [patients, setPatients] = useState([]);
  const [patientEmail, setPatientEmail] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [reportData, setReportData] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await doctorService.getPatients();
      setPatients(data.patients);
    } catch (err) {
      setMessage({ type: 'err', text: err.response?.data?.error || 'Could not load patients.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient || selectedPatient.status !== 'approved') {
      setReportData(null);
      return;
    }
    let active = true;

    async function loadPatientReports() {
      try {
        const data = await doctorService.getPatientReports(selectedPatient.id, selectedDate);
        if (active) setReportData(data);
      } catch (err) {
        if (active) {
          setReportData(null);
          setMessage({ type: 'err', text: err.response?.data?.error || 'Could not load patient reports.' });
        }
      }
    }

    loadPatientReports();
    return () => {
      active = false;
    };
  }, [selectedPatient, selectedDate]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (!patientEmail.trim()) return;

    try {
      const res = await doctorService.assignPatient(patientEmail.trim());
      setPatientEmail('');
      setMessage({ type: 'ok', text: res.message || `Assigned ${res.patient.name} (${res.patient.email}).` });
      await loadPatients();
    } catch (err) {
      setMessage({ type: 'err', text: err.response?.data?.error || 'Could not assign patient.' });
    }
  };

  const handleRemove = async (patient) => {
    if (!window.confirm(`Remove ${patient.name} from your patient list?`)) return;
    try {
      await doctorService.removePatient(patient.id);
      if (selectedPatient?.id === patient.id) {
        setSelectedPatient(null);
        setReportData(null);
      }
      await loadPatients();
    } catch (err) {
      setMessage({ type: 'err', text: 'Failed to remove patient.' });
    }
  };

  return (
    <div>
      <Navbar />
      <div className="doctor-container">
        <div className="doctor-header">
          <h2>Doctor Portal</h2>
          <p>View glucose reports for patients assigned to your account.</p>
        </div>

        <form className="assign-form" onSubmit={handleAssign}>
          <input
            type="email"
            placeholder="Assign patient by email"
            value={patientEmail}
            onChange={(e) => setPatientEmail(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">
            Assign Patient
          </button>
        </form>

        {message.text && (
          <div className={message.type === 'ok' ? 'success-message' : 'error-message'}>
            {message.text}
          </div>
        )}

        <div className="doctor-layout">
          <div className="patients-panel">
            <h3>Assigned Patients ({patients.length})</h3>
            {loading ? (
              <p className="doctor-muted">Loading...</p>
            ) : patients.length === 0 ? (
              <p className="doctor-muted">No patients assigned yet. Add one by email above.</p>
            ) : (
              <ul className="patients-list">
                {patients.map((p) => (
                  <li
                    key={p.id}
                    className={selectedPatient?.id === p.id ? 'active' : ''}
                  >
                    <button
                      type="button"
                      className="patient-select"
                      onClick={() => setSelectedPatient(p)}
                    >
                      <div className="patient-top-row">
                        <strong>{p.name}</strong>
                        <span className={`patient-count-badge ${p.status === 'approved' ? 'status-approved' : 'status-pending'}`}>
                          {p.status === 'approved'
                            ? `${p.total_readings} ${p.total_readings === 1 ? 'log' : 'logs'}`
                            : 'Pending'}
                        </span>
                      </div>
                      <span className="patient-email">{p.email}</span>
                    </button>
                    <div className="patient-card-actions">
                      <button
                        type="button"
                        className="patient-view-btn"
                        onClick={() => setSelectedPatient(p)}
                      >
                        {p.status !== 'approved'
                          ? 'Awaiting approval'
                          : selectedPatient?.id === p.id
                          ? 'Viewing'
                          : 'View reports'}
                      </button>
                      <button
                        type="button"
                        className="patient-remove"
                        onClick={() => handleRemove(p)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="doctor-reports-panel">
            {!selectedPatient ? (
              <div className="doctor-empty">
                <p>Select a patient on the left to inspect their reports.</p>
              </div>
            ) : selectedPatient.status !== 'approved' ? (
              <div className="doctor-empty">
                <p>
                  Waiting for <strong>{selectedPatient.name}</strong> to approve your access request from their Home page.
                </p>
              </div>
            ) : (
              <>
                <div className="doctor-report-head">
                  <div>
                    <h3>{selectedPatient.name}</h3>
                    <span className="doctor-muted">{selectedPatient.email}</span>
                  </div>
                  <div className="date-selector">
                    <label htmlFor="doctor-date">Date:</label>
                    <input
                      id="doctor-date"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      max={getTodayStr()}
                    />
                  </div>
                </div>

                {reportData && (
                  <>
                    <div className="reports-grid">
                      <ReportCard
                        title="Daily"
                        description={formatDateRange(reportData.daily.dateRange.start, reportData.daily.dateRange.end)}
                        stats={reportData.daily.stats}
                        readings={reportData.daily.readings}
                        showReadings={true}
                      />
                      <ReportCard
                        title="Month-to-Date"
                        description={formatDateRange(reportData.monthToDate.dateRange.start, reportData.monthToDate.dateRange.end)}
                        stats={reportData.monthToDate.stats}
                        readings={reportData.monthToDate.readings}
                        showReadings={false}
                      />
                      <ReportCard
                        title="Previous Month"
                        description={formatDateRange(reportData.monthly.dateRange.start, reportData.monthly.dateRange.end)}
                        stats={reportData.monthly.stats}
                        readings={reportData.monthly.readings}
                        showReadings={false}
                      />
                    </div>
                    <div className="chart-section">
                      <GlucoseChart
                        title={`${selectedPatient.name} — Month-to-Date Trend`}
                        readings={reportData.monthToDate.readings}
                        average={reportData.monthToDate.stats.average}
                        mode="month-to-date"
                      />
                      <ReportCharts readings={reportData.monthToDate.readings} />
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Doctor;
