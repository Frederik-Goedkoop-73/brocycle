// ============================================================================
//  game.js - loop, physics, Bros, enemies, rooms, rendering
// ============================================================================
//  Where to look:
//    1. TUNE     gravity, jump, camera, swap timer...
//    2. BROS     the roster: speeds, fire rates, weapons
//    3. ENEMIES  health, speed, fire rates
//    4. TILES    what each block is made of and how tough it is
//    5. ROOMS    the ASCII levels
//  Units: 1 tile = 16 pixels. Speeds are pixels per second, times are seconds.
// ============================================================================

import { BAKED, BLAST_FRAMES, drawSprite, makeCanvas, hash, getBlastFrames, getGlow, getScorch, bakeSky, bakeSkyline } from './sprites.js';
import { play, unlockAudio, toggleMute, isMuted } from './audio.js';

// ============================================================================
//  1. TUNING
// ============================================================================
const TUNE = {
  // movement
  gravity: 900,
  maxFall: 330,
  jumpSpeed: 292,          // about 2.9 tiles high
  jumpCut: 0.45,           // letting go of jump keeps this much upward speed
  coyoteTime: 0.1,         // you can still jump this long after leaving a ledge
  jumpBuffer: 0.1,         // a jump pressed this early still counts on landing
  groundAccel: 1500,
  airAccel: 1000,
  groundFriction: 1700,
  airFriction: 450,
  wallSlideSpeed: 48,
  wallJumpX: 165,
  wallJumpY: 272,
  wallJumpLock: 0.13,      // steering is off this long after a wall jump

  // player
  maxHp: 3,
  hurtInvuln: 1.1,

  // the Bro-Cycle
  cycleSeconds: 12,
  swapRadius: 52,          // enemies this close get blown back on a swap
  swapPush: 230,
  swapInvuln: 0.5,

  // flex
  tauntRadius: 60,
  tauntPush: 170,
  tauntCooldown: 1.4,
  tauntTime: 0.35,

  // destruction
  barrelRadius: 44,
  barrelFuse: 0.16,        // delay between barrels in a chain
  looseDelay: 0.08,        // how long a crate hangs before it falls

  // juice
  shake: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1,   // 0 = off
  maxShake: 9,
  hitstopFrames: 3,        // freeze on big explosions
  flashFrames: 3,          // white hit flash
  maxParticles: 420,
};

// ============================================================================
//  2. THE BROS - copy a block to add a fifth one
// ============================================================================
//  sprite: prefix in sprites.js     weapon: sprite held in the hands
//  attack: which function in ATTACKS (section 9) runs when you fire
//  fireRate: shots per second       tileDamage: compare with hp in TILES
const BROS = [
  {
    name: 'SHOTGUNNER', sprite: 'shotgunner', weapon: 'w_shotgun', attack: 'spread',
    runSpeed: 126, jumpMult: 1, fireRate: 2.1,
    pellets: 8, spread: 0.42, bulletSpeed: 430, bulletLife: 0.24,
    damage: 1, tileDamage: 0.5,
    recoil: 95,              // push back on the ground
    airRecoil: 170,          // push back in the air
    airStall: -45,           // vertical speed after an air shot (negative = up)
  },
  {
    name: 'JETPACKER', sprite: 'jetpacker', weapon: 'w_smg', attack: 'stream',
    runSpeed: 134, jumpMult: 0.96, fireRate: 13,
    spread: 0.07, bulletSpeed: 400, bulletLife: 0.6,
    damage: 0.6, tileDamage: 0.35,
    recoil: 10,
    fuel: 1.1,               // seconds of hover, refills on the ground
    thrust: 1500, hoverSpeed: 78,
  },
  {
    name: 'GRENADIER', sprite: 'grenadier', weapon: 'w_launcher', attack: 'lob',
    runSpeed: 120, jumpMult: 1, fireRate: 2,
    throwX: 215, throwY: -165, bounce: 0.55, fuse: 1.1,
    blastRadius: 36, damage: 4,
    recoil: 30,
  },
  {
    name: 'KATANA', sprite: 'katana', weapon: 'w_katana', attack: 'dashSlash',
    runSpeed: 150, jumpMult: 1.05, fireRate: 3.4,
    dashSpeed: 390, dashTime: 0.13, airDashes: 2,
    reach: 24, damage: 3, tileDamage: 2,
    reflectSpeed: 1.8,       // reflected bullets fly back this much faster
  },
];

// ============================================================================
//  3. ENEMIES - the letter is what you type in a room grid
// ============================================================================
const ENEMIES = {
  g: { sprite: 'grunt', weapon: 'w_rifle', ai: 'trooper', hp: 2, speed: 28, w: 9, h: 14, sight: 150, reload: 1.5, reaction: 0.4, shot: 'bullet', shotSpeed: 145 },
  b: { sprite: 'brute', weapon: 'w_rpg', ai: 'trooper', hp: 9, speed: 16, w: 13, h: 15, sight: 175, reload: 2.2, reaction: 0.6, shot: 'rocket', shotSpeed: 120, blastRadius: 28 },
  k: { sprite: 'kamikaze', weapon: null, ai: 'bomber', hp: 1, speed: 112, w: 9, h: 14, sight: 120, blastRadius: 34 },
  d: { sprite: 'drone', weapon: null, ai: 'flyer', hp: 2, speed: 34, w: 12, h: 11, sight: 150, reload: 1.9, reaction: 0.5, shot: 'bullet', shotSpeed: 115 },
};

// ============================================================================
//  4. TILES
// ============================================================================
//  hp: damage to break it   solid: you can stand on it
//  terrain: gets automatic top / underside / side edges
//  dugTop: optional other top edge for surfaces exposed by digging
//  loose: falls when the block below it is destroyed
const TILES = {
  '#': { name: 'dirt',   hp: 1.5, solid: true, terrain: true, fills: ['dirtA', 'dirtB'], top: 'grassTop', dugTop: 'dirtTop', under: 'dirtUnder', side: 'dirtSide' },
  'B': { name: 'brick',  hp: 2.5, solid: true, terrain: true, fills: ['brickA', 'brickA', 'brickB'], top: 'brickTop', under: 'brickUnder', side: 'brickSide' },
  'S': { name: 'steel',  hp: Infinity, solid: true, terrain: true, fills: ['steelA'], top: 'steelTop', under: 'steelUnder', side: 'steelSide' },
  'C': { name: 'crate',  hp: 1,   solid: true,  loose: true, fills: ['crate'] },
  'O': { name: 'barrel', hp: 0.1, solid: true,  loose: true, fills: ['barrel'] },
  '^': { name: 'spikes', hp: 1,   solid: false, loose: true, hazard: true, fills: ['spikes'] },
};

// ============================================================================
//  5. ROOMS - to add Room 4, copy a block and draw
// ============================================================================
//  .  air        #  dirt       B  brick      S  steel (unbreakable)
//  C  crate      O  barrel     ^  spikes     R  rescue pod
//  P  start      F  goal flag (leave sky above it for the chopper)
//  g  grunt      b  brute      k  kamikaze   d  drone
//  Any width and height works. Short rows are padded with air. Falling out of
//  the bottom kills you. A steel bottom row keeps blown-up floors walkable.
//  sky: palette letters, top to bottom     skyline: 'hills' or 'towers'
const ROOMS = [
  {
    name: 'JUNGLE DROP', skyline: 'hills', sky: 'DDSSB', far: 'D', near: 'K',
    map: [
      '................................................................................................',
      '................................................................................................',
      '................................................................................................',
      '................................................................................................',
      '...........................d............................C.......................................',
      '.......................................................CC...C.g.................................',
      '...............R....................................BBBBBBBBBBBBB...............................',
      '............######...................O..............B...........B.........O.b...................',
      '..................................g..O..............B...........B.......#######.................',
      '.........C....................#########...................O.............#######.................',
      '...P....CC....g...gOO.........#########..^^............g..OO.kR.......#########..Ok.g.C....F....',
      '######################...####################...################################################',
      '######################...####################...################################################',
      '######################...####################...################################################',
      '######################...####################...################################################',
      'SSSSSSSSSSSSSSSSSSSSSS...SSSSSSSSSSSSSSSSSSSS...SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS',
    ],
  },
  {
    name: 'BARREL YARD', skyline: 'towers', sky: 'KDDSN', far: 'D', near: 'K',
    map: [
      '....................................................................................................',
      '....................................................................................................',
      '....................................................................................................',
      '....................................B...............................................................',
      '....................................B.............................OO..g.O...........................',
      '.................................d..B...B.....................BBBBBBBBBBBBBBBBB.....................',
      '....................................B...B.........d......d....B...............S.....................',
      '.....................O..............B...B.....................B.....................................',
      '.................Og.OO..g...........B...B..g..................B.ORg..O.g............................',
      '..............BBBBBBBBBBBBB.........B...BBBBB.................BBBBBBBBBBBB...BS.....................',
      '..............B...........B.............B......O..............B...............S.....................',
      '............C...........................B......OO........................S....S.....................',
      '...P...O.g.CC...R.O.k..k.O............R.B.O..gOOOg.O.b...........C.kO.k..S.OO.S..^^.C.OOk.kgk...F...',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'BBBBBBBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBB...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
      'SSSSSSSSSSSSSSSSSSSSSSSSSSSSS...SSSSSSSSSSSSSSSSSSSSSSSS...SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS',
    ],
  },
  {
    name: 'SKY FORTRESS', skyline: 'towers', sky: 'KKDNM', far: 'D', near: 'K',
    map: [
      '......................................................................................',
      '......................................................................................',
      '......................................................................................',
      '......................................................................................',
      '......................................................................................',
      '................................................d..................d..................',
      '......................................................................................',
      '......................................................................................',
      '......................................................................................',
      '..............................O...C...b..O..g.OO..g...................................',
      '....................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB.....S........................',
      '....................S........................................S.....g..................',
      '....................S..................O...................SSS...####.................',
      '....................S..........O..g.C.OO.Rk.k.g..OO...b......S...####....O............',
      '..............d.....SBB...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBS..........###...........',
      '....................S........................................S..........###...........',
      '....................SSS.................O....................S.................k..F...',
      '....................S......R.O.k.g..k..OO..CC.^O..g..........S...............#########',
      '....................SBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB...BBS...............#########',
      '............g.......S........................................S...............#########',
      '.........#####.................O....C......................SSS...............#########',
      '...P.....#####.OO.k........g..OO.R.CC.k..g..O...C.k..b..O....S...............#########',
      '##############################################################...............#########',
      '##############################################################...............#########',
      '##############################################################...............#########',
      'SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS...............SSSSSSSSS',
    ],
  },
];

