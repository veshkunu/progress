import api from './client';

export const usersApi = {
  updateMe: (payload) => api.patch('/users/me', payload).then((r) => r.data),
  deleteMe: () => api.delete('/users/me').then((r) => r.data),
};
