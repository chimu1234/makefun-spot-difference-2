// Session rules: the tide/combo/naming economy plus the gull antagonist.
// - Every find raises the tide and, if chained within 12s, the combo.
// - The last 3 finds of a scene pay triple. A hint reveals one change
//   but kills the combo multiplier. Naming the change type pays full;
//   a wrong name or a skip pays half. A wrong click costs 5 seconds.
// - THE GULL changes the board: every 16s it snatches one announced,
//   unfound difference and moves it to a new spot on both pictures.
//   Beat it to the marked change for a +150 GULL DENIED bonus, or keep
//   your combo chain elsewhere and hunt the moved change again.
import { buildScene, relocateDiff, DIFFS_PER_SCENE, SCENES } from './scenes.js';

export const SCENE_SECONDS = 240;
export const GULL_PERIOD_MS = 16000;
export const GULL_WARN_MS = 5000;
export const GULL_DENIED_BONUS = 150;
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
    this.gullMoves = 0; // times the gull relocated a difference
    this.gullDenied = 0; // times the player beat the gull to its target
    this.gullTarget = null;
    this.gullMovesAt = this.startedAt + GULL_PERIOD_MS;
    this._gullLastTick = this.startedAt;
    this.pickGullTarget(this.startedAt);
  }

  // Announce the next gull target: an unfound difference, named in the
  // HUD from the start and ringed on both pictures in the last 5s.
  pickGullTarget(now = performance.now()) {
    const unfound = this.board.diffs.filter((d) => !d.found);
    if (!unfound.length) {
      this.gullTarget = null;
      return null;
    }
    const pick = (this.board.sceneIndex * 5 + this.gullMoves * 7 + this.gullDenied * 3) % unfound.length;
    this.gullTarget = unfound[pick];
    this.gullMovesAt = now + GULL_PERIOD_MS;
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

  // Advance the gull clock. Pauses while the naming verdict is open, so
  // the player is never punished for answering. On expiry the target
  // difference really moves on both pictures (relocateDiff) and a new
  // target is announced; returns the move event for the UI to animate.
  tickGull(now = performance.now()) {
    const dt = Math.max(0, now - this._gullLastTick);
    this._gullLastTick = now;
    if (this.finished || !this.gullTarget) return null;
    if (this.pendingName) {
      this.gullMovesAt += dt;
      return null;
    }
    if (this.gullTarget.found) {
      this.pickGullTarget(now);
      return null;
    }
    if (now < this.gullMovesAt) return null;
    const target = this.gullTarget;
    const move = relocateDiff(this.board, target, this.gullMoves + 1);
    this.gullMoves++;
    this.pickGullTarget(now);
    return { diff: target, from: move.from, to: move.to };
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
    if (this.wrongClicks <= 1 && this.namedRight >= 10) return 3;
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
  return { sceneIndex: h % SCENES.length, variant: 1000 + (h % 900), key };
}
