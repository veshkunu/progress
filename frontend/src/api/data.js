import api from './client';

export const dataApi = {
  // Downloads the CSV export and triggers a browser save.
  exportCsv: async () => {
    const res = await api.get('/data/export', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revision147_topics.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  importCsv: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post('/data/import', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
};
