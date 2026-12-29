import api from './api';

export const doctorService = {
  async getPatients() {
    const response = await api.get('/doctor/patients');
    return response.data;
  },

  async assignPatient(email) {
    const response = await api.post('/doctor/patients', { email });
    return response.data;
  },

  async removePatient(patientId) {
    const response = await api.delete(`/doctor/patients/${patientId}`);
    return response.data;
  },

  async getPatientReports(patientId, date) {
    const response = await api.get(`/doctor/patients/${patientId}/reports?date=${date}`);
    return response.data;
  },

  async getRequests() {
    const response = await api.get('/doctor/requests');
    return response.data;
  },

  async approveRequest(id) {
    const response = await api.patch(`/doctor/requests/${id}/approve`);
    return response.data;
  },

  async removeRequest(id) {
    const response = await api.delete(`/doctor/requests/${id}`);
    return response.data;
  },
};
