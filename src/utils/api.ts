export const api = (path: string, init?: RequestInit) => {
  const base = import.meta.env.VITE_BACKEND_URL ?? '';
  return fetch(`${base}${path}`, init);
};