// ============================================================================
//  6. CANVAS, STATE AND INPUT
// ============================================================================
const TILE = 16, VIEW_W = 384, VIEW_H = 216, STEP = 1 / 60;
const $ = (id) => document.getElementById(id);
const screen = $('screen');
const ctx = screen.getContext('2d');
ctx.imageSmoothingEnabled = false;

/** Everything that changes while playing lives in here. */
const G = {
  mode: 'title',            // title | play | dead | clear | win
  modeTime: 0,
  roomIndex: 0,
  room: null,               // built by loadRoom()
  player: null,
  enemies: [], pods: [], shots: [], particles: [], blasts: [], flashes: [], falling: [], fuses: [],
  goal: null,
  cam: { x: 0, y: 0 },
  shake: 0, hitstop: 0, screenFlash: 0,
  time: 0,                  // seconds in this room, drives animations
  runTime: 0, rescued: 0, rescuedAtStart: 0, deaths: 0,
};

const KEYS = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  KeyW: 'jump', ArrowUp: 'jump', Space: 'jump',
  KeyJ: 'fire', KeyZ: 'fire', KeyK: 'taunt', KeyX: 'taunt', KeyR: 'restart',
};
const down = {};            // action -> is it held right now
const pressed = {};         // action -> was it pressed since the last step

function setAction(action, isDown) {
  if (isDown && !down[action]) pressed[action] = true;
  down[action] = isDown;
}

function onKey(e, isDown) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;       // leave Ctrl+R etc. alone
  if (isDown) unlockAudio();
  if (isDown && e.code === 'KeyM' && !e.repeat) updateMuteButton(toggleMute());
  const action = KEYS[e.code];
  if (!action) return;
  e.preventDefault();
  setAction(action, isDown);
}

function onMouse(e, isDown) {
  if (isDown) unlockAudio();
  if (e.button === 0) setAction('fire', isDown);
  if (e.button === 2) setAction('taunt', isDown);
}

function updateMuteButton(muted) { $('mute').textContent = muted ? 'SFX OFF' : 'SFX ON'; }

function bindInput() {
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  screen.addEventListener('mousedown', (e) => onMouse(e, true));
  addEventListener('mouseup', (e) => onMouse(e, false));
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { for (const a in down) down[a] = false; });
  $('mute').addEventListener('click', (e) => { unlockAudio(); updateMuteButton(toggleMute()); e.target.blur(); });
  updateMuteButton(isMuted());
}

/** Largest whole-pixel scale that fits the window, so pixels stay square. */
function resize() {
  const dpr = devicePixelRatio || 1;
  const fit = Math.min(innerWidth * dpr / VIEW_W, innerHeight * dpr / VIEW_H);
  const scale = (fit >= 2 ? Math.floor(fit) : fit) / dpr;   // small windows: fill them instead
  const stage = $('stage');
  stage.style.width = VIEW_W * scale + 'px';
  stage.style.height = VIEW_H * scale + 'px';
  stage.style.setProperty('--px', scale + 'px');
}

// --- small helpers ---
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/** Move value toward target by at most amount. */
function approach(value, target, amount) {
  return value < target ? Math.min(target, value + amount) : Math.max(target, value - amount);
}

function addShake(amount) { G.shake = Math.min(TUNE.maxShake, G.shake + amount); }
function addHitstop(frames) { G.hitstop = Math.max(G.hitstop, frames); }
function setMode(mode) { G.mode = mode; G.modeTime = 0; }

/** Is a point on (or near) the screen? */
function nearCamera(x, y, margin = 0) {
  return x > G.cam.x - margin && x < G.cam.x + VIEW_W + margin && y > G.cam.y - margin && y < G.cam.y + VIEW_H + margin;
}

// ============================================================================
//  7. ROOM LOADING AND THE DESTRUCTIBLE TILEMAP
// ============================================================================
//  Each room keeps three room-sized canvases that are painted once and then
//  only scratched, never cleared. That is why damage stays on screen:
//    back     dark dug-out wall behind the terrain
//    terrain  the blocks themselves, with cracks and soot
//    decals   shell casings, rubble and splatter lying around

function loadRoom(index) {
  const def = ROOMS[index];
  const cols = Math.max(...def.map.map((row) => row.length));
  const rows = def.map.length;
  Object.assign(G, {
    roomIndex: index, time: 0, shake: 0, hitstop: 0, screenFlash: 0, goal: null,
    enemies: [], pods: [], shots: [], particles: [], blasts: [], flashes: [], falling: [], fuses: [],
    rescued: G.rescuedAtStart,
  });
  G.room = { def, cols, rows, w: cols * TILE, h: rows * TILE, cells: [] };
  for (let ty = 0; ty < rows; ty++) {
    G.room.cells.push([]);
    for (let tx = 0; tx < cols; tx++) readCell(def.map[ty][tx] || '.', tx, ty);
  }
  paintRoom();
  paintBackdrop();
  snapCamera();
  setMode('play');
  updateHud();
}

/** Turn one letter of the grid into a tile, an enemy, a pod... */
function readCell(letter, tx, ty) {
  const x = tx * TILE + 8, y = (ty + 1) * TILE;         // middle-bottom of the cell
  const type = TILES[letter];
  G.room.cells[ty][tx] = type ? { type, hp: type.hp } : null;
  if (ENEMIES[letter]) G.enemies.push(makeEnemy(letter, x, y));
  if (letter === 'P') G.player = makePlayer(x, y);
  if (letter === 'R') G.pods.push({ x, y });
  if (letter === 'F') G.goal = { x, y, lift: 0 };
}

function paintRoom() {
  const r = G.room;
  r.back = makeCanvas(r.w, r.h);
  r.terrain = makeCanvas(r.w, r.h);
  r.decals = makeCanvas(r.w, r.h);
  forEachCell((cell, tx, ty) => {
    if (cell.type.terrain) r.back.getContext('2d').drawImage(BAKED[fillFor(cell, tx, ty)].dark, tx * TILE, ty * TILE);
    paintTile(tx, ty);
  });
}

const backdrops = [];        // painted once per room, so R restarts instantly

function paintBackdrop() {
  const { def } = G.room;
  backdrops[G.roomIndex] ??= {
    sky: bakeSky(VIEW_W, VIEW_H, def.sky),
    farHills: bakeSkyline(512, 120, def.skyline, 3, def.far, def.far),
    nearHills: bakeSkyline(640, 80, def.skyline, 8, def.near, def.near),
  };
  Object.assign(G.room, backdrops[G.roomIndex]);
}

function forEachCell(fn) {
  G.room.cells.forEach((row, ty) => row.forEach((cell, tx) => { if (cell) fn(cell, tx, ty); }));
}

