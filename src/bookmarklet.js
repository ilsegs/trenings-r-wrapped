(async () => {
  // Filled in by the Wrapped page when it builds the bookmark / Shortcut code.
  const APP = '__APP_URL__', MODE = '__MODE__';   // MODE: 'bookmarklet' (PC, Android) or 'shortcut' (iPhone Shortcuts)
  const isShortcut = MODE === 'shortcut' && typeof completion === 'function';

  let box = null, msg = null;
  if (!isShortcut) {
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:2147483647;left:50%;top:20px;transform:translateX(-50%);max-width:92vw;width:420px;background:#0a0a0a;color:#fff;font:16px/1.4 system-ui,sans-serif;padding:18px 20px;border-radius:14px;border:3px solid #e4002b;box-shadow:0 10px 40px rgba(0,0,0,.5)';
    msg = document.createElement('div'); box.append(msg); document.body.append(box);
  }
  const say = (t) => { if (msg) msg.textContent = t; };
  const btn = (label, bg) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'margin:12px 8px 0 0;padding:10px 16px;border-radius:8px;border:0;background:' + bg + ';color:#fff;font-weight:700;cursor:pointer'; box.append(b); return b; };
  const b64url = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

  say('Treningsår Wrapped: henter treningsdataene dine …');
  try {
    if (!/(^|\.)sporty\.no$/.test(location.hostname)) throw new Error('Åpne sporty.no, logg inn, gå til Min side og prøv igjen der.');
    const y = new Date().getFullYear();
    const from = new Date(y, 0, 1).toISOString(), to = new Date().toISOString();
    const q = 'period.start=' + from + '&period.end=' + to;
    // find the member id: from requests the page already made, or from /auth/me
    const ids = new Set();
    performance.getEntriesByType('resource').forEach((e) => { const m = e.name.match(/\/auth\/customers\/(\d+)\//); if (m) ids.add(m[1]); });
    try {
      const me = await (await fetch('/api/v1/auth/me', { credentials: 'include' })).json();
      const walk = (o, k) => { if (o && typeof o === 'object') { for (const [kk, v] of Object.entries(o)) walk(v, kk); } else if (/id$/i.test(k || '') && /^\d{3,}$/.test(String(o))) ids.add(String(o)); };
      walk(me);
    } catch (e) { /* ignore */ }
    let w = null;
    for (const id of ids) {
      const r = await fetch('/api/v1/auth/customers/' + id + '/workouts?' + q, { credentials: 'include' });
      if (!r.ok) continue;
      const j = await r.json();
      if (j && j.success && Array.isArray(j.data)) { w = j.data; break; }
    }
    if (!w) throw new Error('Fant ikke treningshistorikken. Er du logget inn? Gå til Min side, vent til siden har lastet, og prøv igjen.');
    say('Fant ' + w.length + ' økter. Henter timeplanen for instruktører …');
    // public timetable for the next 4 weeks at the centres this member trains at
    const bus = [...new Set(w.map((x) => x.businessUnit && x.businessUnit.id).filter(Boolean))];
    // the API allows at most 14 days per request, so ask for two windows
    const t0 = Date.now(), tt = [];
    for (const b of bus) for (const [d0, d1] of [[0, 14], [14, 28]]) {
      try {
        const r = await fetch('/api/v1/businessunits/' + b + '/groupactivities?period_start=' + new Date(t0 + d0 * 864e5).toISOString() + '&period_end=' + new Date(t0 + d1 * 864e5).toISOString());
        const j = await r.json();
        (j.data || []).forEach((c) => { const all = c.instructors || [], main = all.filter((i) => !i.isSubstitute); tt.push({ n: c.name, s: c.duration.start, e: c.duration.end, b: b, i: (main.length ? main : all).map((i) => i.name) }); });
      } catch (e) { /* ignore */ }
    }
    const out = JSON.stringify({ app: 'sporty-wrapped', v: 1, from: from, to: to,
      w: w.map((x) => ({ n: x.name, t: x.timepoint, b: x.businessUnit && x.businessUnit.name, bi: x.businessUnit && x.businessUnit.id })), tt: tt });
    // pack into the part of the address after '#', which browsers never send to the server
    let payload = 'j' + b64url(new TextEncoder().encode(out));
    try {
      if (window.CompressionStream) {
        const buf = await new Response(new Blob([out]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
        payload = 'z' + b64url(new Uint8Array(buf));
      }
    } catch (e) { /* keep uncompressed */ }
    const url = APP + '#d=' + payload;
    if (isShortcut) { completion(url); return; }
    say('Ferdig! ' + w.length + ' økter er klare.');
    btn('Åpne min Wrapped', '#e4002b').onclick = () => { location.href = url; };
    const copy = btn('Kopier data', '#333');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(out); copy.textContent = 'Kopiert ✓'; }
      catch (e) { const ta = document.createElement('textarea'); ta.value = out; ta.style.cssText = 'width:100%;height:90px;margin-top:10px'; box.append(ta); ta.select(); document.execCommand('copy'); copy.textContent = 'Kopiert ✓'; }
    };
    btn('Lukk', '#222').onclick = () => box.remove();
  } catch (e) {
    if (isShortcut) { completion(APP + '#e=' + encodeURIComponent(e.message)); return; }
    say(e.message);
    btn('Lukk', '#222').onclick = () => box.remove();
  }
})();
