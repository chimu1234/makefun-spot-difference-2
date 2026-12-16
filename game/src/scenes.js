// The 36 bright seaside scenes and the difference generator.
// Every scene hides exactly 12 real changes: missing, extra, moved,
// recoloured or resized. 36 scenes x 12 = 432 differences in the campaign.
// The gull antagonist (state.js) STEALS one announced, unfound change on
// a shrinking countdown via stealDiff below: the change is erased from
// both pictures for good, so the board itself is eaten under the player.
import { makeRng, hashSeed } from './rng.js';

export const PANEL_W = 560;
export const PANEL_H = 430;
export const DIFFS_PER_SCENE = 12;
export const CHANGE_TYPES = ['missing', 'extra', 'moved', 'recoloured', 'resized'];
export const CHANGE_LABEL = {
  missing: 'Missing',
  extra: 'Extra',
  moved: 'Moved',
  recoloured: 'Recoloured',
  resized: 'Resized',
};

// kind pools name the prop painters in props.js. Palettes stay bright so
// both panels read at thumbnail size; no dark lantern scenes here.
export const SCENES = [
  { id: 'harbour-market', name: 'Harbour Market', sky: ['#8fd8f2', '#e8fbff'], ground: '#f6d492', sea: '#1fa8c9', kinds: ['stall', 'crate', 'umbrella', 'jar', 'flag', 'barrel', 'fish', 'lantern'], accent: '#ff5d47' },
  { id: 'tide-pools', name: 'Tide Pools', sky: ['#a5e6f5', '#f2feff'], ground: '#f2dfae', sea: '#17b6a7', kinds: ['shell', 'starfish', 'crab', 'bucket', 'rock', 'umbrella', 'flag', 'fish'], accent: '#ff7a59' },
  { id: 'lighthouse-steps', name: 'Lighthouse Steps', sky: ['#7cc7ee', '#e6f7ff'], ground: '#d9e6dd', sea: '#1488b8', kinds: ['lighthouse', 'flag', 'crate', 'lantern', 'gull', 'barrel', 'sign', 'rock'], accent: '#e63946' },
  { id: 'ferry-deck', name: 'Ferry Deck', sky: ['#93d9f7', '#eefcff'], ground: '#c98d5a', sea: '#0f7fb5', kinds: ['boat', 'flag', 'crate', 'barrel', 'gull', 'sign', 'lantern', 'jar'], accent: '#ffb703' },
  { id: 'beach-cafe', name: 'Beach Cafe', sky: ['#a8e3f0', '#fff7e0'], ground: '#f7e3ac', sea: '#22b8cf', kinds: ['umbrella', 'table', 'cup', 'cake', 'flag', 'jar', 'sign', 'lantern'], accent: '#ff6b9d' },
  { id: 'fish-stall', name: 'Fish Stall Row', sky: ['#8fd0ea', '#eafcff'], ground: '#e8d9b0', sea: '#1290c0', kinds: ['stall', 'fish', 'crate', 'bucket', 'sign', 'jar', 'flag', 'barrel'], accent: '#ff8c42' },
  { id: 'sail-loft', name: 'Sail Loft Yard', sky: ['#9adcf5', '#f4feff'], ground: '#e5cf9f', sea: '#1a9ec4', kinds: ['sail', 'boat', 'barrel', 'crate', 'flag', 'lantern', 'sign', 'gull'], accent: '#4361ee' },
  { id: 'pier-games', name: 'Pier Games', sky: ['#ffd9a0', '#fff3d6'], ground: '#d9a066', sea: '#17a2b8', kinds: ['stall', 'balloon', 'flag', 'sign', 'jar', 'lantern', 'crate', 'umbrella'], accent: '#ef476f' },
  { id: 'ice-cream-cart', name: 'Ice Cream Cart', sky: ['#b8ecf7', '#fff9ec'], ground: '#f6dfa8', sea: '#2bb3c0', kinds: ['cart', 'cone', 'umbrella', 'flag', 'jar', 'balloon', 'sign', 'cup'], accent: '#ff5d8f' },
  { id: 'kite-beach', name: 'Kite Beach', sky: ['#87d5f2', '#eefdff'], ground: '#f4e2ae', sea: '#119ec2', kinds: ['kite', 'umbrella', 'bucket', 'shell', 'flag', 'balloon', 'crab', 'sign'], accent: '#f72585' },
  { id: 'aquarium-glass', name: 'Aquarium Glass', sky: ['#7fe0e8', '#eafffb'], ground: '#bfe8d8', sea: '#0b8fb8', kinds: ['fish', 'shell', 'starfish', 'rock', 'jar', 'sign', 'lantern', 'crab'], accent: '#ff9f1c' },
  { id: 'bakery-awning', name: 'Bakery Awning', sky: ['#a9def2', '#fff6e3'], ground: '#ecd3a0', sea: '#1fa8c9', kinds: ['stall', 'cake', 'jar', 'sign', 'lantern', 'crate', 'cup', 'flag'], accent: '#e76f51' },
  { id: 'coast-station', name: 'Coast Station', sky: ['#8ecfe8', '#edf9ff'], ground: '#cfd8c3', sea: '#1488b8', kinds: ['train', 'sign', 'crate', 'lantern', 'flag', 'barrel', 'gull', 'jar'], accent: '#d62828' },
  { id: 'garden-terrace', name: 'Garden Terrace', sky: ['#a5e8c8', '#f4fff2'], ground: '#b7dd8a', sea: '#2bb3a3', kinds: ['flower', 'table', 'cup', 'umbrella', 'jar', 'flag', 'sign', 'lantern'], accent: '#ff5d47' },
  { id: 'bookshop-window', name: 'Bookshop Window', sky: ['#9fd4ee', '#f2fbff'], ground: '#e3d2ac', sea: '#1a9ec4', kinds: ['book', 'sign', 'lantern', 'jar', 'crate', 'flag', 'cup', 'table'], accent: '#6a4c93' },
  { id: 'sunset-regatta', name: 'Sunset Regatta', sky: ['#ffb37a', '#fff0d6'], ground: '#f2cf9a', sea: '#0f8fb0', kinds: ['sail', 'boat', 'flag', 'gull', 'lantern', 'balloon', 'sign', 'crate'], accent: '#e63946' },
  { id: 'crab-shack', name: 'Crab Shack Row', sky: ['#8fd8f2', '#fff6e0'], ground: '#f0d9a0', sea: '#159bb5', kinds: ['stall', 'crab', 'bucket', 'sign', 'jar', 'flag', 'crate', 'umbrella'], accent: '#e4572e' },
  { id: 'shell-market', name: 'Shell Market', sky: ['#a8ecf5', '#f2feff'], ground: '#f7e7bb', sea: '#1bb5a3', kinds: ['shell', 'starfish', 'bucket', 'jar', 'flag', 'umbrella', 'rock', 'sign'], accent: '#ff8fab' },
  { id: 'balloon-pier', name: 'Balloon Pier', sky: ['#93d9f7', '#fff3d6'], ground: '#d9a066', sea: '#0f8fb0', kinds: ['balloon', 'flag', 'sign', 'jar', 'cart', 'cone', 'umbrella', 'crate'], accent: '#ef476f' },
  { id: 'festival-row', name: 'Festival Row', sky: ['#ffd9a0', '#fff7e0'], ground: '#ecd3a0', sea: '#17a2b8', kinds: ['flag', 'balloon', 'stall', 'jar', 'sign', 'umbrella', 'cake', 'crate'], accent: '#fb8500' },
  { id: 'boat-repair', name: 'Boat Repair Yard', sky: ['#8ecfe8', '#eefcff'], ground: '#d8c9a3', sea: '#0f7fb5', kinds: ['boat', 'barrel', 'crate', 'sign', 'gull', 'flag', 'sail', 'bucket'], accent: '#4361ee' },
  { id: 'tea-garden', name: 'Tea Garden', sky: ['#a5e8c8', '#fff9ec'], ground: '#b7dd8a', sea: '#2bb3a3', kinds: ['table', 'cup', 'flower', 'umbrella', 'jar', 'cake', 'flag', 'sign'], accent: '#2a9d8f' },
  { id: 'model-boat-pond', name: 'Model Boat Pond', sky: ['#a5e6f5', '#eafffb'], ground: '#cfe8c8', sea: '#119ec2', kinds: ['boat', 'sail', 'flag', 'balloon', 'bucket', 'sign', 'gull', 'umbrella'], accent: '#7209b7' },
  { id: 'ropewalk', name: 'Ropewalk', sky: ['#8fd0ea', '#eafcff'], ground: '#e0cfa5', sea: '#1290c0', kinds: ['barrel', 'crate', 'sail', 'flag', 'sign', 'bucket', 'gull', 'jar'], accent: '#e76f51' },
  { id: 'oyster-bar', name: 'Oyster Bar', sky: ['#a8e3f0', '#fff7e0'], ground: '#f0dcb2', sea: '#17a2b8', kinds: ['stall', 'shell', 'cup', 'table', 'sign', 'jar', 'bucket', 'flag'], accent: '#2a9d8f' },
  { id: 'promenade', name: 'Promenade', sky: ['#93d9f7', '#eefcff'], ground: '#e8d9b0', sea: '#0f7fb5', kinds: ['cart', 'cone', 'balloon', 'flag', 'sign', 'umbrella', 'book', 'cup'], accent: '#ef476f' },
  { id: 'net-loft', name: 'Net Loft', sky: ['#9adcf5', '#f4feff'], ground: '#dcc9a0', sea: '#1a9ec4', kinds: ['boat', 'barrel', 'crate', 'fish', 'bucket', 'sign', 'sail', 'gull'], accent: '#4361ee' },
  { id: 'cliff-path', name: 'Cliff Path', sky: ['#7cc7ee', '#e6f7ff'], ground: '#cfe0c8', sea: '#1488b8', kinds: ['rock', 'flag', 'sign', 'flower', 'gull', 'bucket', 'kite', 'shell'], accent: '#e63946' },
  { id: 'harbour-steps', name: 'Harbour Steps', sky: ['#8fd8f2', '#e8fbff'], ground: '#d9e6dd', sea: '#1fa8c9', kinds: ['boat', 'crate', 'barrel', 'fish', 'sign', 'flag', 'bucket', 'gull'], accent: '#ffb703' },
  { id: 'jam-stall', name: 'Jam Stall', sky: ['#b8ecf7', '#fff9ec'], ground: '#f6dfa8', sea: '#2bb3c0', kinds: ['stall', 'jar', 'cake', 'cup', 'sign', 'flag', 'crate', 'flower'], accent: '#ff5d8f' },
  { id: 'tide-clock', name: 'Tide Clock Square', sky: ['#a5e6f5', '#f2feff'], ground: '#e3d2ac', sea: '#17b6a7', kinds: ['sign', 'flag', 'table', 'cup', 'book', 'jar', 'balloon', 'crate'], accent: '#7209b7' },
  { id: 'crab-pool', name: 'Crab Pool', sky: ['#a5e8c8', '#f4fff2'], ground: '#f2dfae', sea: '#2bb3a3', kinds: ['crab', 'rock', 'shell', 'starfish', 'bucket', 'fish', 'umbrella', 'flag'], accent: '#e4572e' },
  { id: 'sailmakers-row', name: "Sailmaker's Row", sky: ['#ffd9a0', '#fff3d6'], ground: '#ecd3a0', sea: '#17a2b8', kinds: ['sail', 'stall', 'crate', 'barrel', 'flag', 'sign', 'jar', 'book'], accent: '#fb8500' },
  { id: 'evening-market', name: 'Evening Market', sky: ['#ffb37a', '#fff0d6'], ground: '#f0d9a0', sea: '#0f8fb0', kinds: ['stall', 'cake', 'jar', 'balloon', 'flag', 'sign', 'cup', 'cone'], accent: '#d62828' },
  { id: 'gull-roost', name: 'Gull Roost', sky: ['#87d5f2', '#eefdff'], ground: '#d8c9a3', sea: '#119ec2', kinds: ['gull', 'rock', 'boat', 'flag', 'bucket', 'sign', 'crate', 'fish'], accent: '#dc2626' },
  { id: 'grand-regatta', name: 'Grand Regatta Finale', sky: ['#ffb37a', '#fff0d6'], ground: '#f2cf9a', sea: '#0b8fb8', kinds: ['sail', 'boat', 'flag', 'balloon', 'gull', 'sign', 'crate', 'umbrella'], accent: '#d62828' },
];

