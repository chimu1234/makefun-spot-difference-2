// Hand-written motion: easing curves, found-ring pops, splash particles
// and floating score text. No library, no CDN — the game runs offline.
// Timing follows motion-design basics: anticipation squash on the ring,
// overshoot ease-out on pop, holds on score text, snap on wrong clicks.
export const easeOutBack = (t) => {
  const c = 1.9;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class Effects {
  constructor() {
    this.rings = []; // {x,y,side,born,color}
    this.splashes = []; // {x,y,side,born,vx,vy,color}
    this.floaters = []; // {x,y,side,born,text,color}
    this.shakeUntil = 0;
    this.shakeSide = 'left';
    this.hintPulse = null; // {x,y,side,until}
  }

  popRing(x, y, side, color = '#00c853') {
    this.rings.push({ x, y, side, born: performance.now(), color });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const sp = 55 + (i % 4) * 22;
      this.splashes.push({
        x, y, side, born: performance.now(),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
        color: i % 3 ? '#35c4e8' : '#ffd65a',
      });
    }
  }

  floatText(x, y, side, text, color = '#0b6e4f') {
    this.floaters.push({ x, y, side, born: performance.now(), text, color });
  }

  wrongShake(side) {
    this.shakeSide = side;
    this.shakeUntil = performance.now() + 340;
  }

  shakeOffset(side, now) {
    if (side !== this.shakeSide || now > this.shakeUntil) return 0;
    const t = (this.shakeUntil - now) / 340;
    return Math.sin(now / 16) * 7 * t;
  }

  showHint(x, y, side) {
    this.hintPulse = { x, y, side, until: performance.now() + 1500 };
  }

  draw(ctx, side, now) {
    // Persistent found rings are drawn by the caller; these are the pops.
    this.rings = this.rings.filter((r) => now - r.born < 620);
    for (const r of this.rings) {
      if (r.side !== side) continue;
      const t = (now - r.born) / 620;
      const radius = 14 + easeOutBack(Math.min(1, t * 1.5)) * 26;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - t * 0.55;
      ctx.lineWidth = 5 - t * 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    this.splashes = this.splashes.filter((s) => now - s.born < 720);
    for (const s of this.splashes) {
      if (s.side !== side) continue;
      const dt = (now - s.born) / 1000;
      const x = s.x + s.vx * dt;
      const y = s.y + s.vy * dt + 210 * dt * dt;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, 1 - dt * 1.35);
      ctx.beginPath();
      ctx.arc(x, y, 4.2 - dt * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    this.floaters = this.floaters.filter((f) => now - f.born < 1250);
    for (const f of this.floaters) {
      if (f.side !== side) continue;
      const t = (now - f.born) / 1250;
      const rise = easeOutCubic(Math.min(1, t * 1.6)) * 46;
      ctx.font = '900 27px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeText(f.text, f.x, f.y - 30 - rise);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - 30 - rise);
      ctx.globalAlpha = 1;
    }
    if (this.hintPulse && now < this.hintPulse.until && this.hintPulse.side === side) {
      const left = (this.hintPulse.until - now) / 1500;
      const radius = 30 + Math.sin(now / 90) * 8;
      ctx.strokeStyle = '#ff8c00';
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 7]);
      ctx.globalAlpha = Math.min(1, left * 2);
      ctx.beginPath();
      ctx.arc(this.hintPulse.x, this.hintPulse.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
  }
}

// A settled ring for an already-found difference, with a tick badge.
export function drawFoundRing(ctx, x, y, now, bornAt) {
  const age = Math.min(1, (now - bornAt) / 480);
  const r = 30 * easeOutBack(age) + 4;
  ctx.strokeStyle = '#00a152';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(8, r), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(8, r) + 4, 0, Math.PI * 2);
  ctx.stroke();
  // Tick badge at the ring's top-right, squash-scaled in with the pop.
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.fillStyle = '#00c853';
  ctx.beginPath();
  ctx.arc(bx, by, 11 * age + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1, by + 4);
  ctx.lineTo(bx + 6, by - 5);
  ctx.stroke();
}
