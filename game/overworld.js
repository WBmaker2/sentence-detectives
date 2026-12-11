// Top-down RPG town for Sentence Detectives.
// The town is a view layer: the case rules and the headless environment stay in rules.js.
(() => {
  const TILE = 16;
  const VIEW_W = 320;
  const VIEW_H = 180;
  const MAP_W = 40;
  const MAP_H = 30;
  const SPEED = 54;
  const INTERACT = 28;

  const C = {
    grass: '#b9c9a4', grass2: '#a9bd93', grass3: '#c7d4b2',
    path: '#e5d2a5', path2: '#d7c08f', path3: '#cbb27f',
    water: '#86abad', water2: '#a9c7c4',
    ink: '#382d31', ink2: '#57474b',
    paper: '#fbf1d8', paper2: '#efd9b4', paper3: '#e3c79a',
    red: '#a1432f', teal: '#2f5d5a', teal2: '#5f8c83',
    mustard: '#d9a441', mustard2: '#efc46c', moss: '#4f6555',
    night: '#26242e', night2: '#343242', skin: '#f1c9a5',
    grey: '#9aa7a3', grey2: '#c7cfc9', brown: '#8a5a3b'
  };

  const CHAPTERS = {
    1: {
      buildings: [
        { key: 'fishshop', x: 4, y: 4, w: 8, h: 5, roof: C.red, icon: 'fish' },
        { key: 'school', x: 16, y: 4, w: 8, h: 5, roof: C.mustard, icon: 'school' },
        { key: 'stationery', x: 28, y: 4, w: 8, h: 5, roof: C.teal, icon: 'umbrella' },
        { key: 'library', x: 4, y: 20, w: 8, h: 5, roof: C.teal, icon: 'book' }
      ],
      locations: [
        { caseId: 'case-01-fish', building: 'fishshop', door: { x: 8, y: 9 }, npc: { x: 10, y: 10 }, npcKind: 'shopkeeper', speakerKey: 'noun.shopkeeper' },
        { caseId: 'case-02-umbrella', building: 'stationery', door: { x: 32, y: 9 }, npc: { x: 30, y: 10 }, npcKind: 'owner', speakerKey: 'noun.owner' },
        { caseId: 'case-03-picnic', building: 'school', door: { x: 20, y: 9 }, npc: { x: 22, y: 10 }, npcKind: 'teacher', speakerKey: 'noun.teacher' },
        { caseId: 'case-04-promise', building: 'library', door: { x: 8, y: 25 }, npc: { x: 10, y: 25 }, npcKind: 'librarian', speakerKey: 'noun.librarian' },
        { caseId: 'case-05-library', building: 'library', door: { x: 8, y: 25 }, npc: { x: 6, y: 25 }, npcKind: 'librarian', speakerKey: 'noun.librarian', night: true }
      ],
      ambient: [
        { kind: 'cat', x: 12, y: 11 },
        { kind: 'magpie', x: 30, y: 23 }
      ]
    },
    2: {
      buildings: [
        { key: 'newsroom', x: 4, y: 4, w: 8, h: 5, roof: C.red, icon: 'newspaper' },
        { key: 'school', x: 16, y: 4, w: 8, h: 5, roof: C.moss, icon: 'school' },
        { key: 'stationery', x: 28, y: 4, w: 8, h: 5, roof: C.teal, icon: 'pencil' },
        { key: 'library', x: 4, y: 20, w: 8, h: 5, roof: C.teal, icon: 'book' },
        { key: 'postoffice', x: 28, y: 20, w: 8, h: 5, roof: C.mustard, icon: 'envelope' }
      ],
      locations: [
        { caseId: 'case-06-newspaper', building: 'newsroom', door: { x: 8, y: 9 }, npc: { x: 10, y: 10 }, npcKind: 'editor', speakerKey: 'noun.editor' },
        { caseId: 'case-07-call', building: 'stationery', door: { x: 32, y: 9 }, npc: { x: 30, y: 10 }, npcKind: 'witness', speakerKey: 'noun.witness' },
        { caseId: 'case-08-letter', building: 'postoffice', door: { x: 32, y: 25 }, npc: { x: 30, y: 25 }, npcKind: 'postman', speakerKey: 'noun.postman' }
      ],
      ambient: [
        { kind: 'cat', x: 12, y: 23 },
        { kind: 'magpie', x: 24, y: 12 }
      ]
    }
  };

  const state = {
    open: false,
    chapter: 1,
    builtChapter: 0,
    t: (key) => key,
    lang: 'ko-KR',
    reduced: false,
    blocked: () => false,
    announce: () => {},
    onEnterCase: () => {},
    activeId: '',
    lessonGate: false,
    solved: new Set(),
    casesById: {},
    spawnId: '',
    grid: [],
    buildings: [],
    locations: [],
    ambient: [],
    player: { x: 160, y: 240, dir: 'down', moving: false, anim: 0 },
    keys: { up: false, down: false, left: false, right: false },
    dialogue: null,
    nearest: null,
    announceKey: '',
    hudSig: '',
    cam: { x: 0, y: 0 },
    stepTimer: 0,
    raf: 0,
    last: 0,
    rainTime: 0,
    refs: null
  };

  function q(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function tileOf(px) { return Math.floor(px / TILE); }
  function centerOf(tile) { return tile * TILE + TILE / 2; }

  function initRefs() {
    if (state.refs) return state.refs;
    state.refs = {
      layer: q('town-layer'),
      canvas: q('town-canvas'),
      chapter: q('town-chapter'),
      objective: q('town-objective'),
      hint: q('town-hint'),
      interact: q('town-interact'),
      caseBtn: q('town-case-btn'),
      dialogue: q('town-dialogue'),
      speaker: q('town-dialogue-speaker'),
      text: q('town-dialogue-text'),
      next: q('town-dialogue-next'),
      close: q('town-dialogue-close'),
      action: q('town-dialogue-action'),
      dpad: Array.from(document.querySelectorAll('[data-town-dir]'))
    };
    const refs = state.refs;
    refs.ctx = refs.canvas.getContext('2d');
    refs.ctx.imageSmoothingEnabled = false;
    refs.interact.addEventListener('click', interact);
    refs.next.addEventListener('click', advanceDialogue);
    refs.close.addEventListener('click', closeDialogue);
    refs.action.addEventListener('click', runDialogueAction);
    refs.canvas.addEventListener('pointerdown', () => refs.canvas.focus({ preventScroll: true }));
    for (const button of refs.dpad) {
      const dir = button.getAttribute('data-town-dir');
      const down = (event) => {
        event.preventDefault();
        if (state.dialogue || state.blocked()) return;
        state.keys[dir] = true;
        button.classList.add('held');
      };
      const up = (event) => {
        event.preventDefault();
        state.keys[dir] = false;
        button.classList.remove('held');
      };
      button.addEventListener('pointerdown', down);
      button.addEventListener('pointerup', up);
      button.addEventListener('pointerleave', up);
      button.addEventListener('pointercancel', up);
      button.addEventListener('click', (event) => {
        // Keyboard / assistive-technology activation has detail 0; give it a short step.
        if (event.detail !== 0 || state.dialogue || state.blocked()) return;
        state.keys[dir] = true;
        setTimeout(() => { state.keys[dir] = false; }, 160);
      });
    }
    return refs;
  }

  function resetKeys() {
    state.keys = { up: false, down: false, left: false, right: false };
    for (const button of state.refs?.dpad || []) button.classList.remove('held');
  }

  function buildMap(chapter) {
    const grid = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));
    const set = (x, y, value) => {
      if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) grid[y][x] = value;
    };
    // Main paths and the town loop.
    for (let x = 2; x <= 37; x += 1) set(x, 15, 1);
    for (let y = 9; y <= 27; y += 1) set(20, y, 1);
    for (let y = 9; y <= 25; y += 1) {
      set(8, y, 1);
      set(32, y, 1);
    }
    for (let x = 8; x <= 32; x += 1) {
      set(x, 9, 1);
      set(x, 25, 1);
    }
    for (let x = 18; x <= 22; x += 1) for (let y = 13; y <= 17; y += 1) set(x, y, 1);

    // Pond.
    for (let x = 34; x <= 37; x += 1) for (let y = 12; y <= 14; y += 1) set(x, y, 2);

    const data = CHAPTERS[chapter];
    for (const b of data.buildings) {
      for (let x = b.x; x < b.x + b.w; x += 1) for (let y = b.y; y < b.y + b.h; y += 1) set(x, y, 3);
    }
    for (const loc of data.locations) set(loc.door.x, loc.door.y, 1);

    // Trees on grass only, deterministic.
    const treeSpots = [
      [2, 3], [3, 3], [12, 3], [24, 3], [36, 3], [37, 3],
      [2, 12], [3, 12], [12, 12], [24, 12], [36, 12], [37, 12],
      [2, 18], [3, 18], [12, 18], [24, 18], [36, 18], [37, 18],
      [2, 27], [3, 27], [12, 27], [24, 27], [36, 27], [37, 27],
      [14, 22], [26, 22], [14, 6], [26, 6]
    ];
    for (const [x, y] of treeSpots) if (grid[y] && grid[y][x] === 0) grid[y][x] = 4;
    // A few flowers / tufts are drawn from grass, not colliding.

    state.grid = grid;
    state.buildings = data.buildings;
    state.locations = data.locations;
    state.ambient = data.ambient;
    state.builtChapter = chapter;
  }

  function tileAt(x, y) {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 3;
    return state.grid[y][x];
  }
  function solidTile(x, y) {
    const tile = tileAt(x, y);
    return tile === 2 || tile === 3 || tile === 4 || tile === 5;
  }
  function canStand(px, py) {
    const half = 5;
    const points = [
      [px - half, py - 3], [px + half, py - 3],
      [px - half, py + 3], [px + half, py + 3]
    ];
    for (const [x, y] of points) if (solidTile(tileOf(x), tileOf(y))) return false;
    return px > 10 && py > 10 && px < MAP_W * TILE - 10 && py < MAP_H * TILE - 10;
  }
  function spawnFor(id) {
    const loc = state.locations.find((entry) => entry.caseId === id) ||
      state.locations.find((entry) => entry.caseId === state.activeId);
    if (!loc) return { x: centerOf(20), y: centerOf(18) };
    const candidates = [
      { x: loc.door.x, y: loc.door.y + 1 },
      { x: loc.door.x + 1, y: loc.door.y },
      { x: loc.door.x - 1, y: loc.door.y },
      { x: loc.door.x, y: loc.door.y - 1 },
      { x: loc.door.x + 1, y: loc.door.y + 1 }
    ];
    for (const tile of candidates) {
      const px = centerOf(tile.x);
      const py = centerOf(tile.y);
      if (canStand(px, py)) return { x: px, y: py };
    }
    return { x: centerOf(loc.door.x), y: centerOf(loc.door.y) };
  }

  function locationDistance(loc) {
    const px = state.player.x;
    const py = state.player.y;
    const doorX = centerOf(loc.door.x);
    const doorY = centerOf(loc.door.y);
    const npcX = centerOf(loc.npc.x);
    const npcY = centerOf(loc.npc.y);
    const door = Math.hypot(px - doorX, py - doorY);
    const npc = Math.hypot(px - npcX, py - npcY);
    if (npc <= INTERACT) return { kind: 'case', loc, target: 'npc', distance: npc };
    if (door <= INTERACT) return { kind: 'case', loc, target: 'door', distance: door };
    return null;
  }

  function computeNearest() {
    let best = null;
    const activeLoc = state.locations.find((loc) => loc.caseId === state.activeId && !state.solved.has(loc.caseId));
    const activeFound = activeLoc ? locationDistance(activeLoc) : null;
    if (activeFound) best = activeFound;
    for (const loc of state.locations) {
      if (activeLoc && loc.caseId === activeLoc.caseId) continue;
      const found = locationDistance(loc);
      if (found && (!best || found.distance < best.distance - 2)) best = found;
    }
    for (const npc of state.ambient) {
      const distance = Math.hypot(state.player.x - centerOf(npc.x), state.player.y - centerOf(npc.y));
      if (distance <= INTERACT && (!best || distance < best.distance - 2)) best = { kind: 'ambient', npc, distance };
    }
    return best;
  }

  function nearestLabel(nearest) {
    if (!nearest) return '';
    if (nearest.kind === 'ambient') return state.t('noun.' + nearest.npc.kind);
    return state.t(nearest.loc.caseId === 'case-05-library' ? 'case5.map' : (state.casesById[nearest.loc.caseId]?.placeKey || nearest.loc.caseId));
  }

  function updateHud() {
    const refs = state.refs;
    if (!refs) return;
    const nearestNow = state.nearest;
    const nearestKey = nearestNow
      ? nearestNow.kind + ':' + (nearestNow.kind === 'ambient' ? nearestNow.npc.kind : nearestNow.loc.caseId) + ':' + (nearestNow.target || '')
      : '';
    // Include a translated string so a late locale load refreshes the HUD.
    const chapterText = state.t(state.chapter === 2 ? 'town.chapter2' : 'town.chapter1');
    const sig = [chapterText, state.activeId, state.lessonGate ? 1 : 0, nearestKey, state.dialogue ? 1 : 0].join('|');
    if (sig === state.hudSig) return;
    state.hudSig = sig;
    const active = state.casesById[state.activeId];
    refs.chapter.textContent = chapterText;
    refs.objective.textContent = state.lessonGate
      ? state.t('lesson.title')
      : active
        ? state.t('town.objective', { title: state.t(active.titleKey) })
        : state.t('town.objectiveAll');
    refs.hint.textContent = state.lessonGate ? state.t('map.lessonHint') : state.t('town.moveHint');
    refs.canvas.setAttribute('aria-label', state.t('aria.townCanvas'));
    const nearest = state.nearest;
    if (nearest) {
      const name = nearestLabel(nearest);
      refs.announceKey = nearest.kind === 'case' && nearest.loc.caseId === state.activeId
        ? 'enter:' + nearest.loc.caseId
        : 'near:' + nearest.kind + ':' + (nearest.kind === 'ambient' ? nearest.npc.kind : nearest.loc.caseId);
      if (state.announceKey !== refs.announceKey) {
        state.announceKey = refs.announceKey;
        state.announce(nearest.kind === 'case' && nearest.loc.caseId === state.activeId
          ? state.t('aria.townEnter')
          : state.t('aria.townNear', { name }));
      }
    } else {
      refs.announceKey = '';
    }
    refs.interact.disabled = !nearest;
    refs.interact.textContent = nearest && nearest.kind === 'case' && nearest.loc.caseId === state.activeId
      ? state.t('town.openCase')
      : state.t('town.interact');
    refs.caseBtn.disabled = !active;
    refs.caseBtn.setAttribute('data-ga-action', state.lessonGate ? 'enter-lesson' : 'enter-case');
    refs.caseBtn.textContent = state.lessonGate
      ? state.t('map.lesson')
      : active
        ? state.t('town.caseAction', { title: state.t(active.titleKey) })
        : state.t('town.openCase');
    refs.next.textContent = state.t('town.next');
    refs.close.textContent = state.t('town.close');
    for (const button of refs.dpad) {
      const dir = button.getAttribute('data-town-dir');
      button.setAttribute('aria-label', state.t('town.dir.' + dir));
    }
  }

  function open(config) {
    initRefs();
    const wasOpen = state.open;
    state.t = config.t;
    state.lang = config.lang || 'ko-KR';
    state.reduced = Boolean(config.reducedMotion);
    state.blocked = config.blocked || (() => false);
    state.announce = config.announce || (() => {});
    state.onEnterCase = config.onEnterCase || (() => {});
    state.chapter = config.chapter || 1;
    state.activeId = config.activeId || '';
    state.lessonGate = Boolean(config.lessonGate);
    state.solved = new Set(config.solved || []);
    state.casesById = Object.fromEntries((config.cases || []).map((entry) => [entry.id, entry]));
    state.spawnId = config.spawnId || state.activeId;

    if (!wasOpen || state.builtChapter !== state.chapter) {
      buildMap(state.chapter);
      const spawn = spawnFor(state.spawnId);
      state.player = { x: spawn.x, y: spawn.y, dir: 'down', moving: false, anim: 0 };
      state.cam = {
        x: clamp(spawn.x - VIEW_W / 2, 0, MAP_W * TILE - VIEW_W),
        y: clamp(spawn.y - VIEW_H / 2, 0, MAP_H * TILE - VIEW_H)
      };
      state.stepTimer = 0;
      state.dialogue = null;
      state.refs.dialogue.hidden = true;
    }
    state.nearest = computeNearest();
    state.hudSig = '';
    const refs = state.refs;
    refs.layer.hidden = false;
    updateHud();
    if (!wasOpen) {
      state.open = true;
      state.last = performance.now();
      state.rainTime = 0;
      refs.canvas.focus({ preventScroll: true });
      state.raf = requestAnimationFrame(frame);
    }
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    resetKeys();
    closeDialogue();
    if (state.refs) state.refs.layer.hidden = true;
  }

  function frame(now) {
    if (!state.open) return;
    const dt = Math.min(0.05, Math.max(0, (now - state.last) / 1000));
    state.last = now;
    update(dt);
    draw(now / 1000);
    state.raf = requestAnimationFrame(frame);
  }

  function update(dt) {
    const refs = state.refs;
    if (!refs) return;
    const blocked = state.blocked();
    let dx = 0;
    let dy = 0;
    if (!state.dialogue && !blocked) {
      if (state.keys.left) dx -= 1;
      if (state.keys.right) dx += 1;
      if (state.keys.up) dy -= 1;
      if (state.keys.down) dy += 1;
    }
    if (dx || dy) {
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      const nx = state.player.x + dx * SPEED * dt;
      const ny = state.player.y + dy * SPEED * dt;
      if (canStand(nx, state.player.y)) state.player.x = nx;
      if (canStand(state.player.x, ny)) state.player.y = ny;
      state.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      state.player.moving = true;
      state.player.anim += dt;
      state.stepTimer += dt;
      if (state.stepTimer >= 0.28) {
        state.stepTimer = 0;
        window.SDAudio?.play?.('step');
      }
    } else {
      state.player.moving = false;
      state.player.anim = 0;
      state.stepTimer = 0;
    }
    state.nearest = computeNearest();
    updateHud();
    state.rainTime += dt;
  }

  // ---------- drawing ----------
  function draw(now) {
    const refs = state.refs;
    if (!refs) return;
    const ctx = refs.ctx;
    const targetX = clamp(state.player.x - VIEW_W / 2, 0, MAP_W * TILE - VIEW_W);
    const targetY = clamp(state.player.y - VIEW_H / 2, 0, MAP_H * TILE - VIEW_H);
    if (state.reduced) {
      state.cam.x = targetX;
      state.cam.y = targetY;
    } else {
      state.cam.x += (targetX - state.cam.x) * 0.2;
      state.cam.y += (targetY - state.cam.y) * 0.2;
    }
    const camX = clamp(Math.round(state.cam.x), 0, MAP_W * TILE - VIEW_W);
    const camY = clamp(Math.round(state.cam.y), 0, MAP_H * TILE - VIEW_H);
    state.cam = { x: camX, y: camY };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    ctx.translate(-camX, -camY);
    drawGround(ctx, camX, camY);
    drawPuddles(ctx);
    const drawables = [];
    for (const building of state.buildings) {
      drawables.push({ y: (building.y + building.h) * TILE, draw: () => drawBuilding(ctx, building) });
    }
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        if (state.grid[y][x] !== 4) continue;
        drawables.push({ y: y * TILE + 12, draw: () => drawTree(ctx, x, y) });
      }
    }
    for (const npc of state.ambient) {
      drawables.push({ y: centerOf(npc.y) + 8, draw: () => drawAmbient(ctx, npc, now) });
    }
    for (const loc of state.locations) {
      drawables.push({ y: centerOf(loc.npc.y) + 8, draw: () => drawNpc(ctx, loc, now) });
    }
    drawables.push({ y: state.player.y + 8, draw: () => drawPlayer(ctx, now) });
    drawables.sort((a, b) => a.y - b.y);
    for (const entry of drawables) entry.draw();
    drawMarkers(ctx, now);
    ctx.restore();
    if (state.activeId === 'case-05-library' && state.chapter === 1) {
      ctx.fillStyle = 'rgba(38,36,46,.38)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      drawMoon(ctx, now);
    }
    drawActivePointer(ctx);
    drawRain(ctx, now);
  }

  function drawGround(ctx, camX, camY) {
    const x0 = Math.max(0, Math.floor(camX / TILE));
    const y0 = Math.max(0, Math.floor(camY / TILE));
    const x1 = Math.min(MAP_W, Math.ceil((camX + VIEW_W) / TILE) + 1);
    const y1 = Math.min(MAP_H, Math.ceil((camY + VIEW_H) / TILE) + 1);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const tile = state.grid[y][x];
        const px = x * TILE;
        const py = y * TILE;
        ctx.fillStyle = (x + y) % 2 ? C.grass : C.grass2;
        ctx.fillRect(px, py, TILE, TILE);
        if (tile === 1) {
          ctx.fillStyle = (x + y) % 3 ? C.path : C.path2;
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = C.path3;
          ctx.fillRect(px + 3, py + 5, 3, 2);
          ctx.fillRect(px + 10, py + 11, 2, 2);
        } else if (tile === 2) {
          ctx.fillStyle = C.water;
          ctx.fillRect(px, py, TILE, TILE);
          ctx.strokeStyle = C.water2;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + 3, py + 6);
          ctx.quadraticCurveTo(px + 8, py + 3, px + 13, py + 6);
          ctx.stroke();
        } else if (tile === 4) {
          // Grass under a tree; the tree is drawn as a sorted object.
          ctx.fillStyle = C.grass2;
          ctx.fillRect(px, py, TILE, TILE);
        } else if (tile === 0 && (x * 7 + y * 11) % 17 === 0) {
          ctx.fillStyle = C.grass3;
          ctx.fillRect(px + 4, py + 6, 2, 4);
          ctx.fillRect(px + 7, py + 4, 2, 6);
        }
      }
    }
  }

  function drawPuddles(ctx) {
    const puddles = [[18, 15], [31, 15], [9, 22], [20, 26]];
    ctx.fillStyle = 'rgba(134,171,173,.35)';
    for (const [x, y] of puddles) {
      ctx.beginPath();
      ctx.ellipse(centerOf(x), centerOf(y), 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBuilding(ctx, b) {
    const x = b.x * TILE;
    const y = b.y * TILE;
    const w = b.w * TILE;
    const h = b.h * TILE;
    ctx.save();
    ctx.fillStyle = 'rgba(56,45,49,.18)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 2, w * 0.48, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.paper2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.fillRect(x + 4, y + 26, w - 8, h - 26);
    ctx.strokeRect(x + 4, y + 26, w - 8, h - 26);
    // Roof.
    ctx.fillStyle = b.roof;
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 28);
    ctx.lineTo(x + w / 2, y + 3);
    ctx.lineTo(x + w + 2, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Door.
    const doorW = 18;
    const doorH = 24;
    ctx.fillStyle = b.night ? C.night2 : C.brown;
    ctx.fillRect(x + w / 2 - doorW / 2, y + h - doorH - 1, doorW, doorH);
    ctx.strokeRect(x + w / 2 - doorW / 2, y + h - doorH - 1, doorW, doorH);
    ctx.fillStyle = C.mustard2;
    ctx.fillRect(x + w / 2 + 4, y + h - 15, 3, 3);
    // Windows.
    ctx.fillStyle = b.night ? C.mustard2 : C.paper;
    for (const wx of [x + 16, x + w - 28]) {
      ctx.fillRect(wx, y + 36, 12, 12);
      ctx.strokeRect(wx, y + 36, 12, 12);
    }
    // Sign with a simple icon (no canvas text, so locales never clip).
    ctx.fillStyle = C.paper;
    ctx.fillRect(x + w / 2 - 20, y + h - 42, 40, 16);
    ctx.strokeRect(x + w / 2 - 20, y + h - 42, 40, 16);
    drawIcon(ctx, b.icon, x + w / 2, y + h - 34, b.roof);
    ctx.restore();
  }

  function drawIcon(ctx, icon, x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = color;
    if (icon === 'fish') {
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-13, -5); ctx.lineTo(-13, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (icon === 'umbrella') {
      ctx.beginPath(); ctx.arc(0, 1, 9, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 8); ctx.stroke();
    } else if (icon === 'school') {
      ctx.fillRect(-10, -5, 20, 11); ctx.strokeRect(-10, -5, 20, 11);
      ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(0, -12); ctx.lineTo(12, -5); ctx.stroke();
    } else if (icon === 'book') {
      ctx.fillRect(-9, -7, 8, 14); ctx.strokeRect(-9, -7, 8, 14);
      ctx.fillRect(1, -7, 8, 14); ctx.strokeRect(1, -7, 8, 14);
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
    } else if (icon === 'newspaper') {
      ctx.fillRect(-9, -7, 18, 14); ctx.strokeRect(-9, -7, 18, 14);
      ctx.beginPath(); ctx.moveTo(-6, -3); ctx.lineTo(6, -3); ctx.moveTo(-6, 1); ctx.lineTo(6, 1); ctx.stroke();
    } else if (icon === 'pencil') {
      ctx.rotate(-0.4);
      ctx.fillRect(-9, -3, 16, 6); ctx.strokeRect(-9, -3, 16, 6);
      ctx.beginPath(); ctx.moveTo(7, -3); ctx.lineTo(11, 0); ctx.lineTo(7, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (icon === 'envelope') {
      ctx.fillRect(-10, -7, 20, 14); ctx.strokeRect(-10, -7, 20, 14);
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(0, 1); ctx.lineTo(10, -7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawTree(ctx, x, y) {
    const px = centerOf(x);
    const py = y * TILE + 13;
    ctx.save();
    ctx.fillStyle = 'rgba(56,45,49,.16)';
    ctx.beginPath(); ctx.ellipse(px, py + 8, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.brown;
    ctx.fillRect(px - 2, py - 2, 4, 12);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(px - 2, py - 2, 4, 12);
    ctx.fillStyle = C.moss;
    ctx.beginPath(); ctx.arc(px - 5, py - 8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.teal2;
    ctx.beginPath(); ctx.arc(px + 5, py - 10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.moss;
    ctx.beginPath(); ctx.arc(px, py - 15, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawAmbient(ctx, npc, now) {
    const x = centerOf(npc.x);
    const y = centerOf(npc.y);
    ctx.save();
    if (npc.kind === 'cat') {
      ctx.fillStyle = C.grey2;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(x, y + 3, 8, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 5, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x - 7, y - 13); ctx.lineTo(x - 2, y - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 5, y - 8); ctx.lineTo(x + 7, y - 13); ctx.lineTo(x + 2, y - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = C.ink;
      ctx.beginPath(); ctx.ellipse(x, y, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 3, y - 8, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.beginPath(); ctx.moveTo(x - 4, y + 6); ctx.lineTo(x - 6, y + 12); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + 6, y + 12); ctx.stroke();
    }
    ctx.restore();
  }

  function drawNpc(ctx, loc, now) {
    const x = centerOf(loc.npc.x);
    const y = centerOf(loc.npc.y);
    const solved = state.solved.has(loc.caseId);
    const active = loc.caseId === state.activeId && !solved;
    ctx.save();
    ctx.fillStyle = 'rgba(56,45,49,.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    const bob = state.reduced || state.dialogue ? 0 : Math.sin(now * 3 + x) * 1.2;
    const kind = loc.npcKind;
    const coat = kind === 'teacher' ? C.moss : kind === 'librarian' ? C.teal2 : kind === 'editor' ? C.ink2 : kind === 'witness' ? C.mustard2 : kind === 'postman' ? C.teal : C.paper2;
    const hat = kind === 'shopkeeper' ? C.mustard2 : kind === 'owner' ? C.red : kind === 'postman' ? C.teal : kind === 'editor' ? C.mustard : C.paper;
    ctx.fillStyle = coat;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 7, y - 10 + bob, 14, 18, 3) : ctx.rect(x - 7, y - 10 + bob, 14, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.arc(x, y - 15 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hat;
    ctx.fillRect(x - 7, y - 22 + bob, 14, 4);
    ctx.strokeRect(x - 7, y - 22 + bob, 14, 4);
    if (kind === 'teacher' || kind === 'librarian') {
      ctx.strokeStyle = C.ink;
      ctx.beginPath(); ctx.arc(x - 2, y - 15 + bob, 3, 0, Math.PI * 2); ctx.arc(x + 3, y - 15 + bob, 3, 0, Math.PI * 2); ctx.stroke();
    }
    if (solved) {
      ctx.fillStyle = C.moss;
      ctx.beginPath(); ctx.arc(x + 10, y - 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C.paper; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 7, y - 18); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 13, y - 21); ctx.stroke();
    } else if (active) {
      ctx.fillStyle = C.mustard;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x, y - 28 + bob, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, y - 24 + bob);
    }
    ctx.restore();
  }

  function drawPlayer(ctx, now) {
    const p = state.player;
    const x = p.x;
    const y = p.y;
    const frame = p.moving ? Math.floor(p.anim * 8) % 2 : 0;
    const leg = frame ? 2 : -2;
    const bob = p.moving && !state.reduced ? (frame ? -1 : 1) : 0;
    ctx.save();
    ctx.fillStyle = 'rgba(56,45,49,.22)';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    // Coat.
    ctx.fillStyle = C.mustard;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 7, y - 11 + bob, 14, 18, 3);
    else ctx.rect(x - 7, y - 11 + bob, 14, 18);
    ctx.fill(); ctx.stroke();
    // Boots.
    ctx.fillStyle = C.teal;
    ctx.fillRect(x - 6, y + 5, 5, 4 + leg);
    ctx.fillRect(x + 1, y + 5, 5, 4 - leg);
    // Head.
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.arc(x, y - 17 + bob, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Straw hat.
    ctx.fillStyle = C.mustard2;
    ctx.beginPath(); ctx.ellipse(x, y - 23 + bob, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - 25 + bob, 6, Math.PI, 0); ctx.fill(); ctx.stroke();
    // Face by direction.
    if (p.dir !== 'up') {
      ctx.fillStyle = C.ink;
      const look = p.dir === 'left' ? -2 : p.dir === 'right' ? 2 : 0;
      ctx.fillRect(x - 3 + look, y - 18 + bob, 2, 2);
      ctx.fillRect(x + 2 + look, y - 18 + bob, 2, 2);
    }
    // Magnifier bag.
    ctx.fillStyle = C.paper;
    ctx.beginPath(); ctx.arc(x + 8, y - 6 + bob, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawMarkers(ctx, now) {
    for (const loc of state.locations) {
      const active = loc.caseId === state.activeId && !state.solved.has(loc.caseId);
      const solved = state.solved.has(loc.caseId);
      if (!active && !solved) continue;
      const px = centerOf(loc.door.x);
      const py = centerOf(loc.door.y);
      if (active) {
        const pulse = state.reduced ? 0 : Math.sin(now * 4) * 2;
        ctx.strokeStyle = C.mustard;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, 15 + pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawActivePointer(ctx) {
    const loc = state.locations.find((entry) => entry.caseId === state.activeId && !state.solved.has(entry.caseId));
    if (!loc) return;
    const sx = centerOf(loc.door.x) - state.cam.x;
    const sy = centerOf(loc.door.y) - state.cam.y;
    const margin = 18;
    if (sx >= margin && sx <= VIEW_W - margin && sy >= margin && sy <= VIEW_H - margin) return;
    const cx = VIEW_W / 2;
    const cy = VIEW_H / 2;
    const dx = sx - cx;
    const dy = sy - cy;
    const scale = Math.min(
      Math.abs(dx) > 0.1 ? (VIEW_W / 2 - margin) / Math.abs(dx) : Infinity,
      Math.abs(dy) > 0.1 ? (VIEW_H / 2 - margin) / Math.abs(dy) : Infinity
    );
    const ex = clamp(cx + dx * scale, margin, VIEW_W - margin);
    const ey = clamp(cy + dy * scale, margin, VIEW_H - margin);
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(angle);
    ctx.fillStyle = C.mustard;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawMoon(ctx, now) {
    ctx.save();
    ctx.fillStyle = 'rgba(251,241,216,.85)';
    ctx.beginPath(); ctx.arc(286, 30, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(38,36,46,.9)';
    ctx.beginPath(); ctx.arc(292, 25, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(251,241,216,.7)';
    for (const [x, y] of [[40, 30], [90, 18], [210, 26], [250, 50], [70, 70]]) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.restore();
  }

  function drawRain(ctx, now) {
    if (state.reduced) return;
    const t = now * 0.9;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,248,232,.42)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 97 + t * 70) % VIEW_W;
      const y = (i * 53 + t * 110) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 9); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- dialogue ----------
  function showDialogue({ speakerKey, lines, action }) {
    const refs = state.refs;
    state.keys = { up: false, down: false, left: false, right: false };
    state.dialogue = { speakerKey, lines: lines.filter(Boolean), index: 0, typed: '', full: '', timer: 0, action: action || null };
    refs.dialogue.hidden = false;
    refs.speaker.textContent = state.t(speakerKey);
    refs.action.hidden = true;
    refs.next.hidden = false;
    typeLine();
    if (!refs.action.hidden) refs.action.focus({ preventScroll: true });
    else refs.next.focus({ preventScroll: true });
    state.announce(refs.speaker.textContent + '. ' + (state.dialogue.lines[0] || ''));
  }

  function typeLine() {
    const dialogue = state.dialogue;
    const refs = state.refs;
    if (!dialogue) return;
    clearInterval(dialogue.timer);
    dialogue.full = dialogue.lines[dialogue.index] || '';
    dialogue.typed = '';
    if (state.reduced) {
      dialogue.typed = dialogue.full;
      refs.text.textContent = dialogue.typed;
      finishType();
      return;
    }
    refs.text.textContent = '';
    dialogue.timer = setInterval(() => {
      dialogue.typed = dialogue.full.slice(0, dialogue.typed.length + 1);
      refs.text.textContent = dialogue.typed;
      if (dialogue.typed.length >= dialogue.full.length) {
        clearInterval(dialogue.timer);
        dialogue.timer = 0;
        finishType();
      }
    }, 18);
  }

  function finishType() {
    const dialogue = state.dialogue;
    const refs = state.refs;
    if (!dialogue) return;
    const last = dialogue.index >= dialogue.lines.length - 1;
    refs.next.hidden = last && Boolean(dialogue.action);
    if (last && dialogue.action) {
      refs.action.hidden = false;
      refs.action.textContent = dialogue.action.label;
      refs.action.focus({ preventScroll: true });
    } else {
      refs.action.hidden = true;
    }
  }

  function advanceDialogue() {
    const dialogue = state.dialogue;
    if (!dialogue) return;
    const refs = state.refs;
    if (dialogue.typed.length < dialogue.full.length) {
      clearInterval(dialogue.timer);
      dialogue.timer = 0;
      dialogue.typed = dialogue.full;
      refs.text.textContent = dialogue.full;
      finishType();
      return;
    }
    if (dialogue.index < dialogue.lines.length - 1) {
      dialogue.index += 1;
      typeLine();
      state.announce(dialogue.lines[dialogue.index] || '');
      return;
    }
    if (dialogue.action) {
      runDialogueAction();
      return;
    }
    closeDialogue();
  }

  function runDialogueAction() {
    const dialogue = state.dialogue;
    if (!dialogue || !dialogue.action) return;
    const run = dialogue.action.run;
    closeDialogue();
    run();
  }

  function closeDialogue() {
    const refs = state.refs;
    const dialogue = state.dialogue;
    if (dialogue) clearInterval(dialogue.timer);
    state.dialogue = null;
    state.keys = { up: false, down: false, left: false, right: false };
    if (refs) {
      refs.dialogue.hidden = true;
      refs.canvas.focus({ preventScroll: true });
    }
  }

  function interact() {
    if (state.blocked()) return;
    if (state.dialogue) { advanceDialogue(); return; }
    const nearest = state.nearest;
    if (!nearest) {
      state.announce(state.t('town.moveHint'));
      return;
    }
    window.SDAudio?.play?.('wood');
    if (nearest.kind === 'ambient') {
      showDialogue({
        speakerKey: 'noun.' + nearest.npc.kind,
        lines: [state.t('town.npc.' + nearest.npc.kind)]
      });
      return;
    }
    const loc = nearest.loc;
    const active = loc.caseId === state.activeId && !state.solved.has(loc.caseId);
    const solved = state.solved.has(loc.caseId);
    if (solved) {
      showDialogue({
        speakerKey: loc.speakerKey,
        lines: [state.t('town.solved'), state.t('town.solvedHint')]
      });
    } else if (active) {
      showDialogue({
        speakerKey: loc.speakerKey,
        lines: [state.lessonGate ? state.t('map.lessonHint') : state.t('town.npc.' + loc.caseId)],
        action: {
          label: state.lessonGate ? state.t('map.lesson') : state.t('town.caseStart'),
          run: state.onEnterCase
        }
      });
    } else {
      showDialogue({
        speakerKey: loc.speakerKey,
        lines: [state.t('town.locked')]
      });
    }
  }

  function handleKey(event) {
    if (!state.open) return false;
    if (state.blocked()) return false;
    const key = event.key;
    const lower = key.toLowerCase();
    const active = document.activeElement;
    const activeIsControl = active && active !== state.refs.canvas && active.matches && active.matches('button, a, input, select, textarea, [role="button"]');
    if (state.dialogue) {
      if (key === 'Escape') { event.preventDefault(); closeDialogue(); return true; }
      if (key === 'Enter' || key === ' ' || lower === 'e') {
        if (activeIsControl && active !== state.refs.action && active !== state.refs.next) return false;
        event.preventDefault(); advanceDialogue(); return true;
      }
      return false;
    }
    if (key === 'Escape') return false;
    if (key === 'ArrowUp' || lower === 'w') { event.preventDefault(); state.keys.up = true; return true; }
    if (key === 'ArrowDown' || lower === 's') { event.preventDefault(); state.keys.down = true; return true; }
    if (key === 'ArrowLeft' || lower === 'a') { event.preventDefault(); state.keys.left = true; return true; }
    if (key === 'ArrowRight' || lower === 'd') { event.preventDefault(); state.keys.right = true; return true; }
    if (key === 'Enter' || key === ' ' || lower === 'e') {
      if (activeIsControl) return false;
      event.preventDefault(); interact(); return true;
    }
    return false;
  }

  function handleKeyUp(event) {
    if (!state.open) return false;
    const key = event.key;
    const lower = key.toLowerCase();
    if (key === 'ArrowUp' || lower === 'w') { state.keys.up = false; return true; }
    if (key === 'ArrowDown' || lower === 's') { state.keys.down = false; return true; }
    if (key === 'ArrowLeft' || lower === 'a') { state.keys.left = false; return true; }
    if (key === 'ArrowRight' || lower === 'd') { state.keys.right = false; return true; }
    return false;
  }

  window.SDOverworld = {
    open,
    close,
    isOpen: () => state.open,
    resetKeys,
    focus: () => state.refs?.canvas.focus({ preventScroll: true }),
    handleKey,
    handleKeyUp,
    debug: () => ({
      open: state.open,
      chapter: state.chapter,
      activeId: state.activeId,
      lessonGate: state.lessonGate,
      player: { x: Math.round(state.player.x), y: Math.round(state.player.y), dir: state.player.dir },
      nearest: state.nearest ? {
        kind: state.nearest.kind,
        caseId: state.nearest.loc?.caseId || '',
        target: state.nearest.target || ''
      } : null,
      dialogue: Boolean(state.dialogue),
      solved: Array.from(state.solved)
    })
  };
})();
