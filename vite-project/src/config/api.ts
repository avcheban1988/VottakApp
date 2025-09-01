const isProd = (import.meta as any).env?.PROD;

export const API_CONFIG = {
  // Надёжный базовый URL: VITE_API_URL, иначе текущее происхождение страницы
  baseURL: isProd
    ? (((import.meta as any).env?.VITE_API_URL as string) || (typeof window !== 'undefined' ? window.location.origin : ''))
    : (((import.meta as any).env?.VITE_API_URL as string) || 'http://localhost:7003')
};
