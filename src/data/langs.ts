// One place that decides which language versions a tool page has, so hreflang stays reciprocal.
import { HI_SLUGS } from './hi';
import { MR_SLUGS } from './mr';
import { VIDEO_TOOLS } from './video';
import { WORLD, WORLD_LANGS, type WorldLang } from './world';
export type Alternates = { en: string; hi?: string; mr?: string; world?: { lang: WorldLang; name: string; href: string }[] };
const GLOBAL = new Set(VIDEO_TOOLS.map((t) => t.slug));
/** Tools for everyone, not only for Indian forms. Their English page is marked "en" instead of "en-IN". */
export const isGlobal = (slug: string) => GLOBAL.has(slug);
export function alternatesFor(slug: string): Alternates | undefined {
  const world = (Object.keys(WORLD) as WorldLang[]).filter((l) => WORLD[l][slug]).map((l) => ({ lang: l, name: WORLD_LANGS[l].name, href: `/${l}/${slug}/` }));
  if (!HI_SLUGS.has(slug) && !MR_SLUGS.has(slug) && !world.length) return undefined;
  return { en: `/tools/${slug}/`, ...(HI_SLUGS.has(slug) ? { hi: `/hi/${slug}/` } : {}), ...(MR_SLUGS.has(slug) ? { mr: `/mr/${slug}/` } : {}), ...(world.length ? { world } : {}) };
}