const cellAt = (tx, ty) => G.room.cells[ty]?.[tx] || null;
const fillFor = (cell, tx, ty) => cell.type.fills[Math.floor(hash(tx, ty) * cell.type.fills.length)];

/** Terrain next to terrain (or the room border) has no visible edge. */
function hidesEdge(tx, ty) {
  if (tx < 0 || tx >= G.room.cols || ty >= G.room.rows) return true;
  return !!cellAt(tx, ty)?.type.terrain;
}

function paintTile(tx, ty) {
  const cell = cellAt(tx, ty);
  if (!cell) return;
  const c = G.room.terrain.getContext('2d');
  c.drawImage(BAKED[fillFor(cell, tx, ty)].normal, tx * TILE, ty * TILE);
  if (cell.type.terrain) paintEdges(cell, tx, ty);
}

/** The auto-tiling: lay edge art over the sides that face air. */
function paintEdges(cell, tx, ty, wasDug = false) {
  const c = G.room.terrain.getContext('2d');
  const x = tx * TILE, y = ty * TILE, t = cell.type;
  if (!hidesEdge(tx - 1, ty)) c.drawImage(BAKED[t.side].normal, x, y);
  if (!hidesEdge(tx + 1, ty)) drawMirrored(c, BAKED[t.side].normal, x, y);
  if (!hidesEdge(tx, ty + 1)) c.drawImage(BAKED[t.under].normal, x, y);
  if (!hidesEdge(tx, ty - 1)) c.drawImage(BAKED[wasDug && t.dugTop ? t.dugTop : t.top].normal, x, y);
}

function drawMirrored(c, image, x, y) {
  c.save();
  c.translate(x + image.width, y);
  c.scale(-1, 1);
  c.drawImage(image, 0, 0);
  c.restore();
}

/** Hurt one block. Returns true if there was something to hit. */
function damageTile(tx, ty, amount) {
  const cell = cellAt(tx, ty);
  if (!cell || amount <= 0) return false;
  if (cell.type.name === 'barrel') { lightFuse(tx, ty); return true; }
  if (cell.hp === Infinity) { play('clank'); return true; }
  const wasWhole = cell.hp === cell.type.hp;
  cell.hp -= amount;
  if (cell.hp <= 0) breakTile(tx, ty);
  else if (wasWhole) G.room.terrain.getContext('2d').drawImage(BAKED.cracks.normal, tx * TILE, ty * TILE);
  return true;
}

function breakTile(tx, ty) {
  const cell = cellAt(tx, ty);
  removeTile(tx, ty);
  spawnRubble(fillFor(cell, tx, ty), tx * TILE + 8, ty * TILE + 8);
  play(cell.type.name === 'crate' ? 'shatter' : 'rubble');
}

/** Take a block out of the world and tidy up around the hole. */
function removeTile(tx, ty) {
  const r = G.room, x = tx * TILE, y = ty * TILE;
  const wasTerrain = r.cells[ty][tx].type.terrain;
  r.cells[ty][tx] = null;
  r.terrain.getContext('2d').clearRect(x, y, TILE, TILE);
  r.decals.getContext('2d').clearRect(x, y - 5, TILE, TILE + 5);   // litter that lay on top goes too
  for (const [nx, ny] of [[tx - 1, ty], [tx + 1, ty], [tx, ty - 1], [tx, ty + 1]]) {
    const cell = cellAt(nx, ny);
    if (cell?.type.terrain) paintEdges(cell, nx, ny, wasTerrain && ny > ty);   // fresh edges, old soot stays
  }
  if (cellAt(tx, ty - 1)?.type.loose) dropLater(tx, ty - 1);
}

/** Crates, barrels and spikes fall when their support is gone. */
function dropLater(tx, ty) {
  G.fuses.push({ tx, ty, time: TUNE.looseDelay, kind: 'drop' });
}

function lightFuse(tx, ty) {
  if (G.fuses.some((f) => f.tx === tx && f.ty === ty && f.kind === 'blast')) return;
  G.fuses.push({ tx, ty, time: TUNE.barrelFuse * rand(0.8, 1.3), kind: 'blast' });
}

function updateFuses(dt) {
  const ready = [];
  for (const f of G.fuses) if ((f.time -= dt) <= 0) ready.push(f);
  G.fuses = G.fuses.filter((f) => f.time > 0);
  for (const f of ready) if (cellAt(f.tx, f.ty)) finishFuse(f);
}

function finishFuse(f) {
  const cell = cellAt(f.tx, f.ty);
  const x = f.tx * TILE + 8, y = f.ty * TILE + 8;
  removeTile(f.tx, f.ty);
  if (f.kind === 'blast') explode(x, y, TUNE.barrelRadius, { damage: 6, hurtsPlayer: true });
  else G.falling.push({ x, y: y + 8, vx: 0, vy: 0, w: 12, h: 14, type: cell.type });
}

/** Barrels explode where they land, crates shatter. Both hurt whoever is below. */
function updateFalling(dt) {
  G.falling = G.falling.filter((f) => {
    f.vy = Math.min(TUNE.maxFall, f.vy + TUNE.gravity * dt);
    moveBody(f, dt);
    const victim = G.enemies.find((e) => overlaps(f, e));
    if (victim) damageEnemy(victim, 3, 0, 0);
    if (!f.onGround && !victim) return f.y < G.room.h + 40;
    if (f.type.name === 'barrel') explode(f.x, f.y - 8, TUNE.barrelRadius, { damage: 6, hurtsPlayer: true });
    else { spawnRubble(f.type.fills[0], f.x, f.y - 8); play('shatter'); }
    return false;
  });
}

// ============================================================================
//  8. PHYSICS
// ============================================================================
//  A "body" has x (middle), y (feet), w, h, vx, vy.

const solidAt = (x, y) => !!cellAt(Math.floor(x / TILE), Math.floor(y / TILE))?.type.solid;

/** Does the body's box, moved by dx / dy, touch a solid block? */
function boxSolid(b, dx = 0, dy = 0) {
  const left = Math.floor((b.x - b.w / 2 + dx) / TILE), right = Math.floor((b.x + b.w / 2 + dx - 0.01) / TILE);
  const top = Math.floor((b.y - b.h + dy) / TILE), bottom = Math.floor((b.y + dy - 0.01) / TILE);
  for (let ty = top; ty <= bottom; ty++) {
    for (let tx = left; tx <= right; tx++) if (cellAt(tx, ty)?.type.solid) return true;
  }
  return false;
}

/** Move in small slices so fast things never skip through walls. */
function moveBody(b, dt) {
  b.onGround = b.hitWall = b.hitHead = false;
  const dx = b.vx * dt, dy = b.vy * dt;
  const slices = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6));
  for (let i = 0; i < slices; i++) {
    if (!b.hitWall) stepX(b, dx / slices);
    if (!b.onGround && !b.hitHead) stepY(b, dy / slices);
  }
  if (b.hitWall) b.vx = 0;
  if (b.onGround || b.hitHead) b.vy = 0;
}

function stepX(b, dx) {
  if (!boxSolid(b, dx, 0)) { b.x += dx; return; }
  b.hitWall = true;                                     // line up exactly with the wall
  if (dx > 0) b.x = Math.floor((b.x + b.w / 2 + dx) / TILE) * TILE - b.w / 2;
  else b.x = (Math.floor((b.x - b.w / 2 + dx) / TILE) + 1) * TILE + b.w / 2;
}

function stepY(b, dy) {
  if (!boxSolid(b, 0, dy)) { b.y += dy; return; }
  if (dy > 0) { b.y = Math.floor((b.y + dy) / TILE) * TILE; b.onGround = true; }
  else { b.y = (Math.floor((b.y - b.h + dy) / TILE) + 1) * TILE + b.h; b.hitHead = true; }
}

function overlaps(a, b) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && a.y - a.h < b.y;
}

/** -1 wall on the left, 1 on the right, 0 none. */
function touchingWall(b) {
  if (boxSolid(b, 1, 0)) return 1;
  if (boxSolid(b, -1, 0)) return -1;
  return 0;
}

// ============================================================================
//  9. THE PLAYER
// ============================================================================
function makePlayer(x, y) {
  return {
    x, y, w: 8, h: 14, vx: 0, vy: 0, dir: 1, onGround: true,
    bro: BROS[0], hp: TUNE.maxHp, cycle: TUNE.cycleSeconds,
    coyote: 0, buffer: 0, wallTime: 0, wallDir: 0, lock: 0, jumping: false,
    cooldown: 0, invuln: 0.6, flash: 0, fuel: 0,
    dash: 0, dashesLeft: 0, slash: 0, hitThisDash: null,
    taunt: 0, tauntWait: 0, kick: 0,
    sx: 1, sy: 1, runDistance: 0,
  };
}

