// Wiring: screens, input, render loop, album postcards, screenshot states.
// The rules live in state.js, the scenes in scenes.js, the art in
// props.js/backdrop.js, the feel in motion.js/audio.js.
import { SCENES, PANEL_W, PANEL_H, describeDiff } from './scenes.js';
import { drawProp } from './props.js';
import { drawBackdrop, drawTide } from './backdrop.js';
import { Effects, drawFoundRing, drawGull, drawGullTarget } from './motion.js';
import { Session, loadAlbum, saveAlbumResult, dailyPick } from './state.js';
import * as sound from './audio.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('boardLeft');
const rightCanvas = $('boardRight');
const effects = new Effects();
let session = null;
let screen = 'modes';
let campaignIndex = 0;
let endlessVariant = 5000;
let lastTickSecond = -1;

function showScreen(name) {
  screen = name;
  $('screenModes').classList.toggle('active', name === 'modes');
  $('screenAlbum').classList.toggle('active', name === 'album');
  $('screenResults').classList.toggle('active', name === 'results');
  $('screenPlay').style.display = name === 'play' ? 'block' : 'none';
  if (name === 'modes') refreshModeLabels();
  if (name === 'album') renderAlbum();
}

function refreshModeLabels() {
  const album = loadAlbum();
  const cleared = Object.values(album).filter((a) => a.stars > 0).length;
  $('albumLabel').textContent = `${cleared} / 24`;
  const daily = dailyPick();
  $('dailyLabel').textContent = SCENES[daily.sceneIndex].name;
}

function startScene(mode, sceneIndex, variant = 0) {
  session = new Session(mode, sceneIndex, variant);
  lastTickSecond = -1;
  $('modeLabel').textContent =
    mode === 'campaign' ? `CAMPAIGN · SCENE ${sceneIndex + 1} / 24`
    : mode === 'daily' ? 'DAILY TIDE · ONE SCENE TODAY'
    : `ENDLESS · VARIANT ${variant}`;
  $('sceneTitle').textContent = session.board.scene.name;
  setPrompt('Find <b>12 differences</b> — and beat the gull to its marked change.');
  $('message').textContent = '';
  $('nameRow').style.display = 'none';
  $('hintBtn').style.display = '';
  updateHud();
  showScreen('play');
}

function setPrompt(html) {
  $('prompt').innerHTML = html;
}

function updateHud() {
  if (!session) return;
  $('foundVal').textContent = `${session.foundCount} / 12`;
  $('leftVal').textContent = String(session.leftCount);
  $('comboVal').textContent = `x${session.multiplier}`;
  $('scoreVal').textContent = session.score.toLocaleString('en-US');
  const secs = session.secondsLeft();
  $('timeVal').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  $('timeStat').classList.toggle('urgent', secs <= 30 && !session.finished);
  const gull = session.gullTarget;
  $('gullVal').textContent = gull && !session.finished
    ? `${gull.kind.toUpperCase()} · ${session.gullSecondsLeft()}s` : '—';
  $('gullStat').classList.toggle('gullHot', session.gullWarning && !session.finished);
  $('hintBtn').textContent = `Hint · kills combo (${session.hintsLeft})`;
  $('hintBtn').disabled = session.hintsLeft <= 0;
}

function pulseCombo() {
  const pill = $('comboPill');
  pill.classList.remove('pulse');
  void pill.offsetWidth;
  pill.classList.add('pulse');
  setTimeout(() => pill.classList.remove('pulse'), 220);
}

function handleClick(side, event) {
  if (!session || screen !== 'play') return;
  sound.startSea();
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  applyClick(side, x, y);
}

