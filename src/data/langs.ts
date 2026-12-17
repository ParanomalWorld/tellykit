// One place that decides which language versions a tool page has, so hreflang stays reciprocal.
import { HI_SLUGS } from './hi';
import { MR_SLUGS } from './mr';
export type Alternates = { en: string; hi?: string; mr?: string };
export function alternatesFor(slug: string): Alternates | undefined {
  if (!HI_SLUGS.has(slug) && !MR_SLUGS.has(slug)) return undefined;
  return { en: `/tools/${slug}/`, ...(HI_SLUGS.has(slug) ? { hi: `/hi/${slug}/` } : {}), ...(MR_SLUGS.has(slug) ? { mr: `/mr/${slug}/` } : {}) };
}