function updatePlayer(p, dt) {
  tickTimers(p, dt);
  const wasInAir = !p.onGround, fallSpeed = p.vy;
  if (p.dash > 0) updateDash(p, dt);
  else {
    steer(p, dt);
    applyGravity(p, dt);
    tryJump(p);
  }
  moveBody(p, dt);
  if (p.onGround) touchGround(p, wasInAir, fallSpeed);
  if (p.y > G.room.h + 30) return killPlayer(p);
  p.x = clamp(p.x, p.w / 2, G.room.w - p.w / 2);
  checkHazards(p);
  if (G.mode !== 'play') return;
  tryFire(p);
  if (pressed.taunt && p.tauntWait <= 0) doTaunt(p);
  updateCycle(p, dt);
}

function tickTimers(p, dt) {
  for (const t of ['coyote', 'buffer', 'wallTime', 'lock', 'cooldown', 'invuln', 'taunt', 'tauntWait', 'slash']) {
    p[t] = Math.max(0, p[t] - dt);
  }
  p.kick *= 0.8;                                        // weapon slides back into place
  p.sx += (1 - p.sx) * 0.18;                            // squash and stretch relaxes
  p.sy += (1 - p.sy) * 0.18;
  if (p.onGround) p.coyote = TUNE.coyoteTime;
  if (pressed.jump) p.buffer = TUNE.jumpBuffer;
}

function steer(p, dt) {
  if (p.lock > 0) return;
  const input = (down.right ? 1 : 0) - (down.left ? 1 : 0);
  const max = p.bro.runSpeed;
  if (input) p.dir = input;
  if (!input) p.vx = approach(p.vx, 0, (p.onGround ? TUNE.groundFriction : TUNE.airFriction) * dt);
  else p.vx = approach(p.vx, input * max, (p.onGround ? TUNE.groundAccel : TUNE.airAccel) * dt);
  p.runDistance += Math.abs(p.vx) * dt;
}

function applyGravity(p, dt) {
  if (p.bro.fuel && canHover(p)) return hover(p, dt);
  p.vy = Math.min(TUNE.maxFall, p.vy + TUNE.gravity * dt);
  p.wallDir = p.onGround ? 0 : touchingWall(p);
  if (!p.wallDir) return;
  p.wallTime = TUNE.coyoteTime;
  p.lastWall = p.wallDir;
  const pushing = (p.wallDir === 1 && down.right) || (p.wallDir === -1 && down.left);
  if (!pushing || p.vy < 0) { p.wallDir = 0; return; }
  p.vy = Math.min(p.vy, TUNE.wallSlideSpeed);
  if (Math.random() < 0.2) puff('smoke3', p.x + p.lastWall * 5, p.y - 4, 0, -10, 0.25);
}

/** Jet kicks in once the normal jump has used up its speed. */
function canHover(p) {
  return !p.onGround && down.jump && p.fuel > 0 && p.vy > -p.bro.hoverSpeed - 20 && p.coyote <= 0;
}

function hover(p, dt) {
  p.fuel -= dt;
  p.jumping = false;
  p.vy = approach(p.vy, -p.bro.hoverSpeed, p.bro.thrust * dt);
  puff(pick(['fire1', 'fire2']), p.x - p.dir * 6, p.y - 3, rand(-15, 15), rand(60, 110), 0.18, true);
  if (Math.random() < 0.3) puff('smoke2', p.x - p.dir * 6, p.y + 2, rand(-10, 10), 40, 0.35);
  play('jet');
}

function tryJump(p) {
  if (p.buffer > 0 && p.coyote > 0) jump(p, p.vx, -TUNE.jumpSpeed * p.bro.jumpMult);
  else if (p.buffer > 0 && p.wallTime > 0) wallJump(p);
  if (p.jumping && p.vy >= 0) p.jumping = false;
  if (p.jumping && !down.jump) { p.vy *= TUNE.jumpCut; p.jumping = false; }
}

function jump(p, vx, vy) {
  p.vx = vx;
  p.vy = vy;
  p.jumping = true;
  p.buffer = p.coyote = p.wallTime = 0;
  p.sx = 0.72; p.sy = 1.3;
  dust(p.x, p.y, 4);
  play('jump');
}

function wallJump(p) {
  p.dir = -p.lastWall;
  jump(p, p.dir * TUNE.wallJumpX, -TUNE.wallJumpY);
  p.lock = TUNE.wallJumpLock;
  p.dashesLeft = p.bro.airDashes || 0;
}

function touchGround(p, wasInAir, fallSpeed) {
  p.fuel = p.bro.fuel || 0;
  p.dashesLeft = p.bro.airDashes || 0;
  p.jumping = false;
  if (!wasInAir || fallSpeed < 90) return;
  const force = clamp(fallSpeed / TUNE.maxFall, 0.3, 1);
  p.sx = 1 + 0.45 * force; p.sy = 1 - 0.4 * force;
  dust(p.x, p.y, 3 + Math.round(force * 5));
  play('land');
}

function checkHazards(p) {
  const cell = cellAt(Math.floor(p.x / TILE), Math.floor((p.y - 1) / TILE));
  if (!cell?.type.hazard || (p.y % TILE || TILE) < 7 || p.vy < 0) return;   // only the lower part stabs
  if (hurtPlayer(1, p.x - p.dir)) p.vy = -230;
}

/** Returns true if the hit landed. fromX: where it came from, for the knockback. */
function hurtPlayer(amount, fromX) {
  const p = G.player;
  if (G.mode !== 'play' || p.invuln > 0 || p.dash > 0) return false;
  p.hp -= amount;
  p.flash = TUNE.flashFrames;
  p.invuln = TUNE.hurtInvuln;
  p.vx = (p.x < fromX ? -1 : 1) * 150;
  p.vy = -120;
  p.jumping = false;
  splatter(p.x, p.y - 7, 6);
  addShake(4); addHitstop(3);
  play('hurt');
  if (p.hp <= 0) killPlayer(p);
  return true;
}

function killPlayer(p) {
  p.hp = 0;
  G.deaths++;
  gib(p.bro.sprite + '_idle', p.x, Math.min(p.y, G.room.h) - 8, 0, -120);
  addShake(7);
  play('hurt');
  setMode('dead');
}

// --- The Bro-Cycle ----------------------------------------------------------
function updateCycle(p, dt) {
  const before = Math.ceil(p.cycle);
  p.cycle -= dt;
  if (p.cycle <= 0) return swapBro(p);
  if (p.cycle < 3 && Math.ceil(p.cycle) !== before) play('tick');
}

function swapBro(p) {
  p.bro = pick(BROS.filter((b) => b !== p.bro));        // never the same Bro twice in a row
  p.cycle = TUNE.cycleSeconds;
  p.cooldown = p.dash = p.slash = 0;
  p.fuel = p.bro.fuel || 0;
  p.dashesLeft = p.bro.airDashes || 0;
  p.flash = TUNE.flashFrames + 2;
  p.invuln = Math.max(p.invuln, TUNE.swapInvuln);
  p.sx = 1.5; p.sy = 0.6;
  if (!p.onGround) p.vy = Math.min(p.vy, -150);         // little pop so a mid-air swap feels violent
  pushEnemies(p.x, p.y - 8, TUNE.swapRadius, TUNE.swapPush);
  burst(p.x, p.y - 8, 14);
  G.screenFlash = 2;
  addShake(4); addHitstop(3);
  play('swap');
  showBanner(p.bro.name);
}

function pushEnemies(x, y, radius, force) {
  for (const e of G.enemies) {
    if (dist(x, y, e.x, e.y - 7) > radius) continue;
    e.vx = Math.sign(e.x - x || 1) * force;
    e.vy = -110;
    e.stun = 0.45;
    e.flash = TUNE.flashFrames;
  }
}

/** Flex: wipes nearby enemy fire and nudges enemies away. */
function doTaunt(p) {
  p.taunt = TUNE.tauntTime;
  p.tauntWait = TUNE.tauntCooldown;
  p.sx = 1.35; p.sy = 0.75;
  pushEnemies(p.x, p.y - 8, TUNE.tauntRadius, TUNE.tauntPush);
  G.shots = G.shots.filter((s) => {
    const cleared = s.team === 'foe' && dist(s.x, s.y, p.x, p.y - 8) < TUNE.tauntRadius;
    if (cleared) burst(s.x, s.y, 4);
    return !cleared;
  });
  burst(p.x, p.y - 8, 10);
  addShake(2);
  play('taunt');
}

