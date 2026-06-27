import { apiClient } from './client';

export type WorkflowTrigger =
  | 'customer_created' | 'customer_status_changed'
  | 'lead_stage_changed' | 'lead_won'
  | 'ticket_created' | 'ticket_closed';

export type WorkflowActionType = 'send_email' | 'create_activity' | 'assign_user' | 'webhook';

export interface WorkflowCondition {
  field: string;
  operator: string;
  value: string;
}

export interface WorkflowAction {
  type: WorkflowActionType;
  config: Record<string, string>;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  trigger: WorkflowTrigger;
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  isActive: boolean;
  runCount: number;
  createdAt: string;
}

export interface WorkflowExecution {
  id: string;
  status: string;
  resultLog?: string;
  createdAt: string;
}

export const workflowsApi = {
  list: () => apiClient.get<Workflow[]>('/workflows').then(r => r.data),
  get: (id: string) => apiClient.get<Workflow>(`/workflows/${id}`).then(r => r.data),
  create: (payload: Partial<Workflow>) => apiClient.post<Workflow>('/workflows', payload).then(r => r.data),
  update: (id: string, payload: Partial<Workflow>) => apiClient.patch<Workflow>(`/workflows/${id}`, payload).then(r => r.data),
  toggle: (id: string) => apiClient.patch<Workflow>(`/workflows/${id}/toggle`).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/workflows/${id}`).then(r => r.data),
  getExecutions: (id: string) => apiClient.get<WorkflowExecution[]>(`/workflows/${id}/executions`).then(r => r.data),
};
