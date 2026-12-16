// Session rules: the tide/combo/naming economy plus the gull antagonist.
// - Every find raises the tide and, if chained within 12s, the combo.
// - The last 3 finds of a scene pay triple. A hint reveals one change
//   but kills the combo multiplier. Naming the change type pays full;
//   a wrong name or a skip pays half. A wrong click costs 5 seconds.
// - THE GULL eats the board: on a countdown that starts at 10s and
//   shrinks 0.75s per steal (floor 7s) it STEALS one announced, unfound
//   difference — erased from both pictures forever, combo reset, 10
//   seconds off the tide clock. Beat it to the marked change for a +200
//   GULL DENIED bonus, or keep your combo chain elsewhere and lose it.
//   The countdown never pauses, not even while you name a change.
import { buildScene, stealDiff, DIFFS_PER_SCENE, SCENES } from './scenes.js';

export const SCENE_SECONDS = 240;
export const GULL_PERIOD_MS = 10000;
export const GULL_MIN_PERIOD_MS = 7000;
export const GULL_SHRINK_MS = 750;
export const GULL_WARN_MS = 4000;
export const GULL_DENIED_BONUS = 200;
export const GULL_STEAL_SECONDS = 10;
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
    this.gullSteals = 0; // differences the gull erased for good
    this.gullDenied = 0; // times the player beat the gull to its target
    this.gullTarget = null;
    this.gullMovesAt = this.startedAt + GULL_PERIOD_MS;
    this._gullLastTick = this.startedAt;
    this.pickGullTarget(this.startedAt);
  }

  // The countdown shrinks with every steal: the longer the gull feeds,
  // the faster it comes back. 10s, 9.25s, 8.5s ... floor 7s.
  gullPeriodMs() {
    return Math.max(GULL_MIN_PERIOD_MS, GULL_PERIOD_MS - this.gullSteals * GULL_SHRINK_MS);
  }
  // Announce the next gull target: an unfound difference, named in the
  // HUD and ringed on both pictures from the first second.
  pickGullTarget(now = performance.now()) {
    const unfound = this.board.diffs.filter((d) => !d.found && !d.stolen);
    if (!unfound.length) {
      this.gullTarget = null;
      return null;
    }
    const pick = (this.board.sceneIndex * 5 + this.gullSteals * 7 + this.gullDenied * 3) % unfound.length;
    this.gullTarget = unfound[pick];
    this.gullMovesAt = now + this.gullPeriodMs();
    return this.gullTarget;
  }
  gullSecondsLeft(now = performance.now()) {
    if (!this.gullTarget || this.finished) return 0;
    return Math.max(0, Math.ceil((this.gullMovesAt - now) / 1000));
  }
  get gullWarning() {
    return Boolean(this.gullTarget) && !this.gullTarget.found &&
      this.gullMovesAt - performance.now() <= GULL_WARN_MS;
  }

  // Advance the gull clock. It NEVER pauses — not while the naming
  // verdict is open, not ever. On expiry the target difference is
  // erased from both pictures (stealDiff), the combo resets, 10s come
  // off the tide clock, the next countdown is shorter, and a new target
  // is announced. Returns the steal event for the UI to animate.
  tickGull(now = performance.now()) {
    this._gullLastTick = now;
    if (this.finished || !this.gullTarget) return null;
    if (this.gullTarget.found || this.gullTarget.stolen) {
      this.pickGullTarget(now);
      return null;
    }
    if (now < this.gullMovesAt) return null;
    const target = this.gullTarget;
    const steal = stealDiff(this.board, target);
    this.gullSteals++;
    this.combo = 0;
    this.endsAt -= GULL_STEAL_SECONDS * 1000;
    this.pickGullTarget(now);
    if (this.leftCount === 0 && !this.pendingName) this.finish(false);
    return { diff: target, from: steal.from, secondsLost: GULL_STEAL_SECONDS };
  }

  get foundCount() {
    return this.board.diffs.filter((d) => d.found).length;
  }
  get stolenCount() {
    return this.board.diffs.filter((d) => d.stolen).length;
  }
  get leftCount() {
    return DIFFS_PER_SCENE - this.foundCount - this.stolenCount;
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
      if (diff.found || diff.stolen) continue;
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
    const gullDenied = this.gullTarget === best;
    if (gullDenied) {
      this.gullDenied++;
      this.score += GULL_DENIED_BONUS;
      this.pickGullTarget(now);
    }
    const chained = now - this.lastFindAt <= COMBO_WINDOW_MS && this.foundCount > 1;
    this.combo = chained ? this.combo + 1 : 0;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.lastFindAt = now;
    const triple = this.leftCount < 3; // this find is one of the last three
    const base = 100 * this.multiplier * (triple ? 3 : 1);
    this.pendingName = best;
    this.pendingBase = base;
    return { kind: 'found', diff: best, base, combo: this.combo, triple, gullDenied };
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
    const target = this.board.diffs.find((d) => !d.found && !d.stolen);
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
    if (this.wrongClicks <= 1 && this.gullSteals === 0 &&
        this.namedRight >= Math.ceil(this.namedTotal * 0.8)) return 3;
    if (this.wrongClicks <= 4 && this.gullSteals <= 2) return 2;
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
  return { sceneIndex: h % SCENES.length, variant: 1000 + (h % 900), key };
}
