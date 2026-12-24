(async (home) => {
  /* Runs only when the visitor presses their ZutPat bookmark, on the YouTube video they have open. */
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (f, ms) => { for (let t = 0; t < ms; t += 200) { const x = f(); if (x) return x; await wait(200); } return null; };
  const tool = home + '/tools/youtube-transcript-generator/';
  $('#zutpat-note')?.remove();
  const note = document.createElement('div');
  note.id = 'zutpat-note';
  note.style.cssText = 'position:fixed;z-index:99999;left:50%;top:80px;transform:translateX(-50%);max-width:90vw;padding:14px 20px;border-radius:12px;background:#1b2230;color:#fff;font:600 16px system-ui';
  const say = (t) => { note.textContent = t; document.body.append(note); };
  const id = new URLSearchParams(location.search).get('v') || (location.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})/) || [])[1];
  if (!/(^|\.)youtube\.com$/.test(location.hostname) || !id) { location.href = tool; return; }
  if (/^\/shorts/.test(location.pathname) || location.hostname === 'm.youtube.com') { location.href = 'https://www.youtube.com/watch?v=' + id + '&app=desktop'; return; }
  say('ZutPat: opening the transcript...');
  const all = () => [...document.querySelectorAll('transcript-segment-view-model,ytd-transcript-segment-renderer')];
  const rows = () => all().filter((r) => r.offsetParent);
  const sig = (l) => l.length + (l[1]?.textContent ?? '') + (l[l.length - 1]?.textContent ?? '');
  if (!rows().length) {
    /* YouTube can keep the previous video's transcript hidden in the page. Remember it, so it is not taken for this one. */
    const stale = sig(all());
    const button = () => $('ytd-watch-metadata ytd-video-description-transcript-section-renderer button');
    /* The page may still be loading, so keep trying to open the description. */
    let open = 0;
    const show = await until(() => {
      if (button()) return button();
      const more = $('ytd-watch-metadata #description-inline-expander #expand') || $('ytd-watch-metadata #expand');
      if (more?.offsetParent) more.click(); else if (more) open++;
      return open > 30 && 'none';
    }, 20000);
    if (!show || show === 'none') { say('ZutPat: YouTube shows no transcript for this video.'); setTimeout(() => note.remove(), 6000); return; }
    let n = 0;
    const list = await until(() => {
      if (n++ % 30 === 0 && !rows().length) button()?.click();
      const r = rows();
      return r.length && (sig(r) !== stale || n > 40) && r;
    }, 20000);
    if (!list) { say('ZutPat: the transcript did not open. Reload the page and try again.'); setTimeout(() => note.remove(), 6000); return; }
  }
  await wait(400);
  const text = rows().map((r) => r.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  const url = tool + '#yt=' + id + '&t=' + encodeURIComponent(text);
  if (url.length < 1900000) { note.remove(); location.href = url; return; }
  await navigator.clipboard.writeText(text).catch(() => {});
  say('ZutPat: this transcript is very long, so it was copied. Paste it into ZutPat.');
})
