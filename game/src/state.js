// Session rules: the tide/combo/naming economy in one place.
// - Every find raises the tide and, if chained within 12s, the combo.
// - The last 3 finds of a scene pay triple. A hint reveals one change
//   but kills the combo multiplier. Naming the change type pays full;
//   a wrong name or a skip pays half. A wrong click costs 5 seconds.
import { buildScene, DIFFS_PER_SCENE } from './scenes.js';

export const SCENE_SECONDS = 210;
export const COMBO_WINDOW_MS = 12000;
export const WRONG_CLICK_SECONDS = 5;
export const HINTS_PER_SCENE = 3;
export const CLICK_RADIUS = 40;

export class Session {
  constructor(mode, sceneIndex, variant = 0) {
    this.mode = mode; // 'campaign' | 'daily' | 'endless'
    this.board = buildScene(sceneIndex, variant);
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = 0;
    this.hintsLeft = HINTS_PER_SCENE;
    this.wrongClicks = 0;
    this.namedRight = 0;
    this.namedTotal = 0;
    this.pendingName = null; // diff awaiting its naming verdict
    this.pendingBase = 0;
    this.startedAt = performance.now();
    this.endsAt = this.startedAt + SCENE_SECONDS * 1000;
    this.finished = false;
    this.timedOut = false;
    this.foundAt = new Map(); // diff id -> timestamp, for ring pops
  }

  get foundCount() {
    return this.board.diffs.filter((d) => d.found).length;
  }
  get leftCount() {
    return DIFFS_PER_SCENE - this.foundCount;
  }
  get multiplier() {
    return Math.min(5, 1 + this.combo);
  }
  get isTripleZone() {
    return this.leftCount <= 3;
  }
  secondsLeft(now = performance.now()) {
    return Math.max(0, Math.ceil((this.endsAt - now) / 1000));
  }

  // A click on either panel. Returns a result object the UI narrates.
  click(x, y, now = performance.now()) {
    if (this.finished || this.pendingName) return { kind: 'locked' };
    let best = null;
    let bestDist = Infinity;
    for (const diff of this.board.diffs) {
      if (diff.found) continue;
      const spots = [{ x: diff.x, y: diff.y }];
      if (diff.x2 !== undefined) spots.push({ x: diff.x2, y: diff.y2 });
      for (const spot of spots) {
        const d = Math.hypot(spot.x - x, spot.y - y);
        if (d < bestDist) {
          bestDist = d;
          best = diff;
        }
      }
    }
    if (!best || bestDist > CLICK_RADIUS) {
      this.wrongClicks++;
      this.combo = 0;
      this.endsAt -= WRONG_CLICK_SECONDS * 1000;
      return { kind: 'wrong', secondsLost: WRONG_CLICK_SECONDS };
    }
    best.found = true;
    this.foundAt.set(best.id, now);
    const chained = now - this.lastFindAt <= COMBO_WINDOW_MS && this.foundCount > 1;
    this.combo = chained ? this.combo + 1 : 0;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.lastFindAt = now;
    const triple = this.leftCount < 3; // this find is one of the last three
    const base = 100 * this.multiplier * (triple ? 3 : 1);
    this.pendingName = best;
    this.pendingBase = base;
    return { kind: 'found', diff: best, base, combo: this.combo, triple };
  }

  // Naming verdict: full points for the right type, half otherwise.
  nameChange(type) {
    if (!this.pendingName) return null;
    const diff = this.pendingName;
    const correct = type === diff.type;
    const points = correct ? this.pendingBase : Math.round(this.pendingBase / 2);
    this.score += points;
    this.namedTotal++;
    if (correct) this.namedRight++;
    else this.combo = 0;
    this.pendingName = null;
    this.pendingBase = 0;
    if (this.leftCount === 0) this.finish(false);
    return { diff, correct, points };
  }

  skipNaming() {
    return this.nameChange('__skip__');
  }

  // Hint: pulse one unfound change, kill the multiplier, cost points.
  useHint() {
    if (this.finished || this.hintsLeft <= 0 || this.pendingName) return null;
    const target = this.board.diffs.find((d) => !d.found);
    if (!target) return null;
    this.hintsLeft--;
    this.combo = 0;
    this.score = Math.max(0, this.score - 150);
    return target;
  }

  checkTimeout(now = performance.now()) {
    if (!this.finished && now >= this.endsAt) {
      if (this.pendingName) this.skipNaming();
      this.finish(true);
      return true;
    }
    return false;
  }

  finish(timedOut) {
    this.finished = true;
    this.timedOut = timedOut;
    if (!timedOut) {
      const timeBonus = this.secondsLeft() * 4;
      const cleanBonus = this.wrongClicks === 0 ? 400 : 0;
      this.score += timeBonus + cleanBonus;
      this.timeBonus = timeBonus;
      this.cleanBonus = cleanBonus;
    }
  }

  stars() {
    if (this.timedOut) return this.foundCount >= 7 ? 1 : 0;
    if (this.wrongClicks <= 1 && this.namedRight >= 8) return 3;
    if (this.wrongClicks <= 4) return 2;
    return 1;
  }
}

// Album persistence: best stars + score per campaign scene.
const ALBUM_KEY = 'high-tide-market-album-v1';
export function loadAlbum() {
  try {
    return JSON.parse(localStorage.getItem(ALBUM_KEY)) || {};
  } catch {
    return {};
  }
}
export function saveAlbumResult(sceneIndex, stars, score) {
  const album = loadAlbum();
  const prev = album[sceneIndex] || { stars: 0, score: 0 };
  album[sceneIndex] = {
    stars: Math.max(prev.stars, stars),
    score: Math.max(prev.score, score),
  };
  try {
    localStorage.setItem(ALBUM_KEY, JSON.stringify(album));
  } catch {
    // Storage may be unavailable; the game still plays.
  }
  return album;
}

export function dailyPick(date = new Date()) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let h = 0;
  for (const ch of key) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return { sceneIndex: h % 16, variant: 1000 + (h % 900), key };
}
