import { apiClient } from './client';
import { Customer } from '../types';

export const customersApi = {
  list: () => apiClient.get<Customer[]>('/customers').then((r) => r.data),
  get: (id: string) => apiClient.get<Customer>(`/customers/${id}`).then((r) => r.data),
  create: (payload: Partial<Customer>) =>
    apiClient.post<Customer>('/customers', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Customer>) =>
    apiClient.patch<Customer>(`/customers/${id}`, payload).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/customers/${id}`).then((r) => r.data),
};
