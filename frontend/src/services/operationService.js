import axiosInstance from './axiosInstance';
export const operationService = {
  getAll: () => axiosInstance.get('/operations'),
  getById: (id) => axiosInstance.get(`/operations/${id}`),
  create: (data, disasterId, teamId) => axiosInstance.post(`/operations?disasterId=${disasterId}&teamId=${teamId}`, data),
  updateOutcome: (id, data) => axiosInstance.put(`/operations/${id}/outcome`, data),
  complete: (id) => axiosInstance.put(`/operations/${id}/complete`),
  abort: (id) => axiosInstance.put(`/operations/${id}/abort`),
};
