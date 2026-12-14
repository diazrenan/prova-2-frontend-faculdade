import axios from 'axios';
import { clearAuthCookie } from '../utils/cookie.js';

const clientApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

const LOGIN_PATHS = new Set(['/login.html', '/login']);

clientApi.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    const isUnauthorized = error.response?.status === 401;
    const isLoginPage = LOGIN_PATHS.has(window.location.pathname);

    if (isUnauthorized && !isLoginPage) {
      clearAuthCookie();
      window.location.href = '/login.html';
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    const serverMessage = data?.error ?? data?.message;

    if (typeof serverMessage === 'string') return serverMessage;

    return error.message;
  }

  if (error instanceof Error) return error.message;

  return 'Erro desconhecido.';
};

export default clientApi;
