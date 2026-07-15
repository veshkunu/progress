import api from './client';

export const patternsApi = {
  list: () => api.get('/patterns').then((r) => r.data),
  create: (payload) => api.post('/patterns', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/patterns/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/patterns/${id}`).then((r) => r.data),
};
