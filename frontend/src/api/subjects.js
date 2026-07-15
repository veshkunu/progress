import api from './client';

export const subjectsApi = {
  list: () => api.get('/subjects').then((r) => r.data),
  create: (payload) => api.post('/subjects', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/subjects/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/subjects/${id}`).then((r) => r.data),
};
