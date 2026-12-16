// Hand-written motion: easing curves, found-ring pops, splash particles,
// floating score text and the gull antagonist. No library, no CDN — the
// game runs offline. Timing follows motion-design basics: anticipation
// squash before the gull swoops, overshoot ease-out on pops, ease-in-out
// on the gull's carrying flight, holds on score text, snap on wrong
// clicks, and a staging reticle that telegraphs the threatened change.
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
    this.gullFlights = []; // {from,to,side,born} carrying flights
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

  // The gull carries a difference across the board: arcing flight with
  // a splash where it drops the change, so watchers can track the move.
  gullFlight(from, to, side) {
    this.gullFlights.push({ from, to, side, born: performance.now() });
  }

  showHint(x, y, side) {
    this.hintPulse = { x, y, side, until: performance.now() + 1500 };
  }

  draw(ctx, side, now) {
    // Persistent found rings are drawn by the caller; these are the pops.
    this.rings = this.rings.filter((r) => now - r.born < 620);
    for (const r of this.rings) {
      if (r.side !== side) continue;
      const t = Math.max(0, (now - r.born) / 620);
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
      const dt = Math.max(0, (now - s.born) / 1000);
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
      const t = Math.max(0, (now - f.born) / 1250);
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
    this.gullFlights = this.gullFlights.filter((f) => now - f.born < 900);
    for (const f of this.gullFlights) {
      if (f.side !== side) continue;
      const t = easeInOut(Math.max(0, Math.min(1, (now - f.born) / 750)));
      const x = f.from.x + (f.to.x - f.from.x) * t;
      const arc = Math.sin(t * Math.PI) * 74;
      const y = f.from.y + (f.to.y - f.from.y) * t - arc;
      ctx.strokeStyle = 'rgba(220,38,38,0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(f.from.x, f.from.y);
      ctx.quadraticCurveTo((f.from.x + f.to.x) / 2, Math.min(f.from.y, f.to.y) - 120, f.to.x, f.to.y);
      ctx.stroke();
      ctx.setLineDash([]);
      drawGull(ctx, x, y, now, 1.15, f.to.x >= f.from.x ? 1 : -1, t > 0.85);
      if (t >= 1 && !f.splashed) {
        f.splashed = true;
        this.popRing(f.to.x, f.to.y, side, '#dc2626');
      }
    }
  }
}

// The gull: white body, grey wings flapping, orange beak, red scarf so
// it reads as one character at thumbnail size. `squash` is the landing
// anticipation squash-and-stretch.
export function drawGull(ctx, x, y, now, scale = 1, dir = 1, squash = false) {
  const flap = Math.sin(now / 90) * 0.65;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale * (squash ? 0.82 : 1));
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(23,52,66,0.85)';
  // Far wing, body, tail, near wing (staging: silhouette first).
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.ellipse(-4, -8 - flap * 7, 21, 6.5, -0.5 - flap * 0.35, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 12.5, -0.12, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, -2); ctx.lineTo(-34, -8); ctx.lineTo(-31, 3); ctx.lineTo(-19, 4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.ellipse(-2, -5 - flap * 9, 23, 7, -0.35 - flap * 0.4, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  // Head, beak, eye, scarf.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(20, -9, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fb8500';
  ctx.beginPath();
  ctx.moveTo(28, -11); ctx.lineTo(43, -7); ctx.lineTo(28, -4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#123544';
  ctx.beginPath(); ctx.arc(23, -11, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(13, -3, 6, 9, 0.5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Staging for the threatened change: a rotating red reticle plus a
// labelled tag, so the screenshot reads "this one is stolen in N
// seconds". The reticle is up for the whole countdown, not a warning
// window, and the tag sits clear of the ring so both stay legible.
export function drawGullTarget(ctx, x, y, now, label) {
  const pulse = 1 + Math.sin(now / 140) * 0.07;
  ctx.save();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 5;
  ctx.setLineDash([13, 8]);
  ctx.lineDashOffset = -now / 28;
  ctx.beginPath();
  ctx.arc(x, y, 40 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#dc2626';
  for (const a of [0.78, 2.35, 3.93, 5.5]) {
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 40 * pulse, y + Math.sin(a) * 40 * pulse, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '900 19px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 22;
  const tx = Math.max(6, Math.min(560 - w - 6, x - w / 2));
  const ty = y < 175 ? y + 54 : y - 96; // label clears the gull's hover band
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(tx, ty, w, 32, 9);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(label, tx + w / 2, ty + 23);
  ctx.restore();
}

// A settled ring for an already-found difference, with a tick badge.
export function drawFoundRing(ctx, x, y, now, bornAt) {
  const age = Math.max(0, Math.min(1, (now - bornAt) / 480));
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

// A stolen difference leaves a red X in a dashed ring on both pictures:
// the denied state stays on the board, so the loss is never invisible.
export function drawStolenMark(ctx, x, y, now) {
  ctx.save();
  ctx.strokeStyle = 'rgba(220,38,38,0.85)';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
  ctx.stroke();
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('STOLEN', x, y + 48);
  ctx.restore();
}
