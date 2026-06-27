import { apiClient } from './client';
import { User, Role } from '../types';

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
}

export const usersApi = {
  list: () => apiClient.get<User[]>('/users').then((r) => r.data),
  create: (payload: CreateUserPayload) =>
    apiClient.post<User>('/users', payload).then((r) => r.data),
  update: (id: string, payload: Partial<CreateUserPayload>) =>
    apiClient.patch<User>(`/users/${id}`, payload).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/users/${id}`).then((r) => r.data),
  myProfile: () => apiClient.get<User>('/users/profile/me').then((r) => r.data),
  updateMyProfile: (payload: Partial<User>) =>
    apiClient.patch<User>('/users/profile/me', payload).then((r) => r.data),
  changeMyPassword: (currentPassword: string, newPassword: string) =>
    apiClient
      .patch('/users/profile/me/password', { currentPassword, newPassword })
      .then((r) => r.data),
};
