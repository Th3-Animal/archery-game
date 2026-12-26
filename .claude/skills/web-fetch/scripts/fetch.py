#!/usr/bin/env python3
"""Fetch a URL and summarise title, visible text and linked resources."""
import argparse
import json
import sys
import urllib.error
import urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin

UA = "Mozilla/5.0 (compatible; web-fetch-skill/1.0)"


class Page(HTMLParser):
    def __init__(self, base):
        super().__init__()
        self.base = base
        self.title = ""
        self.description = ""
        self.text = []
        self.res = {"script": [], "stylesheet": [], "image": [], "embed": [], "link": []}
        self._tag = None
        self._skip = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self._tag = tag
        if tag in ("script", "style"):
            self._skip += 1
        if tag == "script" and a.get("src"):
            self.res["script"].append(urljoin(self.base, a["src"]))
        elif tag == "link" and "stylesheet" in (a.get("rel") or ""):
            self.res["stylesheet"].append(urljoin(self.base, a.get("href", "")))
        elif tag == "img" and a.get("src"):
            self.res["image"].append(urljoin(self.base, a["src"]))
        elif tag in ("iframe", "embed", "object"):
            src = a.get("src") or a.get("data")
            if src:
                self.res["embed"].append(urljoin(self.base, src))
        elif tag == "a" and a.get("href"):
            self.res["link"].append(urljoin(self.base, a["href"]))
        elif tag == "meta" and a.get("name") == "description":
            self.description = a.get("content", "")

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._skip:
            self._skip -= 1
        self._tag = None

    def handle_data(self, data):
        if self._tag == "title":
            self.title += data
        elif not self._skip and data.strip():
            self.text.append(data.strip())


def main():
    p = argparse.ArgumentParser()
    p.add_argument("url")
    p.add_argument("--save")
    p.add_argument("--json", action="store_true")
    p.add_argument("--max-text", type=int, default=2000)
    args = p.parse_args()

    req = urllib.request.Request(args.url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            body = r.read()
            status, final = r.status, r.geturl()
            charset = r.headers.get_content_charset() or "utf-8"
    except urllib.error.HTTPError as e:
        print(f"HTTP {e.code} {e.reason} for {args.url}", file=sys.stderr)
        sys.exit(1)
    except urllib.error.URLError as e:
        print(f"Request failed: {e.reason}", file=sys.stderr)
        sys.exit(1)

    html = body.decode(charset, errors="replace")
    if args.save:
        with open(args.save, "w", encoding="utf-8") as f:
            f.write(html)

    page = Page(final)
    page.feed(html)
    out = {
        "status": status,
        "url": final,
        "title": page.title.strip(),
        "description": page.description,
        "text": " ".join(page.text)[: args.max_text],
        "resources": {k: sorted(set(v)) for k, v in page.res.items()},
    }
    if args.json:
        print(json.dumps(out, indent=2, ensure_ascii=False))
        return
    print(f"Status: {out['status']}\nURL: {out['url']}\nTitle: {out['title']}")
    print(f"Description: {out['description']}\n\nText:\n{out['text']}\n")
    for k, v in out["resources"].items():
        print(f"[{k}] ({len(v)})")
        for u in v[:30]:
            print("  " + u)


if __name__ == "__main__":
    main()
