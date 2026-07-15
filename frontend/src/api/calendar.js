import api from './client';

export const calendarApi = {
  getRange: (start, end) =>
    api.get('/calendar', { params: { start, end } }).then((r) => r.data),
};
