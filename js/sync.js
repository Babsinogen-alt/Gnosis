/* Gnosis — JW.org sync: pulls convention/assembly info from JW.org when online,
   merges it into local events (tagged source:'jw.org') and caches the result so it
   stays available offline. Falls back to pasting JW.org page text if the browser
   blocks the direct cross-origin fetch. */
const Sync = (() => {
  const SOURCES = [
    'https://www.jw.org/en/jehovahs-witnesses/conventions/',
    'https://events.jw.org/en'
  ];
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

  /* Best-effort parser: finds "City, Country  Month D–D, YYYY" and year+convention mentions */
  function parseJW(text) {
    const out = []; const seen = new Set();
    const push = (title, date) => {
      const key = title.toLowerCase();
      if (!seen.has(key) && date) { seen.add(key); out.push({ title: title.slice(0, 120), date }); }
    };
    // pattern: City (optional) Month D–D, YYYY  (as on events.jw.org)
    const re1 = /([A-Z][A-Za-zÀ-ÿ'’\- ]{2,40}(?:,\s*[A-Z][A-Za-zÀ-ÿ'’\- ]{2,40})?)\s*[\n▪•·-]*\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?)\s+(\d{1,2})\s*[–—-]\s*(?:[A-Za-z]+\.?\s+)?(\d{1,2}),?\s*(20\d\d)/g;
    let m;
    while ((m = re1.exec(text)) !== null) {
      const mo = MONTHS[m[2].slice(0, 3).toLowerCase()];
      if (!mo) continue;
      const city = m[1].replace(/[▪•·\n]/g, ' ').trim();
      const date = m[5] + '-' + String(mo).padStart(2, '0') + '-' + String(m[3]).padStart(2, '0');
      push(city + ' — International Convention', date);
    }
    // pattern: any line mentioning a year + convention/assembly
    text.split(/\n+/).forEach((line) => {
      const y = line.match(/\b(20\d\d)\b/);
      if (y && /(convention|assembly)/i.test(line)) {
        const clean = line.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (clean.length > 8) push(clean.slice(0, 100), y[1] + '-01-01');
      }
    });
    return out;
  }

  function merge(items) {
    const existing = Store.list('events');
    let added = 0;
    items.forEach((it) => {
      const dup = existing.find((e) => e.title.toLowerCase() === it.title.toLowerCase() || (e.source === 'jw.org' && e.date === it.date && /convention|assembly/i.test(e.title)));
      if (!dup) { Store.insert('events', { title: it.title, date: it.date, location: '', notes: '', checklist: [], source: 'jw.org' }); added++; }
    });
    return added;
  }

  async function fromJW() {
    let items = []; let fetched = 0; let blocked = false;
    for (const url of SOURCES) {
      try {
        const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 9000);
        const resp = await fetch(url, { signal: ctrl.signal });
        clearTimeout(to);
        if (!resp.ok) continue;
        const text = await resp.text();
        fetched++; items = items.concat(parseJW(text));
      } catch (e) { blocked = true; }
    }
    const added = merge(items);
    Store.setSync({ lastSync: Date.now(), count: items.length, added, note: fetched > 0 ? 'fetched live from JW.org' : (blocked ? 'direct fetch blocked — use paste fallback' : 'no data') });
    return { fetched, blocked, found: items.length, added };
  }

  function fromText(text) {
    const items = parseJW(text);
    const added = merge(items);
    Store.setSync({ lastSync: Date.now(), count: items.length, added, note: 'imported from pasted JW.org text' });
    return { found: items.length, added };
  }

  return { fromJW, fromText, parseJW };
})();
