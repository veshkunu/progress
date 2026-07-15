import api from './client';

export const topicsApi = {
  list: (params = {}) => api.get('/topics', { params }).then((r) => r.data),
  get: (id) => api.get(`/topics/${id}`).then((r) => r.data),
  create: (payload) => api.post('/topics', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/topics/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/topics/${id}`).then((r) => r.data),
};
