import api from './api';

export const reportsService = {
  async getDailyReport(date) {
    const response = await api.get(`/reports/daily?date=${date}`);
    return response.data;
  },

  async getMonthToDateReport(date) {
    const response = await api.get(`/reports/month-to-date?date=${date}`);
    return response.data;
  },

  async getMonthlyReport(date) {
    const response = await api.get(`/reports/monthly?date=${date}`);
    return response.data;
  },

  async emailReport(date) {
    const response = await api.post('/reports/email', { date });
    return response.data;
  },
};
