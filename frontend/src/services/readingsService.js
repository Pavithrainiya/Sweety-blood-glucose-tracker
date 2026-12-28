import api from './api';

export const readingsService = {
  async getReadings(page = 1, limit = 20) {
    const response = await api.get(`/readings?page=${page}&limit=${limit}`);
    return response.data;
  },

  async getReadingById(id) {
    const response = await api.get(`/readings/${id}`);
    return response.data;
  },

  async createReading(reading) {
    const response = await api.post('/readings', reading);
    return response.data;
  },

  async updateReading(id, reading) {
    const response = await api.put(`/readings/${id}`, reading);
    return response.data;
  },

  async deleteReading(id) {
    const response = await api.delete(`/readings/${id}`);
    return response.data;
  },
};
