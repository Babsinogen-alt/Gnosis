/* Gnosis — JW.org import.

   The app never fetches jw.org itself. A browser will not let one site read another
   without that site's permission, and jw.org's Terms of Use ask that its content not be
   reproduced in other apps. So you copy the place and date from a JW.org conventions
   page and paste them here; this module turns that text into local events that stay on
   your own device. */
const Sync = (() => {
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const M = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
  const ORD = '(?:st|nd|rd|th)?';

  /* Country names (and the common short forms) so that "City, Country" can be told apart
     from ordinary sentences that happen to contain a comma. */
  const COUNTRIES = new Map();
  ('Afghanistan|Albania|Algeria|Angola|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cambodia|Cameroon|Canada|Cape Verde|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo|Costa Rica|Croatia|Cuba|Cyprus|Czech Republic|Czechia|Democratic Republic of the Congo|Denmark|Djibouti|Dominica|Dominican Republic|East Timor|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hong Kong|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Ivory Coast|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Korea|North Korea|South Korea|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Lithuania|Luxembourg|Macau|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Macedonia|Norway|Oman|Pakistan|Palau|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Russia|Rwanda|Samoa|San Marino|São Tomé and Príncipe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Turkey|Türkiye|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|United States of America|Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe|' +
   'UK|U\.K\.|USA|U\.S\.A\.|U\.S\.|Côte d\'Ivoire|Cote d\'Ivoire|Reunion|Réunion|Puerto Rico|Palestine')
    .split('|').forEach((c) => COUNTRIES.set(c.toLowerCase().replace(/[.'\u2019]/g, '').replace(/\s+/g, ' ').trim(), c));

  /* Words that show a comma-separated phrase is a heading or a sentence, not a place. */
  const NOT_PLACE = new Set(('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december ' +
    'highlights feature drama welcome learn more international regional special circuit convention conventions assembly assemblies meeting meetings africa americas asia pacific europe ' +
    'privacy settings terms use copyright trademarks medical section disclaimer breach variation law severability entire agreement cookies policy global ' +
    'play download share close view hide navigation menu skip content select language languages display only sign website available publication edition printed digital audio video ' +
    'official jehovah witnesses bible study library search find near you free admission collections no the this our your all new read watch visit attend see ' +
    'jw org').split(' '));

  const key = (s) => s.toLowerCase().replace(/[.'\u2019]/g, '').replace(/\s+/g, ' ').trim();
  const isCountry = (s) => COUNTRIES.has(key(s));
  const isAllCaps = (s) => /^[\p{Lu}][\p{Lu} .'()-]{2,}$/u.test(s) && (s.match(/\p{Lu}/gu) || []).length >= 3;
  const hasGeoSuffix = (s) => /\b(State|Province|Region|County|District|Territory|Island|Islands|Republic|Kingdom|Emirates|Department|Governorate|Prefecture|Oblast)\b/i.test(s);
  const W1 = "\\p{Lu}[\\p{L}.'()-]*";
  const WN = "[\\p{Lu}(][\\p{L}.'()-]*";
  const PART_RE = new RegExp('^' + W1 + '(?:\\s+' + WN + '){0,4}$', 'u');

  const mon = (s) => (s ? MONTHS[s.slice(0, 3).toLowerCase()] : null);
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => {
    if (!m || !(d >= 1 && d <= 31)) return null;
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return y + '-' + pad(m) + '-' + pad(d);
  };
  /* A date with no year: use this year, or next year if it has already gone by. */
  const defaultYear = (m, d) => {
    const now = new Date();
    const y = now.getFullYear();
    return new Date(y, m - 1, d).getTime() < now.getTime() - 30 * 864e5 ? y + 1 : y;
  };
  const range = (s, e) => {
    if (!s) return null;
    if (!e) return { date: s, endDate: s };
    return e < s ? null : { date: s, endDate: e };
  };

  const PATTERNS = [
    { // August 14-16, 2026 · August 14 - August 16, 2026
      re: new RegExp('\\b(' + M + ')\\.?\\s+(\\d{1,2})' + ORD + '\\s*-\\s*(?:(' + M + ')\\.?\\s+)?(\\d{1,2})' + ORD + ',?\\s*(20\\d\\d)\\b', 'i'),
      read: (m) => { const a = mon(m[1]); const b = m[3] ? mon(m[3]) : a; return range(iso(+m[5], a, +m[2]), iso(+m[5] + (b < a ? 1 : 0), b, +m[4])); }
    },
    { // 14 August - 16 August 2026
      re: new RegExp('\\b(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?\\s*-\\s*(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?,?\\s*(20\\d\\d)\\b', 'i'),
      read: (m) => { const a = mon(m[2]); const b = mon(m[4]); return range(iso(+m[5], a, +m[1]), iso(+m[5] + (b < a ? 1 : 0), b, +m[3])); }
    },
    { // 14-16 August 2026
      re: new RegExp('\\b(\\d{1,2})' + ORD + '\\s*-\\s*(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?,?\\s*(20\\d\\d)\\b', 'i'),
      read: (m) => range(iso(+m[4], mon(m[3]), +m[1]), iso(+m[4], mon(m[3]), +m[2]))
    },
    { // August 14, 2026
      re: new RegExp('\\b(' + M + ')\\.?\\s+(\\d{1,2})' + ORD + ',?\\s+(20\\d\\d)\\b', 'i'),
      read: (m) => range(iso(+m[3], mon(m[1]), +m[2]))
    },
    { // August 14-16   (year taken from the surrounding text)
      re: new RegExp('\\b(' + M + ')\\.?\\s+(\\d{1,2})' + ORD + '\\s*-\\s*(?:(' + M + ')\\.?\\s+)?(\\d{1,2})' + ORD + '\\b', 'i'),
      read: (m, y) => { const a = mon(m[1]); const b = m[3] ? mon(m[3]) : a; const yy = y || defaultYear(a, +m[4]); return range(iso(yy, a, +m[2]), iso(yy + (b < a ? 1 : 0), b, +m[4])); }
    },
    { // 14 August - 16 August   (year from context)
      re: new RegExp('\\b(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?\\s*-\\s*(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?\\b', 'i'),
      read: (m, y) => { const a = mon(m[2]); const b = mon(m[4]); const yy = y || defaultYear(b, +m[3]); return range(iso(yy, a, +m[1]), iso(yy + (b < a ? 1 : 0), b, +m[3])); }
    },
    { // 14-16 August   (year from context)
      re: new RegExp('\\b(\\d{1,2})' + ORD + '\\s*-\\s*(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?\\b', 'i'),
      read: (m, y) => { const a = mon(m[3]); const yy = y || defaultYear(a, +m[2]); return range(iso(yy, a, +m[1]), iso(yy, a, +m[2])); }
    },
    { // August 14   (single day, year from context)
      re: new RegExp('\\b(' + M + ')\\.?\\s+(\\d{1,2})' + ORD + '\\b', 'i'),
      read: (m, y) => { const a = mon(m[1]); return range(iso(y || defaultYear(a, +m[2]), a, +m[2])); }
    },
    { // 14 August   (single day, year from context)
      re: new RegExp('\\b(\\d{1,2})' + ORD + '\\s+(' + M + ')\\.?\\b', 'i'),
      read: (m, y) => { const a = mon(m[2]); return range(iso(y || defaultYear(a, +m[1]), a, +m[1])); }
    }
  ];

  function findDates(line, ctxYear) {
    const out = [];
    let pos = 0;
    while (pos < line.length) {
      let best = null;
      for (const p of PATTERNS) {
        const m = p.re.exec(line.slice(pos));
        if (m && (!best || m.index < best.m.index)) best = { p, m };
      }
      if (!best) break;
      const r = best.p.read(best.m, ctxYear);
      if (r && r.date) out.push({ index: pos + best.m.index, length: best.m[0].length, raw: best.m[0].trim(), date: r.date, endDate: r.endDate });
      pos += best.m.index + best.m[0].length;
    }
    return out;
  }

  function titleWord(w) {
    if (!/^\p{Lu}[\p{Lu}.'()-]*$/u.test(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase().replace(/(['(])(\p{L})/gu, (m, a, c) => a + c.toUpperCase());
  }
  const canonPart = (p) => (!isAllCaps(p) ? p : (COUNTRIES.get(key(p)) || p.split(' ').map(titleWord).join(' ')));

  /* "CÔTE D'IVOIRE, Abidjan" is written by the site as COUNTRY, City — show it as "Abidjan, Côte d'Ivoire". */
  function placeLabel(parts) {
    const ps = parts.slice();
    if (ps.length >= 2 && isAllCaps(ps[0]) && !isAllCaps(ps[1]) && !isCountry(ps[1])) { const t = ps[0]; ps[0] = ps[1]; ps[1] = t; }
    return ps.map(canonPart).join(', ');
  }

  function placeFrom(text) {
    const segs = String(text || '').split(/\s+-\s+|\s*[|:;•·▪]\s*/).map((s) => s.replace(/^[\s,.;:\-]+|[\s,.;:\-]+$/g, '')).filter(Boolean);
    for (let i = segs.length - 1; i >= 0; i--) {
      const t = segs[i];
      if (!t || /\d/.test(t)) continue;
      const parts = t.split(/\s*,\s*/);
      if (parts.length < 2 || parts.length > 3) continue;
      if (!parts.every((p) => PART_RE.test(p))) continue;
      if (parts.some((p) => p.split(' ').some((w) => NOT_PLACE.has(w.toLowerCase().replace(/[.'()-]/g, ''))))) continue;
      if (!parts.some((p) => isCountry(p) || isAllCaps(p) || hasGeoSuffix(p))) continue;
      return { label: placeLabel(parts) };
    }
    return null;
  }

  /* A place on its own line just above a date ("Ibadan" / "Aug 14-16, 2026"). */
  function singlePlace(line) {
    const t = String(line || '').trim();
    if (/\d/.test(t) || !new RegExp('^' + W1 + '(?:\\s+' + W1 + '){0,3}$', 'u').test(t)) return null;
    if (t.split(' ').some((w) => NOT_PLACE.has(w.toLowerCase().replace(/[.'()-]/g, '')))) return null;
    return t;
  }

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  function kindOf(line) {
    if (!/convention|assembl/i.test(line)) return null;
    const m = line.match(/\b(international|regional|special|circuit)\b[^.\n]{0,30}?\b(conventions?|assembl(?:y|ies))\b/i);
    const kind = m ? cap(m[1]) + ' ' + cap(m[2]).replace(/ies$/, 'y') : (/\bassembl(?:y|ies)\b/i.test(line) ? 'Assembly' : 'Convention');
    const y = line.match(/\b(20\d\d)\b/);
    const th = line.match(/"([^"]{3,60})"/);
    return { kind, year: y ? +y[1] : null, theme: th ? '“' + th[1].trim() + '”' : '' };
  }

  const norm = (t) => String(t || '')
    .replace(/[\u00a0\u202f\u2007]/g, ' ')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'")
    .replace(/\t/g, '  ')
    .replace(/\r/g, '')
    /* "Friday, August 14" / "Sunday 16 August" — the weekday is not part of the date. */
    .replace(/\b(?:Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun)[a-z]*\.?,?\s+(?=(?:\d|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))/gi, '');

  /* A country and its city are often copied as two lines ("FRANCE," then "Marseille"). */
  function joinLines(text) {
    const out = [];
    norm(text).split(/\n+/).map((l) => l.trim()).filter(Boolean).forEach((l) => {
      const prev = out[out.length - 1];
      if (prev && /,\s*$/.test(prev) && prev.length < 40 && l.length < 40 && !/\d/.test(l) && !/\d\s*$/.test(prev)) out[out.length - 1] = prev + ' ' + l;
      else out.push(l);
    });
    return out;
  }

  /* Reads pasted text and returns { items, noDate }.
     items:   [{ title, date, endDate, location, kind, theme }] — each has a place and a date
     noDate:  place names that were listed without any date */
  function parseJW(text) {
    const lines = joinLines(text);
    const items = []; const seen = new Set(); const noDate = []; const noDateSeen = new Set();
    let ctxYear = null; let ctxKind = null; let ctxTheme = ''; let themeLine = -99;
    const pending = [];
    const add = (label, d, kind, theme) => {
      const k = kind || 'Convention';
      const title = label + ' — ' + k;
      const id = title.toLowerCase() + '|' + d.date;
      if (seen.has(id)) return;
      seen.add(id);
      items.push({ title, date: d.date, endDate: d.endDate, location: label, kind: k, theme: theme || '' });
    };
    const themeNear = (i) => (i - themeLine <= 6 ? ctxTheme : '');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const yOnly = line.match(/^(20\d\d)$/);
      if (yOnly) { ctxYear = +yOnly[1]; continue; }
      const k = kindOf(line);
      if (k) { ctxKind = k.kind; if (k.year) ctxYear = k.year; if (k.theme) { ctxTheme = k.theme; themeLine = i; } }
      /* a theme on its own line: “Eternal Happiness” */
      const th = line.match(/^"([^"]{3,60})"$/);
      if (th) { ctxTheme = '“' + th[1].trim() + '”'; themeLine = i; }
      const dates = findDates(line, ctxYear);
      if (!dates.length) {
        const pl = placeFrom(line);
        if (pl) pending.push({ label: pl.label, kind: ctxKind, theme: themeNear(i), line: i });
        continue;
      }
      const d0 = dates[0];
      const pl = placeFrom(line.slice(0, d0.index)) || placeFrom(line.slice(d0.index + d0.length));
      if (pl) {
        dates.forEach((d) => add(pl.label, d, ctxKind, themeNear(i)));
        pending.length = 0;
        continue;
      }
      let p = null;
      for (let j = pending.length - 1; j >= 0; j--) {
        if (i - pending[j].line <= 4) { p = pending[j]; pending.splice(j, 1); break; }
      }
      if (!p) { const sp = singlePlace(lines[i - 1]); if (sp) p = { label: sp, kind: ctxKind, theme: themeNear(i) }; }
      if (!p) {
        for (let j = i + 1; j <= Math.min(lines.length - 1, i + 2); j++) {
          const q = placeFrom(lines[j]);
          const sp = q ? null : singlePlace(lines[j]);
          if (q || sp) { p = { label: q ? q.label : sp, kind: ctxKind, theme: themeNear(i) }; break; }
        }
      }
      if (p) dates.forEach((d) => add(p.label, d, p.kind, p.theme));
    }
    pending.forEach((p) => { if (!noDateSeen.has(p.label)) { noDateSeen.add(p.label); noDate.push(p.label); } });
    return { items, noDate };
  }

  function merge(items) {
    const existing = Store.list('events');
    let added = 0; const duplicates = []; const addedItems = [];
    items.forEach((it) => {
      const t = it.title.toLowerCase();
      const loc = (it.location || '').toLowerCase();
      const dup = existing.find((e) => (e.title || '').toLowerCase() === t || (loc && e.date === it.date && (e.location || '').toLowerCase() === loc));
      if (dup) { duplicates.push(it.title); return; }
      const created = Store.insert('events', {
        title: it.title, theme: it.theme || '', date: it.date, endDate: it.endDate || it.date,
        location: it.location || '', sessions: [], checklist: [], keyTakeaways: '', source: 'jw.org'
      });
      if (created) { existing.push(created); added++; addedItems.push(it); }
    });
    return { added, duplicates, addedItems };
  }

  /* Import text the reader pasted. Returns what was added and what was left out. */
  function fromText(text) {
    const parsed = parseJW(text);
    const { added, duplicates, addedItems } = merge(parsed.items);
    const note = added ? 'imported ' + added + ' event' + (added === 1 ? '' : 's') + ' from pasted JW.org text'
      : (parsed.items.length ? 'nothing new — already in your events' : 'no place and date found in that text');
    Store.setSync({ lastSync: Date.now(), count: parsed.items.length, added, note });
    return { found: parsed.items.length, added, duplicates, noDate: parsed.noDate, items: parsed.items, addedItems, note };
  }

  function dateLabel(date, endDate) {
    const d1 = new Date(date + 'T00:00:00');
    if (isNaN(d1.getTime())) return date || '';
    const d2 = endDate && endDate !== date ? new Date(endDate + 'T00:00:00') : null;
    const day = (d) => d.toLocaleDateString(undefined, { day: 'numeric' });
    const mon2 = (d) => d.toLocaleDateString(undefined, { month: 'short' });
    const yr = (d) => d.getFullYear();
    if (!d2 || isNaN(d2.getTime())) return day(d1) + ' ' + mon2(d1) + ' ' + yr(d1);
    if (d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()) return day(d1) + '–' + day(d2) + ' ' + mon2(d1) + ' ' + yr(d1);
    if (d1.getFullYear() === d2.getFullYear()) return day(d1) + ' ' + mon2(d1) + ' – ' + day(d2) + ' ' + mon2(d2) + ' ' + yr(d2);
    return day(d1) + ' ' + mon2(d1) + ' ' + yr(d1) + ' – ' + day(d2) + ' ' + mon2(d2) + ' ' + yr(d2);
  }

  return { fromText, parseJW, dateLabel };
})();