const PROP_COLORS = ['#ff5d47', '#ffb703', '#2ec4b6', '#4361ee', '#ff6b9d', '#80b918', '#fb8500', '#7209b7', '#00b4d8', '#ef476f'];
const BIG_KINDS = new Set(['stall', 'lighthouse', 'boat', 'sail', 'train', 'cart']);

// Lay out a dense, readable field of props on a jittered grid. Rows sit
// above the tide band at the panel foot, so rising water never hides a find.
function layoutProps(scene, rng) {
  const props = [];
  const cols = 7;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rng.chance(0.14)) continue;
      const kind = rng.pick(scene.kinds);
      const big = BIG_KINDS.has(kind);
      props.push({
        kind,
        x: 48 + c * 78 + rng.range(-16, 16),
        y: 92 + r * 58 + rng.range(-10, 10),
        s: big ? rng.range(1.15, 1.45) : rng.range(0.8, 1.2),
        color: rng.pick(PROP_COLORS),
        flip: rng.chance(0.5) ? -1 : 1,
        seed: rng.int(1, 99999),
      });
    }
  }
  // A hero prop anchors the scene and is never a difference target, so the
  // subject stays identical and the changes stay fair to hunt.
  props.push({
    kind: scene.kinds[0], x: 280, y: 150, s: 2.1,
    color: scene.accent, flip: 1, seed: 7, hero: true,
  });
  return props;
}

