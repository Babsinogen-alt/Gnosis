#!/usr/bin/env python3
"""Temporary diagnostic, round 3: dump the events site's own JS chunks (to find the public
data endpoints it calls) and the jw.org page configuration.  Deleted once the parser exists."""
import os
import re
import sys
import time
import urllib.error
import urllib.request

OUT = "/tmp/jwprobe3"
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


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, url in [
        ("a-main", "https://events.jw.org/main-V4SWB4JI.js"),
        ("a-feature", "https://events.jw.org/chunk-KMGPVU4O.js"),
        ("a-http", "https://events.jw.org/chunk-5YT2YRMY.js"),
        ("a-small1", "https://events.jw.org/chunk-QFAMMMSK.js"),
        ("a-small2", "https://events.jw.org/chunk-R2WMRDAU.js"),
    ]:
        st, final, ct, body = fetch(url, "text/javascript")
        write(name, "URL %s STATUS %s BYTES %d\n" % (final, st, len(body)) + body[:119000])
        time.sleep(1.0)

    st, final, ct, html = fetch("https://www.jw.org/en/jehovahs-witnesses/conventions/", "text/html")
    m = re.search(r'<div id="pageConfig"[^>]*>', html)
    write("b-pageconfig", "URL %s STATUS %s\n" % (final, st) + (m.group(0) if m else "no pageConfig") + "\n\n" + "\n".join(sorted(set(re.findall(r'(?:https?:)?//[a-zA-Z0-9.\-]+\.(?:jw\.org|jw-api\.org|jw-cdn\.org)[^"\'\s<>]{0,120}', html)))[:400]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