// Shared by mouse input and the automated playtest API.
function applyClick(side, x, y) {
  const result = session.click(x, y);
  if (result.kind === 'wrong') {
    effects.wrongShake(side);
    effects.floatText(x, y, side, '-5s', '#dc2626');
    sound.wrongThud();
    $('message').textContent = 'Not a difference — 5 seconds gone, combo reset.';
  } else if (result.kind === 'found') {
    const d = result.diff;
    effects.popRing(d.x, d.y, 'left');
    effects.popRing(d.x2 ?? d.x, d.y2 ?? d.y, 'right');
    sound.findChime(result.combo, result.triple);
    pulseCombo();
    $('message').textContent = result.gullDenied
      ? 'GULL DENIED +150 — you beat the gull to its marked change!'
      : result.triple
        ? 'Last-three zone: this find pays TRIPLE if you name it right.'
        : '';
    setPrompt(`Found it — <b>name the change</b> for ${result.base} pts (wrong name pays half):`);
    $('nameRow').style.display = 'flex';
    $('hintBtn').style.display = 'none';
  }
  updateHud();
  return result;
}

function applyNaming(type) {
  const verdict = session.nameChange(type);
  if (!verdict) return null;
  const d = verdict.diff;
  effects.floatText(d.x, d.y, 'left', `+${verdict.points}`, verdict.correct ? '#0b6e4f' : '#b45309');
  effects.floatText(d.x2 ?? d.x, d.y2 ?? d.y, 'right', `+${verdict.points}`, verdict.correct ? '#0b6e4f' : '#b45309');
  sound.nameFanfare(verdict.correct);
  $('message').textContent = verdict.correct
    ? `Right — it was ${d.type}. Full points banked.`
    : `It was ${d.type}. Half points, combo reset.`;
  $('nameRow').style.display = 'none';
  $('hintBtn').style.display = '';
  if (session.finished) {
    showResults();
  } else if (session.isTripleZone) {
    setPrompt(`<b>${session.leftCount} hiding — last finds pay TRIPLE.</b> The tide is high; keep the combo alive.`);
  } else {
    setPrompt(`<b>${session.leftCount} still hiding.</b> Chain finds within 12s to grow the combo.`);
  }
  updateHud();
  return verdict;
}

function applyHint() {
  const target = session.useHint();
  if (!target) return null;
  effects.showHint(target.x, target.y, 'left');
  effects.showHint(target.x2 ?? target.x, target.y2 ?? target.y, 'right');
  sound.hintBell();
  $('message').textContent = 'Hint used: multiplier killed, -150 pts. The ring shows one change.';
  updateHud();
  return target;
}

