"use strict";
(() => {
  const W = 960, H = 540, GROUND = 470, GRAVITY = 900, MAX_POWER = 900;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const $ = (id) => document.getElementById(id);
  const ui = { score: $("score"), wave: $("wave"), lives: $("lives"), menu: $("menu"), start: $("start"), pause: $("pause"), title: $("title"), text: $("menuText") };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const bow = { x: 90, y: GROUND - 60 };
  let s; // game state

  function reset() {
    s = { running: false, paused: false, score: 0, wave: 1, lives: 3, arrows: [], foes: [], parts: [], spawnT: 0, toSpawn: 0, aim: -0.35, charge: 0, drawing: false, keyAim: 0, t: 0, best: +localStorage.getItem("skyfall-best") || 0 };
    startWave();
    render();
  }

  function startWave() {
    s.toSpawn = 4 + s.wave * 2;
    s.spawnT = 1;
    updateHud();
  }

  function updateHud() {
    ui.score.textContent = s.score;
    ui.wave.textContent = s.wave;
    ui.lives.textContent = "♥".repeat(Math.max(0, s.lives));
    ui.lives.setAttribute("aria-label", s.lives + " Leben");
  }

  function spawn() {
    const big = Math.random() < 0.2;
    s.foes.push({
      x: W + 30, y: 90 + Math.random() * 230, r: big ? 26 : 16,
      hp: big ? 2 : 1, vx: -(40 + s.wave * 8 + Math.random() * 30) * (big ? 0.7 : 1),
      ph: Math.random() * 6.28, pts: big ? 30 : 10,
    });
  }

  function shoot() {
    const power = 250 + s.charge * (MAX_POWER - 250);
    s.arrows.push({ x: bow.x, y: bow.y, vx: Math.cos(s.aim) * power, vy: Math.sin(s.aim) * power, hit: false });
    s.charge = 0;
    s.drawing = false;
  }

  function burst(x, y, color) {
    const n = reduceMotion ? 0 : 12;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 60 + Math.random() * 140;
      s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, color });
    }
  }

  function update(dt) {
    s.t += dt;
    if (s.keyAim) s.aim = Math.max(-1.4, Math.min(0.1, s.aim + s.keyAim * dt * 1.2));
    if (s.drawing) s.charge = Math.min(1, s.charge + dt / 1.1);

    if (s.toSpawn > 0 && (s.spawnT -= dt) <= 0) {
      spawn();
      s.toSpawn--;
      s.spawnT = Math.max(0.5, 1.6 - s.wave * 0.08);
    }

    for (const a of s.arrows) {
      a.vy += GRAVITY * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      for (const f of s.foes) {
        if (!a.hit && Math.hypot(a.x - f.x, a.y - f.y) < f.r + 4) {
          a.hit = true;
          if (--f.hp <= 0) {
            f.dead = true;
            s.score += f.pts;
            burst(f.x, f.y, "#22c55e");
          } else {
            burst(f.x, f.y, "#fff");
          }
        }
      }
      if (a.y > GROUND || a.x > W + 40 || a.x < -40) a.hit = true;
    }
    s.arrows = s.arrows.filter((a) => !a.hit);

    for (const f of s.foes) {
      f.x += f.vx * dt;
      f.y += Math.sin(s.t * 2 + f.ph) * 30 * dt;
      if (f.x < bow.x + 20 && !f.dead) {
        f.dead = true;
        s.lives--;
        burst(f.x, f.y, "#dc2626");
      }
    }
    s.foes = s.foes.filter((f) => !f.dead);

    for (const p of s.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    s.parts = s.parts.filter((p) => p.life > 0);

    if (s.toSpawn === 0 && s.foes.length === 0) { s.wave++; startWave(); }
    updateHud();
    if (s.lives <= 0) gameOver();
  }

  function gameOver() {
    s.running = false;
    if (s.score > s.best) { s.best = s.score; localStorage.setItem("skyfall-best", s.best); }
    ui.title.textContent = "Festung gefallen";
    ui.text.textContent = `Punkte: ${s.score} · Welle: ${s.wave} · Bestwert: ${s.best}`;
    ui.start.textContent = "Nochmal";
    ui.menu.hidden = false;
    ui.start.focus();
  }

  function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  function render() {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND);
    g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) px((i * 211) % W, (i * 97) % 260, 2, 2, "rgba(255,255,255,.6)");
    px(0, GROUND, W, H - GROUND, "#192134");
    px(0, GROUND, W, 4, "#22c55e");
    px(30, GROUND - 90, 80, 90, "#334155"); // tower
    for (let i = 0; i < 4; i++) px(30 + i * 22, GROUND - 104, 14, 14, "#334155");
    px(bow.x - 8, bow.y - 28, 16, 16, "#f1c27d"); // archer head

    // bow + aim guide
    ctx.save();
    ctx.translate(bow.x, bow.y);
    ctx.rotate(s.aim);
    px(-4 - s.charge * 14, -3, 40, 6, "#fff");
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(10, 0, 22, -1.2, 1.2); ctx.stroke();
    ctx.restore();
    if (s.running) drawTrajectory();

    for (const f of s.foes) {
      px(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2, f.hp > 1 ? "#2563eb" : "#dc2626");
      px(f.x - f.r / 2, f.y - f.r / 3, 4, 4, "#fff");
      px(f.x + f.r / 4, f.y - f.r / 3, 4, 4, "#fff");
    }
    for (const a of s.arrows) {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx));
      px(-14, -1, 28, 3, "#e2e8f0"); px(14, -3, 5, 7, "#fff");
      ctx.restore();
    }
    for (const p of s.parts) px(p.x, p.y, 4, 4, p.color);

    px(20, H - 22, 200, 10, "#0f172a");
    px(20, H - 22, 200 * s.charge, 10, s.charge > 0.8 ? "#dc2626" : "#22c55e");
  }

  function drawTrajectory() {
    const power = 250 + Math.max(0.3, s.charge) * (MAX_POWER - 250);
    let x = bow.x, y = bow.y, vx = Math.cos(s.aim) * power, vy = Math.sin(s.aim) * power;
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 18; i++) {
      for (let k = 0; k < 3; k++) { vy += GRAVITY * 0.02; x += vx * 0.02; y += vy * 0.02; }
      ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
    }
  }

  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0);
    last = ts;
    if (s.running && !s.paused) update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function aimAt(e) {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
    s.aim = Math.max(-1.4, Math.min(0.1, Math.atan2(y - bow.y, Math.max(20, x - bow.x))));
  }

  cv.addEventListener("pointerdown", (e) => { if (!s.running || s.paused) return; cv.setPointerCapture(e.pointerId); s.drawing = true; aimAt(e); });
  cv.addEventListener("pointermove", (e) => { if (s.running && !s.paused) aimAt(e); });
  cv.addEventListener("pointerup", () => { if (s.running && !s.paused && s.drawing) shoot(); });

  addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { s.keyAim = -1; e.preventDefault(); }
    else if (e.key === "ArrowDown") { s.keyAim = 1; e.preventDefault(); }
    else if (e.key === " " && s.running && !s.paused && e.target === document.body) { s.drawing = true; e.preventDefault(); }
    else if (e.key.toLowerCase() === "p") togglePause();
  });
  addEventListener("keyup", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") s.keyAim = 0;
    else if (e.key === " " && s.drawing && s.running && !s.paused) shoot();
  });

  function togglePause() {
    if (!s.running) return;
    s.paused = !s.paused;
    ui.pause.textContent = s.paused ? "Weiter" : "Pause";
  }
  ui.pause.addEventListener("click", togglePause);
  ui.start.addEventListener("click", () => {
    reset();
    s.running = true;
    ui.menu.hidden = true;
    ui.pause.textContent = "Pause";
  });
  addEventListener("blur", () => { if (s.running && !s.paused) togglePause(); });

  reset();
  requestAnimationFrame(loop);
})();
