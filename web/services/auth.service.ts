import api from '@/lib/api';
import { User, ApiResponse } from '@/types';

export async function signup(email: string, password: string) {
  const { data } = await api.post<ApiResponse<{ user: User }>>('/auth/signup', { email, password });
  return data.data.user;
}

export async function login(email: string, password: string) {
  const { data } = await api.post<ApiResponse<{ user: User }>>('/auth/login', { email, password });
  return data.data.user;
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function getMe() {
  const { data } = await api.get<ApiResponse<{ user: User }>>('/auth/me');
  return data.data.user;
}