// --- Attacks. Each gets (player, bro). Add your own and name it in BROS. ----
const ATTACKS = {
  spread(p, bro) {
    for (let i = 0; i < bro.pellets; i++) {
      const angle = (i / (bro.pellets - 1) - 0.5) * bro.spread + rand(-0.03, 0.03);
      fireBullet(p, bro, 'pellet', angle, rand(0.85, 1.1));
    }
    if (p.onGround) p.vx -= p.dir * bro.recoil;
    else { p.vx -= p.dir * bro.airRecoil; p.vy = bro.airStall; p.jumping = false; }
    muzzleFlash(p, 'muzzle1', 34);
    ejectShell(p, 'shellRed');
    p.kick = 5;
    addShake(2.5);
    play('shotgun');
  },

  stream(p, bro) {
    fireBullet(p, bro, 'bullet', rand(-bro.spread, bro.spread), 1);
    p.vx -= p.dir * bro.recoil;
    muzzleFlash(p, 'muzzle2', 22);
    ejectShell(p, 'shellBrass');
    p.kick = 2;
    addShake(0.5);
    play('smg');
  },

  lob(p, bro) {
    G.shots.push({
      kind: 'grenade', team: 'bro', sprite: 'grenade', x: p.x + p.dir * 6, y: p.y - 10, w: 5, h: 5,
      vx: p.dir * bro.throwX + p.vx * 0.4, vy: bro.throwY, life: bro.fuse, spin: 0,
      bounce: bro.bounce, radius: bro.blastRadius, damage: bro.damage,
    });
    p.vx -= p.dir * bro.recoil;
    p.kick = 4;
    puff('smoke1', p.x + p.dir * 12, p.y - 8, p.dir * 20, -10, 0.3);
    addShake(1);
    play('lob');
  },

  dashSlash(p, bro) {
    if (!p.onGround && p.dashesLeft <= 0) { p.slash = 0.13; }         // out of air dashes: slash on the spot
    else { p.dash = bro.dashTime; if (!p.onGround) p.dashesLeft--; p.slash = bro.dashTime + 0.05; }
    p.hitThisDash = new Set();
    p.jumping = false;
    p.sx = 1.4; p.sy = 0.75;
    play('slash');
  },
};

function tryFire(p) {
  if (p.slash > 0) slashHits(p, p.bro);
  if (!(down.fire || pressed.fire) || p.cooldown > 0) return;
  p.cooldown = 1 / p.bro.fireRate;
  ATTACKS[p.bro.attack](p, p.bro);
}

function fireBullet(p, bro, sprite, angle, speedMult) {
  const speed = bro.bulletSpeed * speedMult;
  G.shots.push({
    kind: 'bullet', team: 'bro', sprite, x: p.x + p.dir * 4, y: p.y - 7,
    vx: Math.cos(angle) * speed * p.dir, vy: Math.sin(angle) * speed,
    life: bro.bulletLife, damage: bro.damage, tileDamage: bro.tileDamage,
  });
}

function muzzleFlash(p, sprite, glow) {
  G.flashes.push({ sprite, x: p.x + p.dir * 18, y: p.y - 7, flip: p.dir < 0, frames: 3, glow });
}

function updateDash(p, dt) {
  p.dash -= dt;
  p.vx = p.dir * p.bro.dashSpeed;
  p.vy = 0;
  addParticle({ kind: 'ghost', sprite: p.bro.sprite + '_run1', x: p.x, y: p.y, life: 0.16, flip: p.dir < 0 });
  if (p.dash <= 0) p.vx = p.dir * p.bro.runSpeed;
}

/** Everything the blade touches while the slash is out. */
function slashHits(p, bro) {
  const box = { x: p.x + p.dir * bro.reach / 2, y: p.y + 1, w: bro.reach + 8, h: 19 };
  for (const e of [...G.enemies]) {
    if (p.hitThisDash.has(e) || !overlaps(box, e)) continue;
    p.hitThisDash.add(e);
    damageEnemy(e, bro.damage, p.dir * 140, -70);
    addHitstop(2);
  }
  for (const s of G.shots) {
    if (s.team === 'foe' && overlaps(box, { x: s.x, y: s.y + 4, w: 8, h: 8 })) reflectShot(s, p, bro);
  }
  slashTiles(p, bro);
}

function slashTiles(p, bro) {
  const tx = Math.floor((p.x + p.dir * 13) / TILE);
  for (const ty of [Math.floor((p.y - 12) / TILE), Math.floor((p.y - 3) / TILE)]) {
    const key = tx + ',' + ty;
    if (p.hitThisDash.has(key)) continue;
    p.hitThisDash.add(key);
    if (damageTile(tx, ty, bro.tileDamage)) sparks(tx * TILE + 8, ty * TILE + 8, 4);
  }
}

function reflectShot(s, p, bro) {
  s.team = 'bro';
  s.vx = p.dir * Math.hypot(s.vx, s.vy) * bro.reflectSpeed;
  s.vy = rand(-15, 15);
  s.life = 1.5;
  s.damage = 3;
  s.tileDamage = 1;
  sparks(s.x, s.y, 8);
  addHitstop(3);
  play('reflect');
}

// ============================================================================
//  10. SHOTS AND EXPLOSIONS
// ============================================================================
function updateShots(dt) {
  G.shots = G.shots.filter((s) => (s.kind === 'grenade' ? updateGrenade(s, dt) : updateBullet(s, dt)));
}

/** Returns false when the bullet is used up. */
function updateBullet(s, dt) {
  s.life -= dt;
  if (s.life <= 0) return s.kind === 'rocket' ? hitWith(s) : false;
  if (s.kind === 'rocket') rocketTrail(s);
  const slices = Math.ceil(Math.hypot(s.vx, s.vy) * dt / 5);
  for (let i = 0; i < slices; i++) {
    s.x += s.vx * dt / slices;
    s.y += s.vy * dt / slices;
    if (solidAt(s.x, s.y)) return hitWall(s);
    if (hitSomeone(s)) return false;
  }
  return s.x > 0 && s.x < G.room.w && s.y > -60 && s.y < G.room.h;
}

function hitWith(s) {
  explode(s.x, s.y, s.radius, { damage: 4, hurtsPlayer: s.team === 'foe' });
  return false;
}

function hitWall(s) {
  if (s.kind === 'rocket') return hitWith(s);
  damageTile(Math.floor(s.x / TILE), Math.floor(s.y / TILE), s.tileDamage || 0);
  sparks(s.x - Math.sign(s.vx) * 3, s.y, 2);
  return false;
}

function hitSomeone(s) {
  const box = { x: s.x, y: s.y + 2, w: 5, h: 5 };
  if (s.team === 'foe') {
    if (!overlaps(box, G.player) || G.player.invuln > 0 || G.player.dash > 0) return false;
    if (s.kind === 'rocket') hitWith(s);
    else hurtPlayer(1, s.x - s.vx);
    return true;
  }
  const victim = G.enemies.find((e) => overlaps(box, e));
  if (!victim) return false;
  if (s.kind === 'rocket') hitWith(s);
  else damageEnemy(victim, s.damage, Math.sign(s.vx) * 45, -20);
  return true;
}

function rocketTrail(s) {
  puff(pick(['fire1', 'fire2']), s.x - Math.sign(s.vx) * 6, s.y, -s.vx * 0.3, rand(-12, 12), 0.16, true);
  puff('smoke1', s.x - Math.sign(s.vx) * 9, s.y, 0, rand(-14, -4), 0.45);
}

function updateGrenade(s, dt) {
  s.life -= dt;
  s.vy += TUNE.gravity * 0.75 * dt;
  s.spin += s.vx * dt * 0.08;
  const vx = s.vx, vy = s.vy;
  moveBody(s, dt);
  if (s.hitWall) s.vx = -vx * s.bounce;
  if (s.onGround || s.hitHead) { s.vy = Math.abs(vy) > 40 ? -vy * s.bounce : 0; s.vx *= 0.85; }
  if ((s.hitWall || s.onGround) && Math.abs(vy) > 60) play('clank');
  if (Math.random() < 0.4) puff('smoke3', s.x, s.y - 5, 0, -15, 0.25);
  if (s.life > 0 && !G.enemies.some((e) => overlaps(s, e))) return s.y < G.room.h + 20;
  explode(s.x, s.y - 3, s.radius, { damage: s.damage });
  return false;
}

/** options: damage (to enemies), hurtsPlayer */
function explode(x, y, radius, options) {
  G.blasts.push({ x, y, radius, time: 0 });
  G.flashes.push({ x, y, frames: 5, glow: radius * 2 });
  scorch(x, y, radius);
  blastTiles(x, y, radius);
  blastBodies(x, y, radius, options);
  for (let i = 0; i < 9; i++) puff(pick(['fire1', 'fire2', 'fire3']), x, y, rand(-150, 150), rand(-170, 90), rand(0.2, 0.45), true);
  for (let i = 0; i < 6; i++) puff('smoke1', x + rand(-14, 14), y + rand(-14, 14), rand(-20, 20), rand(-45, -12), rand(0.5, 1));
  if (nearCamera(x, y, 60)) { addShake(radius / 8); addHitstop(TUNE.hitstopFrames); }
  play('explosion');
}

