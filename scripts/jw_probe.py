#!/usr/bin/env python3
"""Temporary diagnostic, round 5: dump the event-page chunks of the events site to find
where the page content (and dates) come from.  Deleted once the parser exists."""
import os
import re
import sys
import time
import urllib.error
import urllib.request

OUT = "/tmp/jwprobe5"
UA = "GnosisSync/0.1 (+https://github.com/Babsinogen-alt/Gnosis; personal study app; low-volume)"
BASE = "https://events.jw.org/"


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


def main():
    os.makedirs(OUT, exist_ok=True)
    seen = set()
    queue = ["chunk-6NJGMPFR.js", "chunk-DVQWWKDI.js"]
    while queue and len(seen) < 14:
        name = queue.pop(0)
        if name in seen:
            continue
        seen.add(name)
        st, final, ct, body = fetch(BASE + name, "text/javascript")
        write(name.replace(".js", ""), "URL %s STATUS %s BYTES %d\n" % (final, st, len(body)) + body[:119000])
        for dep in sorted(set(re.findall(r'"\./(chunk-[A-Z0-9]+\.js)"', body))):
            if dep not in seen:
                queue.append(dep)
        time.sleep(1.0)
    return 0


if __name__ == "__main__":
    sys.exit(main())
