export const getCookie = (name: string): string | null => {
  const match = document.cookie
    .split(';')
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith(`${name}=`));

  if (!match) return null;

  return decodeURIComponent(match.slice(name.length + 1));
};

export const setAuthCookie = (token: string, maxAgeSeconds = 86400): void => {
  document.cookie = `auth_token=${encodeURIComponent(token)}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`;
};

export const clearAuthCookie = (): void => {
  document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict';
};
