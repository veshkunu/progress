import api from './client';

export const statisticsApi = {
  get: () => api.get('/statistics').then((r) => r.data),
};
