# Skyfall Archer

Original HTML5/JS archery game (`game/`), built with these agent skills in `.claude/skills/`:

- `web-fetch` – fetch and summarise a web page (stdlib Python).
- `ui-ux-pro-max` – UI/UX design system (MIT, from nextlevelbuilder/ui-ux-pro-max-skill).
- `reverse-engineer-anything` – REA analysis skill (MIT, from morluto/rea).
- `gamedev-router`, `game-feel`, `game-ui-ux`, `audio-design`, `save-systems`, `input-systems`, `performance-optimization`, `web-game-playtest`, `tower-defense` – selected from gamedev-skills/awesome-gamedev-agent-skills (Apache-2.0, license copied to `gamedev-router/LICENSE`).

Run the game: `cd game && npm start` (or `python3 -m http.server 8123`), then open http://localhost:8123. Logic tests: `cd game && npm test` (Node built-in test runner, no dependencies).

Docs: `HOW-IT-WORKS.md` (mechanics of the analysed SWF, own words, static analysis only) and `IOS-PLAN.md` (Capacitor route to iOS).

Game features: drag/touch aiming with gravity arcs, waves of three foe types, gold, a shop between waves (bow power, draw speed, tower lives, ember and frost arrows), synthesized sound, pause, saved best score.

Place files to analyse in `artifacts/` (e.g. a `.swf` you provide). The game itself is an original work; no third-party game code, art, or audio is included.
