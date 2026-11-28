import * as SecureStore from 'expo-secure-store';

export type AppRole = 'STUDENT' | 'CARETAKER' | 'WARDEN';

const KEYS = {
  accessToken: 'unified_access_token',
  refreshToken: 'unified_refresh_token',
  userId: 'unified_user_id',
  role: 'unified_user_role',
} as const;

let onSessionCleared: (() => void) | null = null;

export function setSessionClearedHandler(handler: (() => void) | null) {
  onSessionCleared = handler;
}

export async function saveTokens(accessToken: string, refreshToken: string, userId: string, role?: AppRole) {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.accessToken, accessToken),
    SecureStore.setItemAsync(KEYS.refreshToken, refreshToken),
    SecureStore.setItemAsync(KEYS.userId, userId),
    role ? SecureStore.setItemAsync(KEYS.role, role) : Promise.resolve(),
  ]);
}

export async function getAccessToken() { return SecureStore.getItemAsync(KEYS.accessToken); }
export async function getRefreshToken() { return SecureStore.getItemAsync(KEYS.refreshToken); }
export async function getUserId() { return SecureStore.getItemAsync(KEYS.userId); }
export async function getRole() { return SecureStore.getItemAsync(KEYS.role) as Promise<AppRole | null>; }

export async function clearTokens() {
  await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
  onSessionCleared?.();
}
