import { icon } from './icons';

export function toast(msg: string, kind: 'ok' | 'err' | 'info' = 'ok') {
  let host = document.getElementById('toasts');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toasts'; host.className = 'toasts'; host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.innerHTML = icon(kind === 'ok' ? 'check' : kind === 'err' ? 'alert' : 'info', 18);
  const span = document.createElement('span'); span.textContent = msg; el.appendChild(span);
  host.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 250); }, kind === 'err' ? 4500 : 2600);
}
