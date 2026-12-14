import clientApi from './clientApi.js';
import type { User, UserCreate } from '../types/models.js';

export const login = async (
  email: string,
  password: string
): Promise<{ token: string; user: User }> => {
  const response = await clientApi.post<{ token: string; user: User }>(
    '/login',
    new URLSearchParams({ email, password })
  );
  return response.data;
};

export const register = async (payload: UserCreate): Promise<User> => {
  const response = await clientApi.post<User>('/users', payload);
  return response.data;
};

export const logout = async (): Promise<void> => {
  await clientApi.post('/logout');
};
