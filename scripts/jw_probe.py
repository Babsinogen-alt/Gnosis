#!/usr/bin/env python3
"""Temporary diagnostic: download a few public JW.org pages so the sync parser can be
written against the real markup.  Not part of the app; deleted once the parser exists."""
import json
import os
import sys
import time
import urllib.error
import urllib.request

OUT = "/tmp/jwprobe"
UA = "GnosisSync/0.1 (+https://github.com/Babsinogen-alt/Gnosis; personal study app; low-volume)"

TARGETS = [
    ("01-events-robots", "https://events.jw.org/robots.txt"),
    ("02-events-landing", "https://events.jw.org/en"),
    ("03-events-learn-more", "https://events.jw.org/en/learn-more"),
    ("04-events-abidjan", "https://events.jw.org/en/93aab6ad-09c4-409b-b54c-db66aeec14c2"),
    ("05-events-accra", "https://events.jw.org/en/245a98d0-f6f0-4a41-975c-9c3c6a9d689b"),
    ("06-wol-robots", "https://wol.jw.org/robots.txt"),
    ("07-wol-john3", "https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/43/3"),
    ("08-wol-psalm23", "https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/19/23"),
    ("09-jw-conventions", "https://www.jw.org/en/jehovahs-witnesses/conventions/"),
    ("10-jw-terms", "https://www.jw.org/en/legal/terms-of-use/"),
    ("11-hub-meetings", "https://hub.jw.org/meetings/en"),
]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*", "Accept-Language": "en"})
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            body = resp.read()
            return {
                "ok": True,
                "status": resp.status,
                "final_url": resp.geturl(),
                "content_type": resp.headers.get("Content-Type", ""),
                "headers": dict(resp.headers.items()),
                "body": body,
            }
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "final_url": e.geturl(), "content_type": "", "headers": dict(e.headers.items()), "body": e.read()}
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "status": 0, "final_url": url, "content_type": "", "headers": {}, "body": str(e).encode()}


def main():
    os.makedirs(OUT, exist_ok=True)
    summary = []
    for name, url in TARGETS:
        res = fetch(url)
        ext = ".txt" if "robots" in name or "terms" in name else ".html"
        with open(os.path.join(OUT, name + ext), "wb") as f:
            f.write(res["body"])
        with open(os.path.join(OUT, name + ".headers.json"), "w", encoding="utf-8") as f:
            json.dump({"url": url, "status": res["status"], "final_url": res["final_url"], "content_type": res["content_type"], "headers": res["headers"]}, f, indent=1)
        summary.append({"name": name, "url": url, "status": res["status"], "final_url": res["final_url"], "bytes": len(res["body"]), "content_type": res["content_type"]})
        print(summary[-1], flush=True)
        time.sleep(1.5)
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=1)


if __name__ == "__main__":
    sys.exit(main())
