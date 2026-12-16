// Prop painters: one small vector drawing per market/seaside object.
// Every prop is drawn from shapes at a size unit of ~34px, scaled by p.s,
// with a soft ground shadow so objects sit in the scene instead of floating.
import { makeRng } from './rng.js';

const INK = 'rgba(23,52,66,0.85)';

function shadow(ctx, w) {
  ctx.fillStyle = 'rgba(90,60,20,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 16, w, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}
function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.stroke();
}
function ball(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
function pole(ctx, x, yTop, yBot) {
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, yTop);
  ctx.lineTo(x, yBot);
  ctx.stroke();
}

const PAINTERS = {
  stall(ctx, p) {
    shadow(ctx, 30);
    box(ctx, -26, -2, 52, 20, '#a9713f');
    pole(ctx, -24, -30, 16); pole(ctx, 24, -30, 16);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : p.color;
      ctx.beginPath();
      ctx.moveTo(-32 + i * 13, -30);
      ctx.lineTo(-19 + i * 13, -30);
      ctx.lineTo(-14 + i * 13, -16);
      ctx.lineTo(-27 + i * 13, -16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ball(ctx, -14, -6, 6, p.color); ball(ctx, 0, -8, 6, '#ffb703'); ball(ctx, 14, -6, 6, '#2ec4b6');
  },
  crate(ctx, p) {
    shadow(ctx, 22);
    box(ctx, -20, -14, 40, 30, '#c98d5a');
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -14); ctx.lineTo(20, 16);
    ctx.moveTo(20, -14); ctx.lineTo(-20, 16);
    ctx.stroke();
    ball(ctx, -8, -18, 7, p.color); ball(ctx, 8, -18, 7, p.color);
  },
  umbrella(ctx, p) {
    shadow(ctx, 26);
    pole(ctx, 0, -18, 18);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : p.color;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.arc(0, -16, 30, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
  },
  jar(ctx, p) {
    shadow(ctx, 14);
    box(ctx, -12, -18, 24, 34, p.color);
    box(ctx, -14, -24, 28, 8, '#ffffff');
    ball(ctx, 0, 0, 6, 'rgba(255,255,255,0.85)');
  },
  flag(ctx, p) {
    shadow(ctx, 10);
    pole(ctx, -8, -36, 18);
    tri(ctx, -8, -36, 24, -27, -8, -17, p.color);
    ball(ctx, -8, -38, 4, '#ffb703');
  },
  barrel(ctx, p) {
    shadow(ctx, 18);
    box(ctx, -16, -20, 32, 38, p.color);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-16, -8, 32, 5);
    ctx.fillRect(-16, 6, 32, 5);
  },
  fish(ctx, p) {
    shadow(ctx, 22);
    ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    tri(ctx, -20, 0, -34, -12, -34, 12, p.color);
    ball(ctx, 13, -3, 3.5, '#ffffff');
    ball(ctx, 14, -3, 1.8, INK);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, 0, 9, -1, 1); ctx.stroke();
  },
  lantern(ctx, p) {
    shadow(ctx, 12);
    pole(ctx, 0, -34, 18);
    ball(ctx, 0, -26, 12, p.color);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -26, 6, 12, 0, 0, Math.PI * 2); ctx.stroke();
    box(ctx, -6, -40, 12, 5, '#7a4a21');
  },
  shell(ctx, p) {
    shadow(ctx, 18);
    ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 8, 20, Math.PI, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(Math.sin(a) * 19, 8 - Math.cos(a) * 19);
      ctx.stroke();
    }
  },
  starfish(ctx, p) {
    shadow(ctx, 18);
    ctx.fillStyle = p.color; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 21;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ball(ctx, 0, 0, 3, '#ffffff');
  },
  crab(ctx, p) {
    shadow(ctx, 24);
    ball(ctx, 0, 2, 15, p.color);
    ball(ctx, -20, -8, 8, p.color); ball(ctx, 20, -8, 8, p.color);
    ball(ctx, -6, -12, 4, '#ffffff'); ball(ctx, 6, -12, 4, '#ffffff');
    ball(ctx, -6, -12, 2, INK); ball(ctx, 6, -12, 2, INK);
    ctx.strokeStyle = p.color; ctx.lineWidth = 4;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 12, 8 + i * 3);
      ctx.lineTo(s * 26, 14 + i * 4);
      ctx.stroke();
    }
  },
  bucket(ctx, p) {
    shadow(ctx, 18);
    tri(ctx, -16, -14, 16, -14, 12, 16, p.color);
    tri(ctx, -16, -14, -12, 16, 12, 16, p.color);
    box(ctx, -17, -19, 34, 7, '#ffffff');
    pole(ctx, 8, -34, -14);
    tri(ctx, 8, -34, 26, -28, 8, -21, '#ffb703');
  },
  rock(ctx, p) {
    shadow(ctx, 24);
    ctx.fillStyle = '#9db4b8'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, 14); ctx.lineTo(-14, -10); ctx.lineTo(4, -18);
    ctx.lineTo(22, -4); ctx.lineTo(24, 14); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ball(ctx, -4, -16, 6, p.color);
  },
  lighthouse(ctx, p) {
    shadow(ctx, 20);
    tri(ctx, -14, 18, -9, -34, 9, -34, '#ffffff');
    tri(ctx, 14, 18, 9, -34, -9, -34, '#ffffff');
    ctx.fillStyle = p.color;
    ctx.fillRect(-11, -18, 22, 10);
    ctx.fillRect(-13, 2, 26, 10);
    box(ctx, -10, -46, 20, 13, '#ffd166');
    tri(ctx, -13, -46, 13, -46, 0, -58, p.color);
  },
  gull(ctx, p) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-13, 0, 13, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(13, 0, 13, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
    ball(ctx, 0, 2, 5, p.color);
  },
  boat(ctx, p) {
    shadow(ctx, 30);
    tri(ctx, -30, 2, 30, 2, 18, 18, p.color);
    tri(ctx, -30, 2, -18, 18, 18, 18, p.color);
    pole(ctx, 0, -38, 4);
    tri(ctx, 2, -38, 2, -4, 24, -4, '#ffffff');
    tri(ctx, -2, -32, -2, -4, -18, -4, p.color);
  },
  sail(ctx, p) {
    shadow(ctx, 20);
    pole(ctx, -6, -42, 18);
    tri(ctx, -4, -42, -4, 10, 30, 10, p.color);
    tri(ctx, -8, -36, -8, 10, -28, 10, '#ffffff');
    ball(ctx, -6, -45, 4, '#ffb703');
  },
  table(ctx, p) {
    shadow(ctx, 26);
    box(ctx, -28, -12, 56, 9, '#ffffff');
    pole(ctx, -20, -4, 18); pole(ctx, 20, -4, 18);
    ball(ctx, -12, -18, 7, p.color); ball(ctx, 10, -18, 7, '#ffb703');
  },
  cup(ctx, p) {
    shadow(ctx, 14);
    box(ctx, -13, -12, 26, 26, p.color);
    ctx.strokeStyle = p.color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(16, 0, 8, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,120,120,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, -18); ctx.quadraticCurveTo(-9, -26, -5, -33);
    ctx.moveTo(5, -18); ctx.quadraticCurveTo(1, -26, 5, -33);
    ctx.stroke();
  },
  cake(ctx, p) {
    shadow(ctx, 20);
    box(ctx, -20, -4, 40, 18, '#fff1d6');
    box(ctx, -20, -14, 40, 11, p.color);
    ball(ctx, -12, -19, 5, '#e63946'); ball(ctx, 0, -21, 5, '#e63946'); ball(ctx, 12, -19, 5, '#e63946');
  },
  sign(ctx, p) {
    shadow(ctx, 12);
    pole(ctx, 0, -6, 18);
    box(ctx, -26, -34, 52, 28, p.color);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-18, -26, 36, 5);
    ctx.fillRect(-18, -17, 24, 5);
  },
  balloon(ctx, p) {
    ctx.strokeStyle = 'rgba(23,52,66,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(8, 6, 0, 20);
    ctx.stroke();
    ball(ctx, 0, -24, 17, p.color);
    ball(ctx, -6, -30, 5, 'rgba(255,255,255,0.75)');
  },
  cart(ctx, p) {
    shadow(ctx, 30);
    box(ctx, -28, -8, 56, 24, '#ffffff');
    box(ctx, -28, -8, 56, 9, p.color);
    ball(ctx, -17, 19, 8, '#37474f'); ball(ctx, 17, 19, 8, '#37474f');
    pole(ctx, -24, -34, -8); pole(ctx, 24, -34, -8);
    tri(ctx, -34, -34, 34, -34, 0, -52, p.color);
    ball(ctx, -10, -16, 6, '#ff6b9d'); ball(ctx, 4, -16, 6, '#2ec4b6'); ball(ctx, 16, -16, 6, '#ffb703');
  },
  cone(ctx, p) {
    shadow(ctx, 12);
    tri(ctx, -11, -8, 11, -8, 0, 22, '#e0a458');
    ball(ctx, 0, -16, 13, p.color);
    ball(ctx, -4, -20, 4, 'rgba(255,255,255,0.8)');
  },
  kite(ctx, p) {
    ctx.strokeStyle = 'rgba(23,52,66,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.quadraticCurveTo(14, 30, 4, 44);
    ctx.stroke();
    tri(ctx, 0, -34, 22, -6, 0, 16, p.color);
    tri(ctx, 0, -34, -22, -6, 0, 16, '#ffffff');
    ball(ctx, 0, -8, 4, '#ffb703');
  },
  flower(ctx, p) {
    shadow(ctx, 14);
    pole(ctx, 0, -8, 18);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ball(ctx, Math.cos(a) * 11, -20 + Math.sin(a) * 11, 8, p.color);
    }
    ball(ctx, 0, -20, 7, '#ffd166');
  },
  book(ctx, p) {
    shadow(ctx, 18);
    box(ctx, -16, -26, 32, 44, p.color);
    box(ctx, -10, -20, 22, 32, '#ffffff');
    ctx.fillStyle = p.color;
    ctx.fillRect(-6, -14, 14, 4);
    ctx.fillRect(-6, -6, 14, 4);
  },
  train(ctx, p) {
    shadow(ctx, 34);
    box(ctx, -34, -18, 52, 30, p.color);
    box(ctx, 14, -30, 20, 42, p.color);
    box(ctx, -28, -12, 12, 12, '#dff6ff');
    box(ctx, -10, -12, 12, 12, '#dff6ff');
    box(ctx, 18, -24, 12, 12, '#dff6ff');
    ball(ctx, -22, 16, 8, '#37474f'); ball(ctx, 2, 16, 8, '#37474f'); ball(ctx, 24, 16, 8, '#37474f');
    ball(ctx, -26, -30, 7, 'rgba(255,255,255,0.9)');
    ball(ctx, -36, -40, 9, 'rgba(255,255,255,0.75)');
  },
};

export function drawProp(ctx, prop, bobPhase = 0) {
  const painter = PAINTERS[prop.kind] || PAINTERS.crate;
  ctx.save();
  ctx.translate(prop.x, prop.y + Math.sin(bobPhase + prop.seed) * 1.2);
  ctx.scale(prop.flip * prop.s, prop.s);
  painter(ctx, prop);
  ctx.restore();
}

// Decorative scatter (pebbles, sparkles) identical on both panels: seeded
// by scene only, never a difference, so it adds richness without noise.
export function drawScatter(ctx, sceneId, w, h) {
  const rng = makeRng([...sceneId].reduce((a, c) => a + c.charCodeAt(0) * 31, 7));
  for (let i = 0; i < 46; i++) {
    const x = rng.range(14, w - 14);
    const y = rng.range(70, h - 46);
    ctx.fillStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.5)' : 'rgba(120,90,40,0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, rng.range(2.5, 6), rng.range(1.5, 3), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
