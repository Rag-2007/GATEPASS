export { api, BASE_URL } from '../../../api/client';

// Kept for compatibility with copied Student screens. Session invalidation is
// handled centrally by the unified API client and token store.
export function setLogoutHandler(_handler: () => void) {}

