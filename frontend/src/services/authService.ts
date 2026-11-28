import api from './api';
import type { ApiResponse, AuthData, User } from '../types';

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<AuthData> {
    const res = await api.post<ApiResponse<AuthData>>('/api/auth/register', data);
    return res.data.data;
  },

  async login(data: { email: string; password: string }): Promise<AuthData> {
    const res = await api.post<ApiResponse<AuthData>>('/api/auth/login', data);
    return res.data.data;
  },

  async getMe(): Promise<User> {
    const res = await api.get<ApiResponse<User>>('/api/auth/me');
    return res.data.data;
  },
};
