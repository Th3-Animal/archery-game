# Skyfall Archer

Original HTML5/JS archery game (`game/`), built with these agent skills in `.claude/skills/`:

- `web-fetch` – fetch and summarise a web page (stdlib Python).
- `ui-ux-pro-max` – UI/UX design system (MIT, from nextlevelbuilder/ui-ux-pro-max-skill).
- `reverse-engineer-anything` – REA analysis skill (MIT, from morluto/rea).

Run the game: `cd game && python3 -m http.server 8000`, then open http://localhost:8000.

Place files to analyse in `artifacts/` (e.g. a `.swf` you provide). The game itself is an original work; no third-party game code, art, or audio is included.