function farEnough(list, x, y, gap) {
  return list.every((p) => Math.hypot(p.x - x, p.y - y) >= gap);
}

// Build one playable scene instance. variant shifts the seed for daily and
// endless play while the campaign stays fixed and learnable.
export function buildScene(sceneIndex, variant = 0) {
  const scene = SCENES[sceneIndex % SCENES.length];
  const rng = makeRng(hashSeed(`${scene.id}:${variant}`));
  const base = layoutProps(scene, rng);
  const left = base.map((p) => ({ ...p }));
  const right = base.map((p) => ({ ...p }));

  const candidates = rng.shuffle(base.map((p, i) => i).filter((i) => !base[i].hero));
  const diffs = [];
  const usedSpots = [];
  const typeBag = rng.shuffle([
    'missing', 'extra', 'moved', 'recoloured', 'resized',
    'missing', 'extra', 'moved', 'recoloured', 'resized',
    CHANGE_TYPES[sceneIndex % CHANGE_TYPES.length],
    CHANGE_TYPES[(sceneIndex + 2) % CHANGE_TYPES.length],
  ]);

  const usedIdx = new Set();
  // Prefer widely spaced changes; relax the gap only if a variant's
  // layout is too crowded to reach 12, so every seed stays playable.
  for (const gap of [86, 68, 56]) {
   for (const idx of candidates) {
    if (diffs.length >= DIFFS_PER_SCENE) break;
    if (usedIdx.has(idx)) continue;
    const prop = base[idx];
    if (!farEnough(usedSpots, prop.x, prop.y, gap)) continue;
    usedIdx.add(idx);
    const type = typeBag[diffs.length];
    const diff = { id: diffs.length, type, x: prop.x, y: prop.y, kind: prop.kind, found: false };
    if (type === 'missing') {
      right[idx] = null;
    } else if (type === 'extra') {
      // The extra prop appears only on the right; the left spot stays empty
      // ground, so clicking either panel at that spot is a fair find.
      const spot = { x: prop.x + rng.range(-6, 6), y: prop.y + rng.range(-4, 4) };
      left[idx] = null;
      right[idx] = null;
      right.push({ kind: rng.pick(scene.kinds), x: spot.x, y: spot.y, s: rng.range(0.95, 1.25), color: rng.pick(PROP_COLORS), flip: 1, seed: rng.int(1, 99999), extra: true });
      diff.x = spot.x; diff.y = spot.y;
      diff.kind = right[right.length - 1].kind;
    } else if (type === 'moved') {
      const dx = rng.chance(0.5) ? -38 : 38;
      right[idx] = { ...right[idx], x: prop.x + dx, y: prop.y + rng.range(-8, 8) };
      diff.x2 = right[idx].x; diff.y2 = right[idx].y;
    } else if (type === 'recoloured') {
      let color = rng.pick(PROP_COLORS);
      if (color === prop.color) color = PROP_COLORS[(PROP_COLORS.indexOf(color) + 3) % PROP_COLORS.length];
      right[idx] = { ...right[idx], color };
    } else if (type === 'resized') {
      right[idx] = { ...right[idx], s: prop.s * (rng.chance(0.5) ? 0.58 : 1.62) };
    }
    // Keep live prop references so the gull can steal this change:
    // both panels' props vanish together, erasing the difference.
    diff.leftProp = left[idx] || null;
    diff.rightProp = type === 'extra' ? right[right.length - 1] : right[idx] || null;
    usedSpots.push({ x: diff.x, y: diff.y });
    diffs.push(diff);
   }
  }
  // The grid always yields 10 spaced candidates; guard anyway for variants.
  if (diffs.length < DIFFS_PER_SCENE) throw new Error(`scene ${scene.id} variant ${variant} made ${diffs.length} diffs`);
  return { scene, sceneIndex, variant, left: left.filter(Boolean), right: right.filter(Boolean), diffs };
}

// Human-readable change list for the results screen: "Red crate: missing".
export function describeDiff(diff) {
  const kind = diff.kind.replace(/^\w/, (c) => c.toUpperCase());
  return `${kind} — ${CHANGE_LABEL[diff.type].toLowerCase()}`;
}

// The gull's board-changing steal: erase one unfound difference from
// BOTH pictures for good. Its props are removed by identity, the diff is
// marked stolen (resolved, but worth nothing), and the spot is left with
// a red X so the loss stays visible. The scene remains completable:
// stolen changes count as resolved, never as findable.
export function stealDiff(board, diff) {
  const from = { x: diff.x, y: diff.y };
  diff.stolen = true;
  board.left = board.left.filter((p) => p !== diff.leftProp);
  board.right = board.right.filter((p) => p !== diff.rightProp);
  return { from };
}