function blastTiles(x, y, radius) {
  const reach = Math.ceil(radius / TILE), cx = Math.floor(x / TILE), cy = Math.floor(y / TILE);
  for (let ty = cy - reach; ty <= cy + reach; ty++) {
    for (let tx = cx - reach; tx <= cx + reach; tx++) {
      const d = dist(x, y, tx * TILE + 8, ty * TILE + 8);
      if (d < radius) damageTile(tx, ty, d < radius * 0.65 ? 4 : 1.5);
    }
  }
}

function blastBodies(x, y, radius, options) {
  for (const e of [...G.enemies]) {
    if (dist(x, y, e.x, e.y - 7) < radius + 5) damageEnemy(e, options.damage, Math.sign(e.x - x) * 170, -150);
  }
  const p = G.player;
  if (G.mode !== 'play' || dist(x, y, p.x, p.y - 7) > radius) return;
  if (options.hurtsPlayer) hurtPlayer(1, x);
  else { p.vx += Math.sign(p.x - x) * 110; p.vy = Math.min(p.vy, -210); p.jumping = false; }   // own grenades: free lift
}

// ============================================================================
//  11. ENEMIES
// ============================================================================
function makeEnemy(letter, x, y) {
  const type = ENEMIES[letter];
  return {
    type, x, y, w: type.w, h: type.h, hp: type.hp, vx: 0, vy: 0, dir: -1, homeY: y,
    onGround: false, flash: 0, stun: 0, reload: 0, sees: 0, blastFuse: 0, walked: rand(0, 20), phase: rand(0, 6),
  };
}

function updateEnemies(dt) {
  for (const e of [...G.enemies]) {
    if (!nearCamera(e.x, e.y, 90)) continue;            // far away enemies sleep
    e.stun = Math.max(0, e.stun - dt);
    e.reload = Math.max(0, e.reload - dt);
    if (e.stun > 0) e.vx = approach(e.vx, 0, 260 * dt);
    else AI[e.type.ai](e, dt);
    if (e.type.ai !== 'flyer' || e.stun > 0) e.vy = Math.min(TUNE.maxFall, e.vy + TUNE.gravity * dt);
    e.walked += Math.abs(e.vx) * dt;
    moveBody(e, dt);
    if (e.y > G.room.h + 40) G.enemies.splice(G.enemies.indexOf(e), 1);
  }
}

/** Clear line of sight, checked every half tile. */
function canSee(e, heightDiff) {
  const p = G.player;
  if (G.mode !== 'play' || Math.abs(p.y - e.y) > heightDiff || Math.abs(p.x - e.x) > e.type.sight) return false;
  const steps = Math.ceil(dist(e.x, e.y, p.x, p.y) / 8);
  for (let i = 1; i < steps; i++) {
    if (solidAt(e.x + (p.x - e.x) * i / steps, e.y - 9 + (p.y - e.y) * i / steps)) return false;
  }
  return true;
}

const AI = {
  /** Patrol. On sight: stop, "!", shoot. */
  trooper(e, dt) {
    if (!canSee(e, 26)) { e.sees = 0; return patrol(e); }
    e.vx = 0;
    e.dir = Math.sign(G.player.x - e.x) || 1;
    if (e.sees === 0) play('alert');
    e.sees += dt;
    if (e.sees > e.type.reaction && e.reload <= 0) enemyShoot(e, e.dir, 0);
  },

  /** Sprint at the player, then beep and blow. */
  bomber(e, dt) {
    const p = G.player;
    if (e.blastFuse > 0) {
      e.vx = approach(e.vx, 0, 500 * dt);
      if ((e.blastFuse -= dt) <= 0) damageEnemy(e, 99, 0, 0);
      return;
    }
    if (!canSee(e, 40)) return patrol(e, 0.25);
    if (e.sees === 0) play('alert');
    e.sees += dt;
    e.dir = Math.sign(p.x - e.x) || 1;
    e.vx = approach(e.vx, e.dir * e.type.speed, 420 * dt);
    if (e.onGround && touchingWall(e) === e.dir) e.vy = -240;
    if (dist(e.x, e.y, p.x, p.y) < 20) e.blastFuse = 0.28;
  },

  /** Bob in the air, drift toward the player, aim shots. */
  flyer(e, dt) {
    const p = G.player, sees = canSee(e, 130);
    e.phase += dt * 3;
    e.vy = clamp((e.homeY - e.y) * 2, -60, 60) + Math.sin(e.phase) * 14;
    if (!sees) { e.sees = 0; e.vx = Math.cos(e.phase * 0.3) * 14; return; }
    e.dir = Math.sign(p.x - e.x) || 1;
    e.vx = approach(e.vx, Math.abs(p.x - e.x) > 70 ? e.dir * e.type.speed : 0, 90 * dt);
    e.sees += dt;
    if (e.sees < e.type.reaction || e.reload > 0) return;
    const d = dist(e.x, e.y, p.x, p.y);
    enemyShoot(e, (p.x - e.x) / d, (p.y - e.y) / d);
  },
};

function patrol(e, speedMult = 1) {
  const ahead = e.x + e.dir * (e.w / 2 + 3);
  if (e.onGround && (touchingWall(e) === e.dir || !solidAt(ahead, e.y + 3))) e.dir *= -1;
  e.vx = e.dir * e.type.speed * speedMult;
}

function enemyShoot(e, dirX, dirY) {
  const t = e.type;
  e.reload = t.reload;
  const x = e.x + dirX * 9, y = e.y - 7;
  G.shots.push({
    kind: t.shot, team: 'foe', sprite: t.shot === 'rocket' ? 'rocket' : 'foeBullet', x, y,
    vx: dirX * t.shotSpeed, vy: dirY * t.shotSpeed, life: 2.5, radius: t.blastRadius,
  });
  G.flashes.push({ sprite: 'muzzle2', x: x + dirX * 8, y, flip: dirX < 0, frames: 2, glow: 18 });
  play('foeShot');
}

function damageEnemy(e, amount, pushX, pushY) {
  if (e.hp <= 0) return;
  e.hp -= amount;
  e.flash = TUNE.flashFrames;
  const weight = e.type.hp > 5 ? 0.4 : 1;               // brutes barely budge
  e.vx = pushX * weight;
  e.vy = Math.min(e.vy, pushY * weight);
  e.stun = Math.max(e.stun, 0.12);
  splatter(e.x, e.y - 8, 2);
  play('hit');
  if (e.hp <= 0) killEnemy(e, pushX, pushY);
}

function killEnemy(e, pushX, pushY) {
  G.enemies.splice(G.enemies.indexOf(e), 1);
  gib(e.type.sprite + '_idle', e.x, e.y - 8, pushX, pushY - 60);
  addShake(1.5);
  addHitstop(e.type.hp > 5 ? 5 : 1);
  if (e.type.ai === 'bomber') explode(e.x, e.y - 7, e.type.blastRadius, { damage: 4, hurtsPlayer: true });
}

// ============================================================================
//  12. PODS AND GOAL
// ============================================================================
function updatePickups() {
  const p = G.player;
  G.pods = G.pods.filter((pod) => {
    if (!solidAt(pod.x, pod.y + 1) && pod.y < G.room.h + 40) pod.y += 3;       // floor blown away: it falls
    if (!overlaps(p, { x: pod.x, y: pod.y, w: 12, h: 16 })) return true;
    G.rescued++;
    p.hp = Math.min(TUNE.maxHp, p.hp + 1);
    spawnRubble('pod1', pod.x, pod.y - 8);
    swapBro(p);
    return false;
  });
  const g = G.goal;
  if (g && Math.abs(p.x - g.x) < 12 && Math.abs(p.y - g.y) < 30) reachGoal();
}

function reachGoal() {
  setMode('clear');
  G.shots = [];
  showBanner(G.roomIndex + 1 < ROOMS.length ? 'BRO OUT!' : 'TOTAL BRO!');
  play('win');
}

function nextRoom() {
  G.rescuedAtStart = G.rescued;
  if (G.roomIndex + 1 < ROOMS.length) loadRoom(G.roomIndex + 1);
  else setMode('win');
  updateMessage();
}

function newRun() {
  Object.assign(G, { rescued: 0, rescuedAtStart: 0, deaths: 0, runTime: 0 });
  loadRoom(0);
  updateMessage();
  showBanner(ROOMS[0].name);
}

// ============================================================================
//  13. PARTICLES AND DECALS
// ============================================================================
//  kinds: chunk (bounces, then sticks to the decal layer), puff, spark, ghost

