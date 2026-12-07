// Favorites & recently used tools — stored only on this device.
const get = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const set = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const favs = () => get('kk-fav');
export const recents = () => get('kk-recent');
export const isFav = (s: string) => favs().includes(s);
export function toggleFav(s: string) { const f = favs(); set('kk-fav', f.includes(s) ? f.filter((x) => x !== s) : [s, ...f]); }
export function pushRecent(s: string) { set('kk-recent', [s, ...recents().filter((x) => x !== s)].slice(0, 8)); }
