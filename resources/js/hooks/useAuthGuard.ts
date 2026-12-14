import { useEffect } from 'react';
import { getCookie } from '../utils/cookie.js';

const useAuthGuard = (): void => {
  useEffect(() => {
    const token = getCookie('auth_token');

    if (!token) {
      window.location.href = '/login.html';
    }
  }, []);
};

export default useAuthGuard;
