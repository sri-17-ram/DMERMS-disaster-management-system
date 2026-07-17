import axiosInstance from './axiosInstance';
export const disasterService = {
  getAll: () => axiosInstance.get('/disasters'),
  getAssigned: () => axiosInstance.get('/disasters/assigned'),
  getById: (id) => axiosInstance.get(`/disasters/${id}`),
  create: (data, reportedById) => axiosInstance.post(`/disasters?reportedById=${reportedById || ''}`, data),
  update: (id, data) => axiosInstance.put(`/disasters/${id}`, data),
  updateStatus: (id, status) => axiosInstance.put(`/disasters/${id}/status`, { status }),
  escalate: (id) => axiosInstance.put(`/disasters/${id}/escalate`),
  delete: (id) => axiosInstance.delete(`/disasters/${id}`),
  filter: (params) => axiosInstance.get('/disasters/filter', { params }),
  exportPdf: (id) => axiosInstance.get(`/disasters/${id}/export-pdf`, { responseType: 'blob' }),
};
