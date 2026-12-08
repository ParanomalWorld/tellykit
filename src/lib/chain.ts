import { handoff } from './common';
import { icon } from './icons';
import { toast } from './toast';

/** "Continue with" bar: sends the current result straight into another tool. */
export function chainBar(host: HTMLElement, getFile: () => File | null, targets: [string, string][]) {
  host.querySelector('.chain')?.remove();
  const bar = document.createElement('div');
  bar.className = 'chain';
  bar.innerHTML = `<span class="lbl">Continue with</span>` + targets.map(([s, l]) => `<button type="button" class="btn ghost sm" data-go="${s}">${l} ${icon('arrow', 15)}</button>`).join('');
  bar.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest('[data-go]') as HTMLElement | null;
    const f = getFile();
    if (!b || !f) return;
    if (await handoff(f)) location.href = `/tools/${b.dataset.go}/`;
    else toast('Could not pass the file along. Download it and open the next tool.', 'err');
  });
  host.appendChild(bar);
}
