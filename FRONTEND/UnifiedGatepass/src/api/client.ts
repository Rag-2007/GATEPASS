import axios from 'axios';
import { clearTokens, getAccessToken, getRefreshToken, getUserId, saveTokens } from '../auth/tokenStore';

export const BASE_URL = process.env.EXPO_PUBLIC_API_URL!;

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const [userId, refreshToken] = await Promise.all([getUserId(), getRefreshToken()]);
    if (!userId || !refreshToken) return null;
    try {
      const response = await axios.post(`${BASE_URL}/auth/refresh`, { userId, refreshToken });
      await saveTokens(response.data.accessToken, response.data.refreshToken, response.data.userid);
      return response.data.accessToken as string;
    } catch {
      await clearTokens();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401 || originalRequest?._retry) throw error;
    originalRequest._retry = true;
    const token = await refreshAccessToken();
    if (!token) throw error;
    originalRequest.headers.Authorization = `Bearer ${token}`;
    return api(originalRequest);
  },
);
