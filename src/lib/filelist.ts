import { kb } from './common';
import { esc } from './search';

/** Reorderable list of files rendered into a <ul class="list">. */
export function fileList(ul: HTMLElement, onChange: (files: File[]) => void, thumbs = false) {
  let files: File[] = [];
  const urls = new Map<File, string>();
  const render = () => {
    ul.innerHTML = files.map((f, i) => {
      let t = '';
      if (thumbs) { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); t = `<img src="${urls.get(f)}" alt="">`; }
      return `<li>${t}<span class="nm">${i + 1}. ${esc(f.name)} <small class="muted">${kb(f.size)}</small></span>
        <button class="icon-btn" data-a="up" data-i="${i}" aria-label="Move up">↑</button>
        <button class="icon-btn" data-a="down" data-i="${i}" aria-label="Move down">↓</button>
        <button class="icon-btn" data-a="del" data-i="${i}" aria-label="Remove">✕</button></li>`;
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
