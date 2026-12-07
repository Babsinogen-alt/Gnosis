/* Gnosis —Bible parser, JW Library / WOL deep-link generator, & auto-scripture detector */
const Scripture = (() => {
  const BOOK_LIST = [
    ['Genesis', 1, ['gen', 'ge']], ['Exodus', 2, ['ex', 'exo']], ['Leviticus', 3, ['lev', 'lv']], ['Numbers', 4, ['num', 'nu']], ['Deuteronomy', 5, ['deut', 'dt']],
    ['Joshua', 6, ['josh', 'jos']], ['Judges', 7, ['judg', 'jg']], ['Ruth', 8, ['ru', 'rth']], ['1 Samuel', 9, ['1sam', '1sa']], ['2 Samuel', 10, ['2sam', '2sa']],
    ['1 Kings', 11, ['1kgs', '1ki']], ['2 Kings', 12, ['2kgs', '2ki']], ['1 Chronicles', 13, ['1chr', '1ch']], ['2 Chronicles', 14, ['2chr', '2ch']],
    ['Ezra', 15, ['ezr']], ['Nehemiah', 16, ['neh', 'ne']], ['Esther', 17, ['est', 'es']], ['Job', 18, ['jb']], ['Psalm', 19, ['ps', 'psa', 'psalms']],
    ['Proverbs', 20, ['prov', 'pr', 'pro']], ['Ecclesiastes', 21, ['eccl', 'ec']], ['Song of Solomon', 22, ['song', 'cant', 'ca']], ['Isaiah', 23, ['isa', 'is']], ['Jeremiah', 24, ['jer', 'je']],
    ['Lamentations', 25, ['lam', 'la']], ['Ezekiel', 26, ['ezek', 'eze']], ['Daniel', 27, ['dan', 'da']], ['Hosea', 28, ['hos', 'ho']], ['Joel', 29, ['joel', 'jl']],
    ['Amos', 30, ['amo', 'am']], ['Obadiah', 31, ['obad', 'ob']], ['Jonah', 32, ['jon', 'jnh']], ['Micah', 33, ['mic', 'mi']], ['Nahum', 34, ['nah', 'na']],
    ['Habakkuk', 35, ['hab']], ['Zephaniah', 36, ['zeph', 'zep']], ['Haggai', 37, ['hag']], ['Zechariah', 38, ['zech', 'zec']], ['Malachi', 39, ['mal']],
    ['Matthew', 40, ['matt', 'mt']], ['Mark', 41, ['mk', 'mr']], ['Luke', 42, ['luk', 'lk', 'lu']], ['John', 43, ['joh', 'jn']], ['Acts', 44, ['ac', 'act']],
    ['Romans', 45, ['rom', 'ro']], ['1 Corinthians', 46, ['1cor', '1co']], ['2 Corinthians', 47, ['2cor', '2co']], ['Galatians', 48, ['gal', 'ga']], ['Ephesians', 49, ['eph']],
    ['Philippians', 50, ['phil', 'php']], ['Colossians', 51, ['col']], ['1 Thessalonians', 52, ['1thess', '1th']], ['2 Thessalonians', 53, ['2thess', '2th']], ['1 Timothy', 54, ['1tim', '1ti']],
    ['2 Timothy', 55, ['2tim', '2ti']], ['Titus', 56, ['tit']], ['Philemon', 57, ['phlm', 'phm']], ['Hebrews', 58, ['heb']], ['James', 59, ['jas', 'jam']],
    ['1 Peter', 60, ['1pet', '1pe']], ['2 Peter', 61, ['2pet', '2pe']], ['1 John', 62, ['1john', '1jn', '1jo']], ['2 John', 63, ['2john', '2jn']], ['3 John', 64, ['3john', '3jn']], ['Jude', 65, ['jude']], ['Revelation', 66, ['rev', 're']]
  ];

  const pad3 = (n) => String(n).padStart(3, '0');
  const pad2 = (n) => String(n).padStart(2, '0');

  function normRef(input) {
    const m = String(input || '').trim().match(/^([1-3]?\s*[A-Za-z. ]+?)\s+(\d{1,3})\s*(?::\s*(\d{1,3})(?:\s*[-–,]\s*(\d{1,3}))?)?$/);
    if (!m) return null;
    const key = m[1].toLowerCase().replace(/[\s.]+/g, '');
    const book = BOOK_LIST.find((b) => b[0].toLowerCase().replace(/\s+/g, '') === key || b[2].includes(key));
    if (!book) return null;
    const ch = parseInt(m[2], 10);
    const v1 = m[3] ? parseInt(m[3], 10) : null;
    const v2 = m[4] ? parseInt(m[4], 10) : null;
    const vPart = v1 ? ':' + v1 + (v2 ? '-' + v2 : '') : '';
    return {
      book: book[0],
      num: book[1],
      chapter: ch,
      verse: v1,
      verseEnd: v2,
      label: book[0] + ' ' + ch + vPart
    };
  }

  /* Opens directly in JW Library app if installed, otherwise JW.org NWT Study Edition */
  function jwFinderUrl(r) {
    if (!r) return 'https://www.jw.org/en/library/bible/study-bible/books/';
    const startCode = pad2(r.num) + pad3(r.chapter) + pad3(r.verse || 1);
    const code = r.verseEnd ? startCode + '-' + pad2(r.num) + pad3(r.chapter) + pad3(r.verseEnd) : startCode;
    return 'https://www.jw.org/finder?srcid=jwlshare&wtlocale=E&prefer=lang&bible=' + code + '&pub=nwtsty';
  }

  /* Opens Watchtower Online Library (NWT Study Edition) */
  function wolUrl(r) {
    if (!r) return 'https://wol.jw.org/en/wol/binav/r1/lp-e/nwtsty';
    const base = 'https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/' + r.num + '/' + r.chapter;
    return r.verse ? base + '#v=' + r.num + ':' + r.chapter + ':' + r.verse : base;
  }

  /* Build regex matching any Bible reference inside freeform notes */
  const bookNamesPattern = BOOK_LIST
    .flatMap((b) => [b[0], ...b[2].map((a) => a.replace(/^([1-3])/, '$1\\s*'))])
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/\s+/g, '\\s+'))
    .join('|');

  const DETECT_RE = new RegExp('\\b((?:' + bookNamesPattern + ')\\.?\\s+\\d{1,3}(?::\\d{1,3}(?:\\s*[-–,]\\s*\\d{1,3})?)?)\\b', 'gi');

  function extractRefs(text) {
    if (!text) return [];
    const seen = new Set();
    const out = [];
    let m;
    DETECT_RE.lastIndex = 0;
    while ((m = DETECT_RE.exec(text)) !== null) {
      const parsed = normRef(m[1]);
      if (parsed && !seen.has(parsed.label)) {
        seen.add(parsed.label);
        out.push(parsed);
      }
    }
    return out;
  }

  /* Safely escapes text and turns scripture mentions into interactive JW Library / Gnosis pills */
  function linkify(rawText) {
    const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const safe = escHtml(rawText);
    return safe.replace(DETECT_RE, (match) => {
      const parsed = normRef(match);
      if (!parsed) return match;
      return `<a class="scripture-pill" href="#/bible/${encodeURIComponent(parsed.label)}" title="Open ${escHtml(parsed.label)} in Gnosis Study Bible">${Icon('book-open')} ${match}</a>`;
    });
  }

  return { BOOK_LIST, normRef, jwFinderUrl, wolUrl, extractRefs, linkify };
})();