function showResults() {
  effects.floaters = [];
  effects.splashes = [];
  effects.rings = [];
  const board = session.board;
  const stars = session.stars();
  if (session.mode === 'campaign') {
    saveAlbumResult(board.sceneIndex, stars, session.score);
    campaignIndex = Math.min(23, board.sceneIndex + 1);
  }
  $('resultTitle').textContent = session.timedOut
    ? `The tide took ${board.scene.name} — ${session.foundCount} / 12 found`
    : `${board.scene.name} clear! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;
  $('resultScore').textContent =
    `Score ${session.score.toLocaleString('en-US')} · best combo x${Math.min(5, 1 + session.bestCombo)}` +
    ` · named ${session.namedRight} / ${session.namedTotal} right` +
    (session.timeBonus ? ` · time bonus +${session.timeBonus}` : '') +
    (session.cleanBonus ? ` · flawless +${session.cleanBonus}` : '') +
    ` · gull moved ${session.gullMoves}, denied ${session.gullDenied}`;
  $('resultChanges').innerHTML = board.diffs
    .map((d) => `<li>${describeDiff(d)}${d.found ? '' : ' — <b>missed</b>'}</li>`)
    .join('');
  $('nextBtn').textContent =
    session.mode === 'endless' ? 'Next endless scene'
    : session.mode === 'daily' ? 'Play campaign'
    : board.sceneIndex >= 23 ? 'Back to album' : 'Next scene';
  sound.sceneClear();
  showScreen('results');
  drawBoard($('resultLeft'), 'left', performance.now(), true);
  drawBoard($('resultRight'), 'right', performance.now(), true);
}

function drawBoard(canvas, side, now, revealAll = false) {
  const ctx = canvas.getContext('2d');
  const board = session.board;
  ctx.save();
  ctx.translate(effects.shakeOffset(side, now), 0);
  drawBackdrop(ctx, board.scene, now);
  const props = side === 'left' ? board.left : board.right;
  const sorted = props.slice().sort((a, b) => a.y - b.y);
  for (const prop of sorted) drawProp(ctx, prop, now / 900);
  drawTide(ctx, board.scene, session.foundCount, now);
  for (const diff of board.diffs) {
    if (!diff.found && !revealAll) continue;
    const x = side === 'right' && diff.x2 !== undefined ? diff.x2 : diff.x;
    const y = side === 'right' && diff.y2 !== undefined ? diff.y2 : diff.y;
    drawFoundRing(ctx, x, y, now, revealAll ? now - 1000 : session.foundAt.get(diff.id) ?? now - 1000);
  }
  // The gull antagonist, staged on both pictures: in the warning window
  // the threatened change is ringed and labelled and the gull hovers
  // over it, squash-anticipating the swoop that will move it.
  const target = session.gullTarget;
  if (target && !target.found && !session.finished && session.gullWarning) {
    const tx = side === 'right' && target.x2 !== undefined ? target.x2 : target.x;
    const ty = side === 'right' && target.y2 !== undefined ? target.y2 : target.y;
    drawGullTarget(ctx, tx, ty, now,
      `GULL TAKES THE ${target.kind.toUpperCase()} · ${session.gullSecondsLeft()}s`);
    const hoverX = tx + Math.sin(now / 480) * 34;
    const hoverY = Math.max(46, ty - 96) + Math.sin(now / 260) * 6;
    drawGull(ctx, hoverX, hoverY, now, 1.25, Math.cos(now / 480) >= 0 ? 1 : -1,
      session.gullSecondsLeft() <= 1);
  }
  effects.draw(ctx, side, now);
  ctx.restore();
}

function frame(now) {
  if (screen === 'play' && session) {
    const gullMove = session.tickGull(now);
    if (gullMove) {
      effects.gullFlight(gullMove.from, gullMove.to, 'left');
      const d = gullMove.diff;
      effects.gullFlight(
        { x: gullMove.from.x + ((d.x2 ?? d.x) - d.x), y: gullMove.from.y + ((d.y2 ?? d.y) - d.y) },
        { x: d.x2 ?? d.x, y: d.y2 ?? d.y }, 'right');
      sound.gullSquawk();
      $('message').textContent =
        `The gull moved the ${d.kind}! Hunt it again — next target: the ${session.gullTarget?.kind ?? '—'}.`;
      updateHud();
    }
    if (session.checkTimeout(now)) showResults();
    drawBoard(leftCanvas, 'left', now);
    drawBoard(rightCanvas, 'right', now);
    const secs = session.secondsLeft(now);
    if (secs !== lastTickSecond || session.gullSecondsLeft(now) !== frame._gullSec) {
      frame._gullSec = session.gullSecondsLeft(now);
      lastTickSecond = secs;
      if (secs <= 10 && secs > 0 && !session.finished) sound.tickUrgent();
      updateHud();
    }
  }
  requestAnimationFrame(frame);
}

// Album: one postcard per scene, painted from the real scene generator.
function renderAlbum() {
  const album = loadAlbum();
  const grid = $('albumGrid');
  grid.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const card = document.createElement('button');
    card.className = 'albumCard';
    card.type = 'button';
    const cv = document.createElement('canvas');
    cv.width = PANEL_W;
    cv.height = 170; // postcard crop of the scene's busiest band
    const ctx = cv.getContext('2d');
    ctx.translate(0, -118);
    drawBackdrop(ctx, scene, 4000);
    const probe = new Session('campaign', i, 0);
    for (const prop of probe.board.left.slice().sort((a, b) => a.y - b.y)) {
      drawProp(ctx, prop, 0);
    }
    drawTide(ctx, scene, 5, 4000);
    const entry = album[i] || { stars: 0, score: 0 };
    const meta = document.createElement('div');
    meta.className = 'albumMeta';
    meta.innerHTML =
      `<span class="nm">${i + 1}. ${scene.name}</span>` +
      `<span class="stars">${'★'.repeat(entry.stars)}<span class="off">${'★'.repeat(3 - entry.stars)}</span></span>`;
    card.append(cv, meta);
    card.addEventListener('click', () => startScene('campaign', i, 0));
    grid.append(card);
  });
}

// ---- input wiring -------------------------------------------------------
leftCanvas.addEventListener('click', (e) => handleClick('left', e));
rightCanvas.addEventListener('click', (e) => handleClick('right', e));
document.querySelectorAll('.nameBtn[data-type]').forEach((btn) => {
  btn.addEventListener('click', () => applyNaming(btn.dataset.type));
});
$('skipName').addEventListener('click', () => applyNaming('__skip__'));
$('hintBtn').addEventListener('click', applyHint);
$('menuBtn').addEventListener('click', () => showScreen('modes'));
$('albumBack').addEventListener('click', () => showScreen('modes'));
$('resultsMenu').addEventListener('click', () => showScreen('modes'));
$('modeCampaign').addEventListener('click', () => startScene('campaign', campaignIndex, 0));
$('modeDaily').addEventListener('click', () => {
  const daily = dailyPick();
  startScene('daily', daily.sceneIndex, daily.variant);
});
$('modeEndless').addEventListener('click', () => startScene('endless', endlessVariant % 24, endlessVariant++));
$('modeAlbum').addEventListener('click', () => showScreen('album'));
$('nextBtn').addEventListener('click', () => {
  if (!session) return showScreen('modes');
  if (session.mode === 'endless') startScene('endless', endlessVariant % 24, endlessVariant++);
  else if (session.mode === 'daily') startScene('campaign', campaignIndex, 0);
  else if (session.board.sceneIndex >= 23) showScreen('album');
  else startScene('campaign', session.board.sceneIndex + 1, 0);
});
$('soundBtn').addEventListener('click', () => {
  sound.setMuted(!sound.isMuted());
  $('soundBtn').textContent = sound.isMuted() ? 'Sound: off' : 'Sound: on';
});
window.addEventListener('keydown', (e) => {
  const types = ['missing', 'extra', 'moved', 'recoloured', 'resized'];
  if (session && session.pendingName && e.key >= '1' && e.key <= '5') {
    applyNaming(types[Number(e.key) - 1]);
  } else if (e.key.toLowerCase() === 'h' && screen === 'play') applyHint();
  else if (e.key === 'Escape') showScreen('modes');
});

// ---- screenshot states + playtest API -----------------------------------
// ?shot=peak|album|results|modes stages a real game state for the dossier
// screenshots; window.__game lets the headless playtest clear every scene.
function stageShot(kind) {
  if (kind === 'modes') {
    // Pre-fill a believable album so the mode cards show real progress.
    for (let i = 0; i < 14; i++) saveAlbumResult(i, 2 + (i % 2), 2400 + i * 137);
    showScreen('modes');
    return;
  }
  if (kind === 'album') {
    for (let i = 0; i < 17; i++) saveAlbumResult(i, 1 + (i % 3), 2100 + i * 211);
    showScreen('album');
    return;
  }
  if (kind === 'results') {
    startScene('campaign', 0, 0);
    for (const diff of session.board.diffs.slice()) {
      applyClick('left', diff.x, diff.y);
      applyNaming(diff.type);
    }
    return;
  }
  // peak: mid-scene, 5 found and ringed, naming choice open on the
  // sixth, combo alive — and the gull 4s from moving its marked change.
  // Both decisions (name it right / beat the gull) in one frame.
  startScene('campaign', 0, 0);
  const diffs = session.board.diffs;
  for (let i = 0; i < 5; i++) {
    session.lastFindAt = performance.now() - 2000;
    applyClick('left', diffs[i].x, diffs[i].y);
    applyNaming(diffs[i].type);
  }
  session.lastFindAt = performance.now() - 1500;
  applyClick('right', diffs[5].x2 ?? diffs[5].x, diffs[5].y2 ?? diffs[5].y);
  // Stage the gull on a still-hiding change, inside its warning window.
  session.gullTarget = diffs.find((d) => !d.found);
  session.gullMovesAt = performance.now() + 4000;
  session.endsAt = performance.now() + 118000;
  $('message').textContent = 'Name it right for full points — the gull is about to move its marked change!';
  updateHud();
}

window.__game = {
  startScene,
  applyClick,
  applyNaming,
  applyHint,
  showScreen,
  get session() { return session; },
  get screen() { return screen; },
};

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showScreen('modes');
requestAnimationFrame(frame);
