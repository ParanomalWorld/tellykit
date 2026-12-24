// One place that decides which language versions a page has, so hreflang stays reciprocal.
import { HI } from './hi';
import { MR } from './mr';
import type { HiPage } from './hi';
import type { Tool } from './tools';
import type { Lang } from './ui';
import { WORLD, WORLD_LANGS, type WorldLang } from './world';
export type Alternates = { en: string; hi?: string; mr?: string; world?: { lang: WorldLang; name: string; href: string }[] };

export type OtherLang = Exclude<Lang, 'en'>;
/** The translated tool pages of each language, by slug. */
export const PAGES: Record<OtherLang, Record<string, HiPage>> = { hi: HI, mr: MR, ...WORLD };
export const LANG_NAMES: Record<OtherLang, string> = { es: WORLD_LANGS.es.name, pt: WORLD_LANGS.pt.name, id: WORLD_LANGS.id.name, hi: 'हिंदी', mr: 'मराठी' };

const GLOBAL_CATS: Tool['cat'][] = ['image', 'pdf', 'video', 'travel'];
const GLOBAL_SLUGS = new Set(['qr-code-generator', 'word-counter', 'json-formatter', 'age-calculator', 'passport-photo-print']);
/** Tools for everyone, not only for Indian forms. Their English page is marked "en" instead of "en-IN". */
export const isGlobal = (t: Pick<Tool, 'slug' | 'cat'>) => GLOBAL_CATS.includes(t.cat) || GLOBAL_SLUGS.has(t.slug);

const worldLangs = Object.keys(WORLD) as WorldLang[];
export function alternatesFor(slug: string): Alternates | undefined {
  const world = worldLangs.filter((l) => WORLD[l][slug]).map((l) => ({ lang: l, name: WORLD_LANGS[l].name, href: `/${l}/${slug}/` }));
  if (!HI[slug] && !MR[slug] && !world.length) return undefined;
  return { en: `/tools/${slug}/`, ...(HI[slug] ? { hi: `/hi/${slug}/` } : {}), ...(MR[slug] ? { mr: `/mr/${slug}/` } : {}), ...(world.length ? { world } : {}) };
}
/** The home page and the front page of each language. */
export const HOME_ALTERNATES: Alternates = { en: '/', hi: '/hi/', mr: '/mr/', world: worldLangs.map((l) => ({ lang: l, name: WORLD_LANGS[l].name, href: `/${l}/` })) };
