import { apiClient } from './client';
import { Role, User } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
  role: Role;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<LoginResponse>('/auth/login', payload).then((r) => r.data),
};
