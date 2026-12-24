import { kb } from './common';
import { esc } from './search';
import { say } from './say';
import { looksHeic } from './heic';
import { decode, previewUrl } from './image';

/** Reorderable list of files rendered into a <ul class="list">. */
export function fileList(ul: HTMLElement, onChange: (files: File[]) => void, thumbs = false) {
  let files: File[] = [];
  const urls = new Map<File, string>();
  /** Browsers that cannot show HEIC get a small JPG thumbnail once the photo is decoded. */
  const heicThumb = async (f: File) => {
    urls.set(f, '');
    try {
      const img = await decode(f);
      urls.set(f, await previewUrl(f, img, 160));
      if ('close' in img) img.close();
      if (files.includes(f)) render();
    } catch { /* the tool reports unreadable files when it runs */ }
  };
  const render = () => {
    ul.innerHTML = files.map((f, i) => {
      let t = '';
      if (thumbs) { if (!urls.has(f)) { if (looksHeic(f)) heicThumb(f); else urls.set(f, URL.createObjectURL(f)); } t = `<img${urls.get(f) ? ` src="${urls.get(f)}"` : ''} alt="">`; }
      return `<li>${t}<span class="nm">${i + 1}. ${esc(f.name)} <small class="muted">${kb(f.size)}</small></span>
        <button class="icon-btn" data-a="up" data-i="${i}" aria-label="${say('Move up')}">↑</button>
        <button class="icon-btn" data-a="down" data-i="${i}" aria-label="${say('Move down')}">↓</button>
        <button class="icon-btn" data-a="del" data-i="${i}" aria-label="${say('Remove')}">✕</button></li>`;
    }).join('');
    onChange(files);
  };
  ul.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const i = +b.dataset.i!;
    if (b.dataset.a === 'up' && i > 0) [files[i - 1], files[i]] = [files[i], files[i - 1]];
    if (b.dataset.a === 'down' && i < files.length - 1) [files[i + 1], files[i]] = [files[i], files[i + 1]];
    if (b.dataset.a === 'del') files.splice(i, 1);
    render();
  });
  return {
    add(fs: File[]) { files = files.concat(fs); render(); },
    clear() { files = []; render(); },
    get files() { return files; },
  };
}