function addParticle(q) {
  if (G.particles.length >= TUNE.maxParticles) G.particles.shift();
  G.particles.push({ vx: 0, vy: 0, rot: 0, vr: 0, age: 0, ...q });
}

/** A square piece cut out of a sprite, so debris has the right colors. */
function chunk(sprite, sx, sy, size, x, y, vx, vy) {
  addParticle({ kind: 'chunk', sprite, sx, sy, size, x, y, vx, vy, rot: rand(0, 6), vr: rand(-14, 14), life: rand(1.4, 2.6) });
}

function spawnRubble(sprite, x, y) {
  for (let i = 0; i < 9; i++) {
    const size = pick([2, 3, 3, 4, 5]);
    chunk(sprite, Math.floor(rand(1, 10)), Math.floor(rand(1, 10)), size, x + rand(-6, 6), y + rand(-6, 6), rand(-120, 120), rand(-190, 20));
  }
}

/** Cut a character into 4x4 pieces and throw them. */
function gib(sprite, x, y, pushX, pushY) {
  for (let sy = 0; sy < 16; sy += 4) {
    for (let sx = 2; sx < 14; sx += 4) {
      chunk(sprite, sx, sy, 4, x + sx - 8, y + sy - 8, pushX * rand(0.3, 1) + rand(-70, 70), pushY * rand(0.4, 1) + rand(-90, 10));
    }
  }
  splatter(x, y, 7);
}

function splatter(x, y, count) {
  for (let i = 0; i < count; i++) chunk('blood', 0, 0, 2, x, y, rand(-110, 110), rand(-150, 10));
}

function ejectShell(p, sprite) {
  chunk(sprite, 0, 0, BAKED[sprite].w, p.x + p.dir * 2, p.y - 9, -p.dir * rand(30, 80), rand(-150, -90));
}

function puff(sprite, x, y, vx, vy, life, glow = false) {
  addParticle({ kind: 'puff', sprite, x, y, vx, vy, life, glow });
}

function dust(x, y, count) {
  for (let i = 0; i < count; i++) puff('smoke2', x + rand(-4, 4), y - 2, rand(-45, 45), rand(-18, -4), rand(0.2, 0.4));
}

function sparks(x, y, count) {
  for (let i = 0; i < count; i++) puff('fire3', x, y, rand(-110, 110), rand(-110, 60), rand(0.1, 0.22), true);
}

/** Ring of fire puffs flying outward: swaps, flexes, cleared bullets. */
function burst(x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    puff('fire1', x, y, Math.cos(a) * 190, Math.sin(a) * 190, 0.22, true);
  }
}

function updateParticles(dt) {
  G.particles = G.particles.filter((q) => {
    q.age += dt;
    if (q.kind === 'chunk') return updateChunk(q, dt);
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 0.94;
    q.vy *= 0.94;
    return q.age < q.life;
  });
}

function updateChunk(q, dt) {
  q.vy += TUNE.gravity * 0.8 * dt;
  q.rot += q.vr * dt;
  const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
  if (solidAt(nx, q.y)) q.vx *= -0.5; else q.x = nx;
  if (!solidAt(q.x, ny)) { q.y = ny; return q.y < G.room.h + 20; }
  q.vx *= 0.6; q.vr *= 0.6;
  const resting = q.vy > 0 && q.vy < 70;
  q.vy *= -0.35;
  if (!resting) return true;
  if (solidAt(q.x, q.y)) return false;                  // stuck inside a block: drop it
  q.y = Math.ceil(q.y / TILE) * TILE - q.size / 2;      // lie flat on the floor
  q.rot = Math.round(q.rot / Math.PI) * Math.PI;
  drawChunk(G.room.decals.getContext('2d'), q);         // becomes part of the room
  return false;
}

function drawChunk(c, q) {
  const s = BAKED[q.sprite], h = Math.min(q.size, s.h);
  c.save();
  c.translate(Math.round(q.x), Math.round(q.y));
  c.rotate(q.rot);
  c.drawImage(s.normal, q.sx, q.sy, q.size, h, -q.size / 2, -h / 2, q.size, h);
  c.restore();
}

/** Soot only sticks where there already is a wall ('source-atop'). */
function scorch(x, y, radius) {
  const image = getScorch(Math.round(radius * 1.15));
  for (const layer of [G.room.back, G.room.terrain]) {
    const c = layer.getContext('2d');
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.6;
    c.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2));
    c.restore();
  }
}

function updateEffects(dt) {
  G.blasts = G.blasts.filter((b) => (b.time += dt) < 0.36);
  G.flashes = G.flashes.filter((f) => --f.frames > 0);
  G.shake = Math.max(0, G.shake * 0.88 - 0.05);
  G.screenFlash = Math.max(0, G.screenFlash - 1);
  for (const body of [G.player, ...G.enemies]) body.flash = Math.max(0, body.flash - 1);
}

// ============================================================================
//  14. CAMERA
// ============================================================================
function cameraTarget() {
  const p = G.player;
  return {
    x: clamp(p.x + p.dir * 34 - VIEW_W / 2, 0, Math.max(0, G.room.w - VIEW_W)),
    y: clamp(p.y - 8 - VIEW_H * 0.55, 0, Math.max(0, G.room.h - VIEW_H)),
  };
}

function snapCamera() { Object.assign(G.cam, cameraTarget()); }

function updateCamera() {
  if (G.mode !== 'play') return;
  const t = cameraTarget();
  G.cam.x += (t.x - G.cam.x) * 0.08;
  G.cam.y += (t.y - G.cam.y) * 0.12;
}

// ============================================================================
//  15. RENDERING
// ============================================================================
function render() {
  const shake = G.shake * TUNE.shake;
  const cx = Math.round(G.cam.x + rand(-shake, shake)), cy = Math.round(G.cam.y + rand(-shake, shake));
  drawBackdrop(cx, cy);
  ctx.save();
  ctx.translate(-cx, -cy);
  ctx.drawImage(G.room.back, 0, 0);
  drawGoal();
  ctx.drawImage(G.room.terrain, 0, 0);
  ctx.drawImage(G.room.decals, 0, 0);
  drawFuses();
  G.falling.forEach((f) => drawSprite(ctx, f.type.fills[0], f.x, f.y, { feet: true }));
  G.pods.forEach((pod) => drawSprite(ctx, G.time % 0.6 < 0.3 ? 'pod1' : 'pod2', pod.x, pod.y, { feet: true }));
  G.enemies.forEach(drawEnemy);
  drawPlayer(G.player);
  G.shots.forEach(drawShot);
  drawParticles();
  drawLights();
  ctx.restore();
  if (G.screenFlash > 0) drawScreenFlash();
}

function drawBackdrop(cx, cy) {
  const r = G.room, drop = (r.h - VIEW_H - cy);
  ctx.drawImage(r.sky, 0, 0);
  drawLooped(r.farHills, cx * 0.2, VIEW_H - 130 + drop * 0.15);
  drawLooped(r.nearHills, cx * 0.45, VIEW_H - 80 + drop * 0.35);
}

function drawLooped(image, scroll, y) {
  const offset = -Math.floor(((scroll % image.width) + image.width) % image.width);
  for (let x = offset; x < VIEW_W; x += image.width) ctx.drawImage(image, x, Math.round(y));
}

/** Barrels blink white while their fuse burns. */
function drawFuses() {
  for (const f of G.fuses) {
    if (f.kind !== 'blast' || Math.floor(f.time * 30) % 2) continue;
    drawSprite(ctx, 'barrel', f.tx * TILE + 8, (f.ty + 1) * TILE, { feet: true, white: true });
  }
}

/** Run frames are picked by distance walked, so feet match the speed. */
function poseFor(sprite, body, distance) {
  if (!body.onGround) return sprite + '_jump';
  if (Math.abs(body.vx) < 8) return sprite + '_idle';
  return sprite + (Math.floor(distance / 9) % 2 ? '_run1' : '_run2');
}

function drawPlayer(p) {
  if (G.mode === 'dead' || G.mode === 'clear' || G.mode === 'win') return;
  const white = p.flash > 0;
  if (!white && p.invuln > 0 && Math.floor(G.time * 24) % 2) return;       // blink while safe
  const flip = (p.wallDir ? -p.wallDir : p.dir) < 0;
  const pose = p.taunt > 0 ? p.bro.sprite + '_flex' : poseFor(p.bro.sprite, p, p.runDistance);
  drawSprite(ctx, pose, p.x, p.y, { feet: true, flip, white, sx: p.sx, sy: p.sy });
  if (p.slash > 0) drawSprite(ctx, 'slash', p.x + p.dir * 14, p.y - 7, { flip: p.dir < 0, white });
  else if (p.taunt <= 0) drawHeldWeapon(p.bro.weapon, p.x, p.y, flip, p.kick, white);
}

