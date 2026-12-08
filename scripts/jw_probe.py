#!/usr/bin/env python3
"""Temporary diagnostic, round 4: read the public JSON the events site and the JW.org Study
Bible page load in the browser.  Deleted once the parser exists."""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

OUT = "/tmp/jwprobe4"
UA = "Mozilla/5.0 (compatible; GnosisSync/0.1; +https://github.com/Babsinogen-alt/Gnosis; personal study app; once a day)"
EVENTS_HEADERS = {
    "X-Requested-With": "cdh-application",
    "Accept-Language": "en",
    "Accept": "application/json",
    "X-Client-Version": "0.1.35",
}


def fetch(url, headers=None):
    h = {"User-Agent": UA, "Accept": "*/*", "Accept-Language": "en"}
    h.update(headers or {})
    req = urllib.request.Request(url, headers=h)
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


def main():
    os.makedirs(OUT, exist_ok=True)

    st, final, ct, body = fetch("https://events.jw.org/api/events", EVENTS_HEADERS)
    rep = ["URL %s STATUS %s TYPE %s BYTES %d" % (final, st, ct, len(body))]
    try:
        data = json.loads(body)
        rep.append("TOP-LEVEL TYPE: %s, COUNT: %s" % (type(data).__name__, len(data) if isinstance(data, (list, dict)) else "n/a"))
        events = data if isinstance(data, list) else data.get("events", [])
        keys = sorted({k for ev in events for k in ev.keys()})
        rep.append("ALL KEYS: " + json.dumps(keys))
        rep.append("FIRST EVENT FULL:\n" + json.dumps(events[0], indent=1, ensure_ascii=False)[:20000])
        if len(events) > 1:
            rep.append("SECOND EVENT FULL:\n" + json.dumps(events[1], indent=1, ensure_ascii=False)[:20000])
        rep.append("COMPACT ALL:\n" + json.dumps(events, ensure_ascii=False)[:40000])
    except Exception as e:  # noqa: BLE001
        rep.append("NOT JSON: %s\n%s" % (e, body[:20000]))
    write("4a-events", "\n".join(rep))
    time.sleep(1.5)

    st, final, ct, body = fetch("https://events.jw.org/api/events/93aab6ad-09c4-409b-b54c-db66aeec14c2", EVENTS_HEADERS)
    write("4b-event", "URL %s STATUS %s TYPE %s BYTES %d\n" % (final, st, ct, len(body)) + body[:50000])
    time.sleep(1.5)

    st, final, ct, body = fetch("https://events.jw.org/api/configuration", EVENTS_HEADERS)
    write("4c-config", "URL %s STATUS %s TYPE %s BYTES %d\n" % (final, st, ct, len(body)) + body[:50000])
    terms_url = None
    try:
        cfg = json.loads(body)
        for k, v in cfg.items():
            if "term" in k.lower() and isinstance(v, str) and v.startswith("http"):
                terms_url = v
    except Exception:  # noqa: BLE001
        pass
    time.sleep(1.5)

    if terms_url:
        st, final, ct, body = fetch(terms_url, {"Accept": "text/html"})
        text = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", body)
        text = re.sub(r"(?s)<[^>]+>", "\n", text)
        text = re.sub(r"\n\s*\n+", "\n", text)
        write("4d-terms", "URL %s STATUS %s TYPE %s BYTES %d\n" % (final, st, ct, len(body)) + text[:100000])
        time.sleep(1.5)

    for name, url in [
        ("4e-bible-html", "https://www.jw.org/en/library/bible/study-bible/books/json/html/43/3"),
        ("4f-bible-data", "https://www.jw.org/en/library/bible/study-bible/books/json/data/43/3"),
        ("4g-bible-html-nwt", "https://www.jw.org/en/library/bible/nwt/books/json/html/43/3"),
    ]:
        st, final, ct, body = fetch(url, {"Accept": "application/json"})
        write(name, "URL %s STATUS %s TYPE %s BYTES %d\n" % (final, st, ct, len(body)) + body[:45000])
        time.sleep(1.5)
    return 0


if __name__ == "__main__":
    sys.exit(main())
