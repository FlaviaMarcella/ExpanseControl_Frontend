import axios from 'axios';

const TOKEN_STORAGE_KEY = 'expensecontrol.token';

/**
 * Instância central do axios. Toda chamada à API passa por aqui —
 * é o equivalente a um RestTemplate/WebClient configurado uma única vez
 * em Java, em vez de instanciar cliente HTTP em cada lugar.
 */
export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor de requisição: anexa automaticamente o header
 * "Authorization: Bearer {token}" em toda chamada, se houver um token salvo.
 * Evita repetir essa lógica em cada página/serviço.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Interceptor de resposta: se a API responder 401 (token ausente/expirado),
 * limpa o token local e força o usuário de volta para o login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}
