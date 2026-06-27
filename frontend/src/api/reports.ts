import { apiClient } from './client';
import { ReportSummary } from '../types';

export const reportsApi = {
  summary: () => apiClient.get<ReportSummary>('/reports/summary').then((r) => r.data),
  downloadCsv: () =>
    apiClient.get('/reports/export/csv', { responseType: 'blob' }).then((r) => r.data),
  downloadExcel: () =>
    apiClient.get('/reports/export/excel', { responseType: 'blob' }).then((r) => r.data),
};
