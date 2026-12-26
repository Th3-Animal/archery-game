---
name: web-fetch
description: Fetch a web page and report its title, visible text, and linked resources (scripts, stylesheets, images, embeds). Use when asked to retrieve or inspect a website, e.g. to analyse a page that hosts a browser game.
---

# web-fetch

Retrieves a URL and prints a structured summary. It is read-only: it does not download or decompile game binaries.

```bash
python3 scripts/fetch.py <url> [--save page.html] [--json]
```

- Prints HTTP status, final URL, title, meta description, visible text (truncated), and resource URLs grouped by type.
- `--save` writes the raw HTML to a file; `--json` emits machine-readable output.
- Uses only the Python standard library.

## Rules
- Only report what the response actually contains; never guess at content that was not returned.
- Pages protected by bot checks may return 403 or a challenge page; report that as-is.
- Do not copy third-party game code, art, audio, or text. Use fetched pages for understanding only; build original work.
