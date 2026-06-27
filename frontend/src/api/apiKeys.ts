import { apiClient } from './client';

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  isActive: boolean;
  requestCount: number;
  lastUsedAt?: string;
  createdAt: string;
}

export interface ApiKeyCreated {
  key: string;
  record: ApiKey;
}

export interface ApiKeyStats {
  total: number;
  active: number;
  totalRequests: number;
  keys: ApiKey[];
}

export const apiKeysApi = {
  list: () => apiClient.get<ApiKey[]>('/api-keys').then(r => r.data),
  stats: () => apiClient.get<ApiKeyStats>('/api-keys/stats').then(r => r.data),
  create: (payload: { name: string; scopes?: string[] }) =>
    apiClient.post<ApiKeyCreated>('/api-keys', payload).then(r => r.data),
  revoke: (id: string) => apiClient.delete(`/api-keys/${id}/revoke`).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/api-keys/${id}`).then(r => r.data),
};
