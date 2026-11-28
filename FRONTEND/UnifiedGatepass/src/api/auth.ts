import axios from 'axios';
import { AppRole } from '../auth/tokenStore';
import { BASE_URL, api } from './client';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  UserID: string;
  role: AppRole;
}

const supportedRoles: AppRole[] = ['STUDENT', 'CARETAKER', 'WARDEN'];

function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : '';
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(', ') : String(message ?? error.message ?? '');
}

function serverRequiresRole(error: unknown): boolean {
  return /role must be one of the following values/i.test(errorMessage(error));
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    const response = await axios.post<LoginResponse>(`${BASE_URL}/auth/login`, { Email: email, password });
    if (!supportedRoles.includes(response.data.role)) {
      throw new Error('This account is not supported in the unified app.');
    }
    return response.data;
  } catch (roleFreeError) {
    if (!serverRequiresRole(roleFreeError)) throw roleFreeError;
  }

  // Compatibility for the currently deployed API. The legacy endpoint requires
  // a role in the request, so determine it internally without showing a role
  // selector to the user. Once the backend is deployed, the first request wins.
  for (const role of supportedRoles) {
    try {
      const response = await axios.post<Omit<LoginResponse, 'role'>>(
        `${BASE_URL}/auth/login`,
        { Email: email, password, role },
      );
      return { ...response.data, role };
    } catch {
      // A mismatched role has the same outcome as an unknown account. Try the
      // remaining supported roles before reporting the login failure.
    }
  }

  throw new Error('Login failed. Check your email and password.');
}

export async function requestPasswordReset(email: string) {
  await api.post('/auth/forgot-password', { email });
}
