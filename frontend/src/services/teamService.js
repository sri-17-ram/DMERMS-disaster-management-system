import axiosInstance from './axiosInstance';
export const teamService = {
  getAll: () => axiosInstance.get('/rescue-teams'),
  getById: (id) => axiosInstance.get(`/rescue-teams/${id}`),
  create: (data) => axiosInstance.post('/rescue-teams', data),
  update: (id, data) => axiosInstance.put(`/rescue-teams/${id}`, data),
  deploy: (id, location) => axiosInstance.put(`/rescue-teams/${id}/deploy`, { location }),
  recall: (id) => axiosInstance.put(`/rescue-teams/${id}/recall`),
  markAvailable: (id) => axiosInstance.put(`/rescue-teams/${id}/available`),
  delete: (id) => axiosInstance.delete(`/rescue-teams/${id}`),
};
