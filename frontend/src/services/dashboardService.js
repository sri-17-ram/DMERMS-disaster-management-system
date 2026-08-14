import axiosInstance from './axiosInstance';
export const reportService = {
  getAll: () => axiosInstance.get('/reports'),
  getMy: () => axiosInstance.get('/reports/my'),
  submit: (data, disasterId) => axiosInstance.post(`/reports?disasterId=${disasterId}`, data),
  verify: (id) => axiosInstance.put(`/reports/${id}/verify`),
  delete: (id) => axiosInstance.delete(`/reports/${id}`),
};
export const dashboardService = {
  getStats: () => axiosInstance.get('/dashboard/stats'),
  getAuditLogs: (limit = 50) => axiosInstance.get(`/audit/logs?limit=${limit}`),
};
