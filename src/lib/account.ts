// ZutPat account on the website. Guests never call the server: every tool
// works without it. Signing in adds sync, locker, reminders and AI studio.

export const API = (import.meta.env.PUBLIC_API_URL as string | undefined) || 'https://api.zutpat.com';
export const GOOGLE_CLIENT_ID = (import.meta.env.PUBLIC_GOOGLE_CLIENT_ID as string | undefined) || '';

export type User = { id: string; email: string; name: string | null; avatarUrl: string | null };

const K = { access: 'zp-access', refresh: 'zp-refresh', user: 'zp-user', removed: 'kk-fav-removed' };
const ls = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k: string) => { try { localStorage.removeItem(k); } catch {} },
};

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

export const currentUser = (): User | null => { try { return JSON.parse(ls.get(K.user) || 'null'); } catch { return null; } };
export const signedIn = () => !!ls.get(K.refresh);

function saveSession(b: any) {
  ls.set(K.access, b.accessToken);
  ls.set(K.refresh, b.refreshToken);
  if (b.user) ls.set(K.user, JSON.stringify(b.user));
}

function clearSession() {
  [K.access, K.refresh, K.user].forEach(ls.del);
  dispatchEvent(new CustomEvent('zp-auth'));
}

let refreshing: Promise<boolean> | null = null;
function refresh() {
  return (refreshing ??= (async () => {
    try {
      const r = await fetch(`${API}/v1/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: ls.get(K.refresh) }) });
      if (!r.ok) { if (r.status === 401) clearSession(); return false; }
      saveSession(await r.json());
      return true;
    } catch { return false; } finally { refreshing = null; }
  })());
}

export async function api<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const go = () => {
    const h = new Headers(init.headers);
    const t = ls.get(K.access);
    if (t) h.set('authorization', `Bearer ${t}`);
    if (init.json !== undefined) h.set('content-type', 'application/json');
    return fetch(`${API}/v1${path}`, { ...init, headers: h, body: init.json !== undefined ? JSON.stringify(init.json) : init.body });
  };
  let r: Response;
  try {
    r = await go();
    if (r.status === 401 && ls.get(K.refresh) && (await refresh())) r = await go();
  } catch {
    throw new ApiError(0, 'offline', 'Could not reach ZutPat. Check your internet. The tools still work offline.');
  }
  if (!r.ok) {
    let b: any = {};
    try { b = await r.json(); } catch {}
    throw new ApiError(r.status, b.error || 'error', b.message || 'Something went wrong. Please try again.');
  }
  const type = r.headers.get('content-type') || '';
  return (type.includes('application/json') ? r.json() : r.blob()) as Promise<T>;
}

async function finishSignIn(b: any) {
  saveSession(b);
  await syncTools();
  dispatchEvent(new CustomEvent('zp-auth'));
  return b.user as User;
}

export const startEmail = (email: string) => api('/auth/email/start', { method: 'POST', json: { email } });
export const verifyEmail = async (email: string, code: string) => finishSignIn(await api('/auth/email/verify', { method: 'POST', json: { email, code } }));
export const signInGoogle = async (idToken: string) => finishSignIn(await api('/auth/google', { method: 'POST', json: { idToken } }));

export async function signOut() {
  const r = ls.get(K.refresh);
  if (r) api('/auth/logout', { method: 'POST', json: { refreshToken: r } }).catch(() => {});
  clearSession();
}

export async function deleteAccount() {
  await api('/me', { method: 'DELETE' });
  clearSession();
}

const getList = (k: string): string[] => { try { return JSON.parse(ls.get(k) || '[]'); } catch { return []; } };

/** Merges this browser's saved and recent tools with the account (and the app). */
export async function syncTools() {
  if (!signedIn()) return;
  const b = await api('/me/prefs/merge', { method: 'POST', json: { saved: getList('kk-fav'), recent: getList('kk-recent'), removed: getList(K.removed) } });
  ls.set('kk-fav', JSON.stringify(b.saved));
  ls.set('kk-recent', JSON.stringify(b.recent.slice(0, 8)));
  ls.del(K.removed);
}

/** Called by the store when a tool is un-saved, so sync removes it everywhere. */
export function noteRemoved(slug: string) {
  if (!signedIn()) return;
  ls.set(K.removed, JSON.stringify([...new Set([...getList(K.removed), slug])]));
}

/** Once per browser session: refresh the user and sync quietly. */
export function backgroundSync() {
  if (!signedIn()) return;
  try { if (sessionStorage.getItem('zp-synced')) return; sessionStorage.setItem('zp-synced', '1'); } catch {}
  api('/me').then((b) => ls.set(K.user, JSON.stringify(b.user))).catch(() => {});
  syncTools().catch(() => {});
}
