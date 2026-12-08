#!/usr/bin/env python3
"""Temporary diagnostic: download a few public JW.org pages and write a compact
"skeleton" of each (tags, key attributes, short text) so the sync parser can be written
against the real markup.  Not part of the app; deleted once the parser exists."""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from html.parser import HTMLParser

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

KEEP_ATTRS = ("class", "id", "href", "src", "type", "name", "content", "property", "rel", "lang", "hreflang", "title", "alt", "datetime", "data-id", "data-url", "data-href", "data-testid", "itemprop", "itemtype", "role")


def attr_str(attrs):
    parts = []
    for k, v in attrs:
        if k in KEEP_ATTRS or k.startswith("data-") or k.startswith("aria-"):
            v = " ".join((v or "").split())
            parts.append(f'{k}="{v[:160]}"')
    return (" " + " ".join(parts)) if parts else ""


class Skeleton(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip_depth = 0
        self.skip_tag = None
        self.buf = []
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        if self.skip_depth:
            if tag == self.skip_tag:
                self.skip_depth += 1
            return
        if tag in ("script", "style", "svg", "noscript", "template"):
            a = dict(attrs)
            if tag == "script":
                if a.get("src"):
                    self.scripts.append(a["src"])
                self.out.append("<script" + attr_str(attrs) + ">")
            self.skip_depth = 1
            self.skip_tag = tag
            self.buf = []
            return
        self.out.append("<" + tag + attr_str(attrs) + ">")

    def handle_endtag(self, tag):
        if self.skip_depth:
            if tag == self.skip_tag:
                self.skip_depth -= 1
                if self.skip_depth == 0 and tag == "script":
                    s = "".join(self.buf).strip()
                    if s and (s.startswith("{") or s.startswith("[") or "window." in s[:200] or "__" in s[:400]):
                        self.out.append("/*INLINE SCRIPT " + str(len(s)) + " chars*/ " + s[:24000])
            return
        self.out.append("</" + tag + ">")

    def handle_data(self, data):
        if self.skip_depth:
            if self.skip_tag == "script":
                self.buf.append(data)
            return
        t = " ".join(data.split())
        if t:
            self.out.append(t[:400])


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*", "Accept-Language": "en"})
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            return {"status": resp.status, "final_url": resp.geturl(), "headers": dict(resp.headers.items()), "body": resp.read()}
    except urllib.error.HTTPError as e:
        return {"status": e.code, "final_url": e.geturl(), "headers": dict(e.headers.items()), "body": e.read()}
    except Exception as e:  # noqa: BLE001
        return {"status": 0, "final_url": url, "headers": {}, "body": str(e).encode()}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, url in TARGETS:
        res = fetch(url)
        ctype = res["headers"].get("Content-Type", "")
        body = res["body"].decode("utf-8", "replace")
        head = ["URL: " + url, "FINAL: " + res["final_url"], "STATUS: " + str(res["status"]), "CONTENT-TYPE: " + ctype]
        for h in ("Content-Security-Policy", "X-Robots-Tag", "Cache-Control", "Access-Control-Allow-Origin", "Server", "Location"):
            if h in res["headers"]:
                head.append(h + ": " + res["headers"][h])
        head.append("BYTES: " + str(len(res["body"])))
        if "html" in ctype.lower():
            sk = Skeleton()
            sk.feed(body)
            head.append("SCRIPT SRC: " + json.dumps(sk.scripts))
            text = "\n".join(head) + "\n\n" + "".join(
                (("\n" + x) if x.startswith("<") else (" " + x)) for x in sk.out
            )
        else:
            text = "\n".join(head) + "\n\n" + body[:60000]
        with open(os.path.join(OUT, name + ".txt"), "w", encoding="utf-8") as f:
            f.write(text)
        print(name, res["status"], res["final_url"], len(text), flush=True)
        time.sleep(1.5)


if __name__ == "__main__":
    sys.exit(main())
