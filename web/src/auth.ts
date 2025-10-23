export const GW_KEY_STORAGE = 'gw_api_key';
export function getGwKey() { return localStorage.getItem(GW_KEY_STORAGE) || ''; }
export function setGwKey(k: string) { localStorage.setItem(GW_KEY_STORAGE, k); }
export function clearGwKey() { localStorage.removeItem(GW_KEY_STORAGE); }