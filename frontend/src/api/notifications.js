import api from './client';

export const notificationsApi = {
  get: () => api.get('/notifications').then((r) => r.data),
};
