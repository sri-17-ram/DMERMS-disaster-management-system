import axiosInstance from './axiosInstance';
export const resourceService = {
  getAll: () => axiosInstance.get('/resources'),
  getById: (id) => axiosInstance.get(`/resources/${id}`),
  create: (data) => axiosInstance.post('/resources', data),
  update: (id, data) => axiosInstance.put(`/resources/${id}`, data),
  allocate: (id, disasterId, quantity) => axiosInstance.put(`/resources/${id}/allocate`, { disasterId, quantity }),
  getLowStock: () => axiosInstance.get('/resources/low-stock'),
  delete: (id) => axiosInstance.delete(`/resources/${id}`),
};
