// Scene backdrop + the rising tide. The tide is the escalation made
// visible: every find lifts the waterline one notch and the foam climbs,
// but the band stops below the lowest prop row, so late finds stay fair.
import { PANEL_W, PANEL_H } from './scenes.js';
import { drawScatter } from './props.js';

export function tideTop(foundCount) {
  // 0 finds: water hugs the foot. 10 finds: foam near the lowest props.
  return PANEL_H - 16 - foundCount * 4.6;
}

export function drawBackdrop(ctx, scene, timeMs) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.55, scene.sky[1]);
  sky.addColorStop(0.56, scene.ground);
  sky.addColorStop(1, scene.ground);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Sun with a slow breathing halo (anticipation cue, never a difference).
  const pulse = 1 + Math.sin(timeMs / 1400) * 0.05;
  ctx.fillStyle = 'rgba(255,214,90,0.35)';
  ctx.beginPath();
  ctx.arc(492, 52, 40 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd65a';
  ctx.strokeStyle = 'rgba(23,52,66,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(492, 52, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Drifting clouds, identical phase on both panels.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[90, 44, 1], [250, 30, 0.75], [390, 58, 0.9]]) {
    const drift = Math.sin(timeMs / 5200 + cx) * 7;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, 34 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift + 22 * s, cy + 3, 24 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift - 24 * s, cy + 4, 22 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Festival bunting strung across the top, swaying gently. Identical on
  // both panels — decoration, never a difference.
  const flagColors = ['#ff5d47', '#ffb703', '#2ec4b6', '#4361ee', '#ff6b9d'];
  for (let strand = 0; strand < 2; strand++) {
    const y0 = 8 + strand * 26;
    ctx.strokeStyle = 'rgba(23,52,66,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + 34, PANEL_W + 6, y0);
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = t * PANEL_W;
      const y = y0 + Math.sin(t * Math.PI) * 17 + Math.sin(timeMs / 700 + i) * 1.6;
      ctx.fillStyle = flagColors[(i + strand * 2) % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(x - 11, y);
      ctx.lineTo(x + 11, y);
      ctx.lineTo(x, y + 19);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Sea strip behind the ground line with moving sparkle dashes.
  ctx.fillStyle = scene.sea;
  ctx.fillRect(0, 196, PANEL_W, 44);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 71 + timeMs / 28) % (PANEL_W + 50)) - 25;
    const y = 208 + (i % 3) * 11;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22, y);
    ctx.stroke();
  }

  // Boardwalk planks on the ground for texture and scale.
  ctx.strokeStyle = 'rgba(120,90,40,0.16)';
  ctx.lineWidth = 2;
  for (let y = 252; y < PANEL_H - 30; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PANEL_W, y);
    ctx.stroke();
  }
  drawScatter(ctx, scene.id, PANEL_W, PANEL_H);
}

// Water band + foam crest. foundCount drives the height; wavePhase animates.
export function drawTide(ctx, scene, foundCount, timeMs) {
  const top = tideTop(foundCount);
  const grad = ctx.createLinearGradient(0, top, 0, PANEL_H);
  grad.addColorStop(0, 'rgba(38,190,220,0.82)');
  grad.addColorStop(1, 'rgba(10,110,170,0.95)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  for (let x = 0; x <= PANEL_W; x += 14) {
    const y = top + Math.sin(x / 34 + timeMs / 420) * 3.2;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();
  // Foam bubbles along the crest, denser as the tide climbs.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const bubbles = 10 + foundCount * 3;
  for (let i = 0; i < bubbles; i++) {
    const x = ((i * 53 + timeMs / 16) % (PANEL_W + 20)) - 10;
    const y = top + Math.sin(x / 34 + timeMs / 420) * 3.2 - 2;
    ctx.beginPath();
    ctx.arc(x, y, 2.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  void scene;
}
