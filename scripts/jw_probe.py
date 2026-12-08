#!/usr/bin/env python3
"""Temporary diagnostic, round 2: find the public data endpoints of the events site and
show the raw markup around the Bible verse text on WOL.  Deleted once the parser exists."""
import os
import re
import sys
import time
import urllib.error
import urllib.request

OUT = "/tmp/jwprobe2"
UA = "GnosisSync/0.1 (+https://github.com/Babsinogen-alt/Gnosis; personal study app; low-volume)"


def fetch(url, accept="*/*"):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": accept, "Accept-Language": "en"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return resp.status, resp.geturl(), resp.headers.get("Content-Type", ""), resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.geturl(), e.headers.get("Content-Type", ""), e.read().decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        return 0, url, "", str(e)


def write(name, text):
    with open(os.path.join(OUT, name + ".txt"), "w", encoding="utf-8") as f:
        f.write(text)
    print(name, len(text), flush=True)


def strings_of(js, patterns, limit=50000):
    out = []
    seen = set()
    for m in re.finditer(r"""["'`]([^"'`\\\n]{4,240})["'`]""", js):
        s = m.group(1)
        if s in seen:
            continue
        if any(re.search(p, s, re.I) for p in patterns):
            seen.add(s)
            out.append(s)
    return out[:limit]


def main():
    os.makedirs(OUT, exist_ok=True)

    # --- A. events site: where does the browser get the convention list from? ---
    for name, url in [
        ("a-main", "https://events.jw.org/main-V4SWB4JI.js"),
        ("a-chunk-L37IFK2X", "https://events.jw.org/chunk-L37IFK2X.js"),
        ("a-chunk-5YT2YRMY", "https://events.jw.org/chunk-5YT2YRMY.js"),
        ("a-chunk-QFAMMMSK", "https://events.jw.org/chunk-QFAMMMSK.js"),
        ("a-chunk-KMGPVU4O", "https://events.jw.org/chunk-KMGPVU4O.js"),
        ("a-chunk-R2WMRDAU", "https://events.jw.org/chunk-R2WMRDAU.js"),
        ("a-chunk-EXXYYQ3I", "https://events.jw.org/chunk-EXXYYQ3I.js"),
        ("a-chunk-W7SGVL2K", "https://events.jw.org/chunk-W7SGVL2K.js"),
    ]:
        st, final, ct, body = fetch(url)
        hits = strings_of(body, [r"/api", r"https?://", r"graphql", r"\.json", r"convention", r"event(s)?/", r"jw-api", r"hub\.jw", r"locale", r"accept-language", r"x-", r"token", r"client", r"version"])
        write(name, "URL %s\nSTATUS %s\nTYPE %s\nBYTES %d\n\n" % (final, st, ct, len(body)) + "\n".join(hits))
        time.sleep(1.0)

    # --- B. WOL: raw markup around the verse text ---
    st, final, ct, html = fetch("https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/43/3")
    rep = ["URL %s STATUS %s BYTES %d" % (final, st, len(html))]
    for needle in ["For God loved", "There was a man", 'id="v43-3-16"', 'data-key="43-3-16"', "verseNum", 'class="pGroup"', 'class="document"', "nwtsty"]:
        idxs = [m.start() for m in re.finditer(re.escape(needle), html)]
        rep.append("NEEDLE %r -> %s" % (needle, idxs[:6]))
    pos = html.find("There was a man")
    if pos < 0:
        pos = html.find("For God loved")
    if pos >= 0:
        rep.append("\n--- RAW around first verse text ---\n" + html[max(0, pos - 3500): pos + 9000])
    pos2 = html.find("For God loved")
    if pos2 >= 0:
        rep.append("\n--- RAW around John 3:16 ---\n" + html[max(0, pos2 - 1500): pos2 + 6000])
    classes = sorted(set(re.findall(r'class="([^"]{1,120})"', html)))
    rep.append("\n--- ALL CLASS VALUES ---\n" + "\n".join(classes))
    write("b-wol-john3", "\n".join(rep))

    # --- C. legal notices endpoint used by jw.org ---
    st, final, ct, js = fetch("https://www.jw.org/assets/ct/4db3d172c6/legal-notices-client.umd.js")
    hits = strings_of(js, [r"https?://", r"/api", r"legal", r"terms", r"privacy", r"cookie", r"\.json", r"lang", r"docid", r"notice"])
    write("c-legal-client", "URL %s\nSTATUS %s\nBYTES %d\n\n" % (final, st, len(js)) + "\n".join(hits))

    return 0


if __name__ == "__main__":
    sys.exit(main())
