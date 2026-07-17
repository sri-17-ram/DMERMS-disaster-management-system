import axiosInstance from './axiosInstance';

export const alertService = {
  send: (data) => axiosInstance.post('/alerts/send', data),
  getHistory: () => axiosInstance.get('/alerts/history'),
  getTemplates: () => axiosInstance.get('/sms-templates'),
  createTemplate: (data) => axiosInstance.post('/sms-templates', data),
  updateTemplate: (id, data) => axiosInstance.put(`/sms-templates/${id}`, data),
  deleteTemplate: (id) => axiosInstance.delete(`/sms-templates/${id}`),
};
