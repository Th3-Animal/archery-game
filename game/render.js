import { W, H, GROUND, GRAVITY, BOW, MIN_POWER, FOES } from "./config.js";
import { maxPower } from "./sim.js";

const px = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

export function render(ctx, s, shake = { x: 0, y: 0 }) {
  ctx.save();
  ctx.translate(shake.x, shake.y);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND);
  g.addColorStop(0, "#0f172a");
  g.addColorStop(1, "#1e3a5f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) px(ctx, (i * 211) % W, (i * 97) % 260, 2, 2, "rgba(255,255,255,.6)");
  px(ctx, 0, GROUND, W, H - GROUND, "#192134");
  px(ctx, 0, GROUND, W, 4, "#22c55e");

  px(ctx, 30, GROUND - 90, 80, 90, "#334155");
  for (let i = 0; i < 4; i++) px(ctx, 30 + i * 22, GROUND - 104, 14, 14, "#334155");
  px(ctx, BOW.x - 8, BOW.y - 28, 16, 16, "#f1c27d");

  ctx.save();
  ctx.translate(BOW.x, BOW.y);
  ctx.rotate(s.aim);
  px(ctx, -4 - s.charge * 14, -3, 40, 6, "#fff");
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(10, 0, 22, -1.2, 1.2);
  ctx.stroke();
  ctx.restore();
  if (s.phase === "play") drawTrajectory(ctx, s);

  for (const f of s.foes) {
    const d = FOES[f.type];
    px(ctx, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2, f.slow > 0 ? "#7dd3fc" : d.color);
    px(ctx, f.x - f.r / 2, f.y - f.r / 3, 4, 4, "#fff");
    px(ctx, f.x + f.r / 4, f.y - f.r / 3, 4, 4, "#fff");
    if (d.hp > 1) px(ctx, f.x - f.r, f.y - f.r - 8, (f.r * 2 * f.hp) / d.hp, 4, "#22c55e");
  }
  for (const a of s.arrows) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(Math.atan2(a.vy, a.vx));
    px(ctx, -14, -1, 28, 3, a.type === "ember" ? "#f59e0b" : a.type === "frost" ? "#7dd3fc" : "#e2e8f0");
    px(ctx, 14, -3, 5, 7, "#fff");
    ctx.restore();
  }
  for (const p of s.parts) px(ctx, p.x, p.y, 4, 4, p.color);

  px(ctx, 20, H - 22, 200, 10, "#0f172a");
  px(ctx, 20, H - 22, 200 * s.charge, 10, s.charge > 0.8 ? "#dc2626" : "#22c55e");
  ctx.restore();
}

function drawTrajectory(ctx, s) {
  const power = MIN_POWER + Math.max(0.3, s.charge) * (maxPower(s) - MIN_POWER);
  let x = BOW.x, y = BOW.y;
  const vx = Math.cos(s.aim) * power;
  let vy = Math.sin(s.aim) * power;
  ctx.fillStyle = "rgba(255,255,255,.5)";
  for (let i = 0; i < 18; i++) {
    for (let k = 0; k < 3; k++) {
      vy += GRAVITY * 0.02;
      x += vx * 0.02;
      y += vy * 0.02;
    }
    ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
  }
}
