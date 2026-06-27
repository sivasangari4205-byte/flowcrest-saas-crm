import { apiClient } from './client';
import { Ticket } from '../types';

export const ticketsApi = {
  list: () => apiClient.get<Ticket[]>('/tickets').then((r) => r.data),
  create: (payload: Partial<Ticket>) =>
    apiClient.post<Ticket>('/tickets', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Ticket>) =>
    apiClient.patch<Ticket>(`/tickets/${id}`, payload).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/tickets/${id}`).then((r) => r.data),
};
