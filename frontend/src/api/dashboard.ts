import { apiClient } from './client';
import { DashboardOverview } from '../types';

export const dashboardApi = {
  overview: () => apiClient.get<DashboardOverview>('/dashboard/overview').then((r) => r.data),
};
