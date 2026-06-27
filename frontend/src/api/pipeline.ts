import { apiClient } from './client';
import { Lead, LeadStage } from '../types';

export const pipelineApi = {
  list: () => apiClient.get<Lead[]>('/pipeline').then((r) => r.data),
  create: (payload: Partial<Lead>) =>
    apiClient.post<Lead>('/pipeline', payload).then((r) => r.data),
  update: (id: string, payload: Partial<Lead>) =>
    apiClient.patch<Lead>(`/pipeline/${id}`, payload).then((r) => r.data),
  move: (id: string, stage: LeadStage, position?: number) =>
    apiClient.patch<Lead>(`/pipeline/${id}/move`, { stage, position }).then((r) => r.data),
  addNote: (id: string, content: string) =>
    apiClient.post(`/pipeline/${id}/notes`, { content }).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/pipeline/${id}`).then((r) => r.data),
};
