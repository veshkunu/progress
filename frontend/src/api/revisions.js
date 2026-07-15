import api from './client';

export const revisionsApi = {
  complete: (id) => api.post(`/revisions/${id}/complete`).then((r) => r.data),
  skip: (id) => api.post(`/revisions/${id}/skip`).then((r) => r.data),
  reschedule: (id, revision_date) =>
    api.patch(`/revisions/${id}/reschedule`, { revision_date }).then((r) => r.data),
};