function drawHeldWeapon(weapon, x, y, flip, kick, white) {
  const dir = flip ? -1 : 1;
  const lift = weapon === 'w_katana' ? 9 : 5;
  drawSprite(ctx, weapon, x + dir * (5 - kick), y - lift, { flip, white });
}

function drawEnemy(e) {
  const t = e.type, flip = e.dir < 0, blink = e.blastFuse > 0 && Math.floor(G.time * 24) % 2;
  const white = e.flash > 0 || !!blink;
  const pose = t.ai === 'flyer' ? t.sprite + (Math.floor(G.time * 16) % 2 ? '_idle' : '_run1') : poseFor(t.sprite, e, e.walked);
  drawSprite(ctx, pose, e.x, e.y, { feet: true, flip, white });
  if (t.weapon) drawHeldWeapon(t.weapon, e.x, e.y, flip, 0, white);
  if (e.sees > 0 && e.sees < 0.5) drawSprite(ctx, 'alert', e.x, e.y - 22);
}

function drawShot(s) {
  const flip = s.vx < 0;
  const rot = s.kind === 'grenade' ? s.spin : s.sprite === 'foeBullet' ? 0 : Math.atan2(s.vy, Math.abs(s.vx)) * (flip ? -1 : 1);
  drawSprite(ctx, s.sprite, s.x, s.kind === 'grenade' ? s.y - 3 : s.y, { flip, rot });
}

function drawParticles() {
  for (const q of G.particles) {
    if (q.kind === 'chunk') drawChunk(ctx, q);
    else if (q.kind === 'ghost') drawSprite(ctx, q.sprite, q.x, q.y, { feet: true, flip: q.flip, white: true, alpha: 0.5 * (1 - q.age / q.life) });
    else if (!q.glow) drawSprite(ctx, smokeStage(q), q.x, q.y);
  }
}

/** Smoke thins out as it ages: smoke1 -> smoke2 -> smoke3. */
function smokeStage(q) {
  const first = Number(q.sprite.slice(-1));
  return 'smoke' + Math.min(3, first + Math.floor(q.age / q.life * (4 - first)));
}

/** Everything bright. Additive blending makes overlapping fire go white-hot. */
function drawLights() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const f of G.flashes) {
    drawGlow(f.x, f.y, Math.round(f.glow), 'O', 0.3);
    if (f.sprite) drawSprite(ctx, f.sprite, f.x, f.y, { flip: f.flip });
  }
  for (const s of G.shots) {
    if (s.kind !== 'grenade') drawGlow(s.x, s.y, s.kind === 'rocket' ? 16 : 9, s.team === 'foe' ? 'R' : 'O', 0.3);
  }
  for (const q of G.particles) if (q.glow) drawSprite(ctx, q.age > q.life * 0.6 ? 'fire3' : q.sprite, q.x, q.y);
  G.blasts.forEach(drawBlast);
  ctx.restore();
}

function drawGlow(x, y, radius, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.drawImage(getGlow(radius, color), Math.round(x - radius), Math.round(y - radius));
  ctx.globalAlpha = 1;
}

function drawBlast(b) {
  const frames = getBlastFrames(b.radius);
  const image = frames[Math.min(BLAST_FRAMES - 1, Math.floor(b.time / 0.36 * BLAST_FRAMES))];
  ctx.drawImage(image, Math.round(b.x - image.width / 2), Math.round(b.y - image.height / 2));
}

/** Flag, and the chopper that hovers over it and flies off when you win. */
function drawGoal() {
  const g = G.goal;
  if (!g) return;
  const y = g.y - 62 + Math.sin(G.time * 3) * 2 - g.lift, x = g.x + g.lift * 0.6;
  drawSprite(ctx, G.time % 0.4 < 0.2 ? 'flag1' : 'flag2', g.x, g.y, { feet: true });
  drawSprite(ctx, 'chopper', x, y);
  drawSprite(ctx, Math.floor(G.time * 20) % 2 ? 'rotor1' : 'rotor2', x + 4, y - 11);
  if (G.mode === 'clear') drawSprite(ctx, G.player.bro.sprite + '_flex', x + 2, y + 5, { feet: true });
}

function drawScreenFlash() {
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff8e0';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = 1;
}

// ============================================================================
//  16. HUD (plain HTML on top of the canvas)
// ============================================================================
function updateHud() {
  const p = G.player;
  setText('broName', p.bro.name);
  setText('info', `ROOM ${G.roomIndex + 1}/${ROOMS.length}  BROS ${G.rescued}`);
  $('cycleFill').style.transform = `scaleX(${clamp(p.cycle / TUNE.cycleSeconds, 0, 1)})`;
  $('cycleFill').classList.toggle('hot', p.cycle < 3);
  const key = p.bro.name + p.hp;
  if (key === updateHud.last) return;                   // redraw icons only when they change
  updateHud.last = key;
  drawIcon($('portrait'), [p.bro.sprite + '_idle']);
  drawIcon($('hearts'), Array.from({ length: TUNE.maxHp }, (_, i) => (i < p.hp ? 'heart' : 'heartEmpty')));
}

function setText(id, text) { if ($(id).textContent !== text) $(id).textContent = text; }

function drawIcon(canvas, sprites) {
  const s = BAKED[sprites[0]];
  canvas.width = sprites.length * (s.w + 2) - 2;        // also clears it
  canvas.height = s.h;
  sprites.forEach((name, i) => canvas.getContext('2d').drawImage(BAKED[name].normal, i * (s.w + 2), 0));
}

function showBanner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.remove('show');
  void el.offsetWidth;                                  // restarts the CSS animation
  el.classList.add('show');
}

function updateMessage() {
  const el = $('message');
  el.hidden = G.mode !== 'title' && G.mode !== 'win';
  if (G.mode === 'title') {
    el.innerHTML = '<b>BRO-CYCLE</b>\nEvery pod, every 12 seconds: new Bro.\n\nA/D or arrows: move    W / Space / Up: jump\nJ / Z / left click: fire    K / X / right click: flex\nR: restart room    M: mute\n\nPress jump or fire';
  }
  if (G.mode === 'win') {
    el.innerHTML = `<b>TOTAL BRO</b>\nTime ${G.runTime.toFixed(1)}s    Bros rescued ${G.rescued}    Deaths ${G.deaths}\n\nPress jump or fire to go again`;
  }
}

// ============================================================================
//  17. MAIN LOOP
// ============================================================================
/** One fixed 1/60 s step. */
function tick() {
  if (G.hitstop > 0) { G.hitstop--; return; }           // frozen: key presses are kept for later
  G.modeTime += STEP;
  G.time += STEP;
  if (MODES[G.mode]) MODES[G.mode]();
  if (G.mode === 'title') { clearPressed(); return; }
  updateFuses(STEP);
  updateFalling(STEP);
  updateParticles(STEP);
  updateEffects(STEP);
  updateCamera();
  clearPressed();
}

function clearPressed() { for (const a in pressed) pressed[a] = false; }

const MODES = {
  title() { if (pressed.jump || pressed.fire) newRun(); },

  play() {
    if (pressed.restart) return loadRoom(G.roomIndex);
    G.runTime += STEP;
    updatePlayer(G.player, STEP);
    updateEnemies(STEP);
    updateShots(STEP);
    if (G.mode === 'play') updatePickups();
  },

  dead() {
    updateEnemies(STEP);
    updateShots(STEP);
    if (pressed.restart || G.modeTime > 0.9) loadRoom(G.roomIndex);
  },

  clear() {
    G.goal.lift += G.modeTime * 3.2;
    if (G.modeTime > 1.7) nextRoom();
  },

  win() { if (G.modeTime > 0.8 && (pressed.jump || pressed.fire)) newRun(); },
};

let lastTime = 0, leftover = 0;

function frame(now) {
  leftover += Math.min(0.1, (now - lastTime) / 1000);   // a hidden tab never causes a huge jump
  lastTime = now;
  while (leftover >= STEP) { tick(); leftover -= STEP; }
  render();
  updateHud();
  requestAnimationFrame(frame);
}

/** Build the big explosion images up front, so the first blast does not stutter. */
function warmUpEffects() {
  const radii = [TUNE.barrelRadius, ...BROS.map((b) => b.blastRadius), ...Object.values(ENEMIES).map((e) => e.blastRadius)];
  for (const r of radii.filter(Boolean)) {
    getBlastFrames(r);
    getScorch(Math.round(r * 1.15));
    getGlow(r * 2, 'O');
  }
}

function start() {
  warmUpEffects();
  bindInput();
  resize();
  addEventListener('resize', resize);
  loadRoom(0);
  setMode('title');
  updateMessage();
  requestAnimationFrame(frame);
}

start();
