import { apiClient } from './client';

export interface OrgWithStats {
  id: string;
  name: string;
  subdomain: string;
  planStatus: string;
  isActive: boolean;
  industry?: string;
  contactEmail?: string;
  createdAt: string;
  userCount: number;
  subscription?: {
    plan: string;
    status: string;
    seatCount: number;
    currentPeriodEnd?: string;
  };
}

export interface PlatformStats {
  totalOrgs: number;
  totalUsers: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  mrr: number;
  planBreakdown: Record<string, number>;
  orgGrowth: { month: string; count: string }[];
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: string;
  organizationId: string;
  isActive: boolean;
  createdAt: string;
}

export interface PlatformSubscription {
  id: string;
  organizationId: string;
  plan: string;
  status: string;
  seatCount: number;
  currentPeriodEnd?: string;
  createdAt: string;
  organization?: { name: string; subdomain: string };
}

export const superAdminApi = {
  // Stats
  getStats: () => apiClient.get<PlatformStats>('/super-admin/stats').then(r => r.data),

  // Organizations
  getOrganizations: () => apiClient.get<OrgWithStats[]>('/super-admin/organizations').then(r => r.data),
  getOrganizationDetail: (id: string) => apiClient.get<any>(`/super-admin/organizations/${id}`).then(r => r.data),
  createOrganization: (data: { orgName: string; subdomain: string; adminName: string; adminEmail: string; adminPassword: string }) =>
    apiClient.post('/super-admin/organizations', data).then(r => r.data),
  updateOrganization: (id: string, data: { name?: string; subdomain?: string }) =>
    apiClient.patch(`/super-admin/organizations/${id}`, data).then(r => r.data),
  suspendOrganization: (id: string) => apiClient.patch(`/super-admin/organizations/${id}/suspend`).then(r => r.data),
  reactivateOrganization: (id: string) => apiClient.patch(`/super-admin/organizations/${id}/reactivate`).then(r => r.data),
  deleteOrganization: (id: string) => apiClient.delete(`/super-admin/organizations/${id}`).then(r => r.data),

  // Users
  getUsers: () => apiClient.get<PlatformUser[]>('/super-admin/users').then(r => r.data),
  toggleUserStatus: (id: string) => apiClient.patch(`/super-admin/users/${id}/toggle-status`).then(r => r.data),

  // Subscriptions
  getSubscriptions: () => apiClient.get<PlatformSubscription[]>('/super-admin/subscriptions').then(r => r.data),
  overridePlan: (orgId: string, plan: string, status: string) =>
    apiClient.patch(`/super-admin/subscriptions/${orgId}/override`, { plan, status }).then(r => r.data),
};
