// Words for scripts, in the language of the page. English pages carry no word list and use the text as written.
const el = document.getElementById('zp-words');
const page: { w: Record<string, string>; p: string[] } = el ? JSON.parse(el.textContent!) : { w: {}, p: [] };

export const say = (text: string, vars: Record<string, string | number> = {}) =>
  (page.w[text] ?? text).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));

/** The page of a tool in this page's language, or in English when there is none. */
export const toolHref = (slug: string) => (page.p.includes(slug) ? `/${document.documentElement.lang}/${slug}/` : `/tools/${slug}/`);
