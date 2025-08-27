const isProd = (import.meta as any).env?.PROD;

export const API_CONFIG = {
  // В продакшене жёстко идём на публичный IP/порт Node
  baseURL: isProd ? 'http://141.8.192.217:7003' : ((import.meta as any).env?.VITE_API_URL || 'http://localhost:7003')
};
