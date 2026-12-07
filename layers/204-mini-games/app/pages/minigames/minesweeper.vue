<script setup>

/* responsibility */

// Plays a 3D minefield
// cleared by jumping.


/* page */

definePageMeta({
  name: 'mini-games.minesweeper',
});


/* seo */

useHead({
  title: 'Minesweeper',
});

useSeoMeta({
  description: 'A 3D minesweeper on a floating grid. Walk the tiles, jump to clear a cell, and do not land on a mine.',
});

useJsonld({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'name': 'Home',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com',
            'name': 'Home',
          },
        },
        {
          '@type': 'ListItem',
          'position': 2,
          'name': 'Minigames',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/minigames',
            'name': 'Minigames',
          },
        },
        {
          '@type': 'ListItem',
          'position': 3,
          'name': 'Minesweeper',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/minigames/minesweeper',
            'name': 'Minesweeper',
          },
        },
      ],
    },
    {
      '@type': 'VideoGame',
      'name': 'Minesweeper',
      'description': 'A 3D minesweeper on a floating grid. Walk the tiles, jump to clear a cell, and do not land on a mine.',
      'url': 'https://khoshghadam.com/minigames/minesweeper',
      'gamePlatform': 'Web browser',
      'playMode': 'SinglePlayer',
    },
  ],
});


/* score */

const bestTimes = useLocalStorage(`--${useAppConfig().brand.id}-minigames-minesweeper-best-times--`, {
  beginner: -1,
  intermediate: -1,
  expert: -1,
});

const clock = ref(0);
const flashOpacity = ref(0);
const flashColor = ref('255 255 255');
const banner = ref('');
const sceneTint = ref('#6ea3b6');
const vignette = ref(0.28);


/* state */

const phase = ref('menu');
const overReason = ref('lose');
const difficultyId = ref('beginner');

const sim = {
  lookYaw: 0,
  lookPitch: -0.32,
  shake: 0,
  needsCameraSnap: true,
  playerX: 0,
  playerY: 0,
  playerZ: 0,
  playerYaw: 0,
  playerVx: 0,
  playerVz: 0,
  playerVy: 0,
  touchX: 0,
  touchZ: 0,
  movePointerId: null,
  lookPointerId: null,
  lookLastX: 0,
  lookLastY: 0,
  timeScale: 1,
  fovKick: 0,
  dustAcc: 0,
  bannerUntil: 0,
  elapsed: 0,
  elapsedPlay: 0,
  timerRunning: false,
  jumpQueued: false,
  leftGround: false,
  digitYaw: 0,
};

const field = {
  cell: 1.12,
  gap: 0.08,
  jumpSpeed: 6.57,
  gravity: 24,
  moveSpeed: 5.35,
};

const stride = field.cell + field.gap;


/* input */

const gameSurfaceEl = useTemplateRef('gameSurfaceEl');
const documentVisibility = useDocumentVisibility();
const isCoarsePointer = useMediaQuery('(pointer: coarse)');
const isHoverless = useMediaQuery('(hover: none)');
const { w, a, s, d, arrowup, arrowdown, arrowleft, arrowright } = useMagicKeys();
const { lock: lockPointer, unlock: unlockPointer, element: pointerLockElement } = usePointerLock(gameSurfaceEl);

const moveStick = ref({
  active: false,
  baseX: 0,
  baseY: 0,
  knobX: 0,
  knobY: 0,
});

const lookStick = ref({
  active: false,
  baseX: 0,
  baseY: 0,
  knobX: 0,
  knobY: 0,
});

const touchStick = {
  radius: 54,
  dead: 12,
};


const isPageVisible = computed(() => {
  return documentVisibility.value === 'visible';
});

const isPointerLocked = computed(() => {
  return !!pointerLockElement.value;
});

const isTouchPlay = computed(() => {
  return isCoarsePointer.value || isHoverless.value;
});

const minesText = computed(() => {
  const left = board.value ? board.value.mineCount - board.value.flags : 0;
  const sign = left < 0 ? '-' : '';
  return `${sign}${String(Math.min(999, Math.abs(left))).padStart(3, '0')}`;
});

const clockText = computed(() => {
  return formatClock(clock.value);
});


useEventListener(document, 'mousemove', handleMouseLook);

useEventListener(document, 'keydown', handlePlayKeydown, {
  passive: false,
});


function readMoveInput() {

  let inputX = sim.touchX;
  let inputZ = sim.touchZ;


  if (a?.value || arrowleft?.value) {
    inputX -= 1;
  }

  if (d?.value || arrowright?.value) {
    inputX += 1;
  }

  if (w?.value || arrowup?.value) {
    inputZ += 1;
  }

  if (s?.value || arrowdown?.value) {
    inputZ -= 1;
  }


  const length = Math.hypot(inputX, inputZ);

  if (length > 1) {
    return {
      x: inputX / length,
      z: inputZ / length,
    };
  }
  else {
    return {
      x: inputX,
      z: inputZ,
    };
  }

}

function handleMouseLook(event) {

  if (phase.value !== 'playing' || isTouchPlay.value) {
    return;
  }

  if (!event.movementX && !event.movementY) {
    return;
  }


  sim.lookYaw -= event.movementX * 0.0034;
  sim.lookPitch = radClamp(sim.lookPitch - event.movementY * 0.0026, -0.9, 0.2);

}

function handlePlayKeydown(event) {

  if (phase.value !== 'playing') {
    return;
  }


  if (event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
    event.preventDefault();
  }

  if (event.repeat) {
    return;
  }

  if (event.code === 'Space') {
    sim.jumpQueued = true;
  }

  if (event.code === 'KeyF') {
    flagHere();
  }

}

function getSurfacePoint(event) {

  const rect = gameSurfaceEl.value.getBoundingClientRect();

  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };

}

function clampStickKnob(dx, dy) {

  const length = Math.hypot(dx, dy);
  const scale = length > touchStick.radius ? touchStick.radius / length : 1;

  return {
    x: dx * scale,
    y: dy * scale,
  };

}

function applyMoveStick(clientX, clientY) {

  const rect = gameSurfaceEl.value.getBoundingClientRect();
  const dx = clientX - (rect.left + moveStick.value.baseX);
  const dy = clientY - (rect.top + moveStick.value.baseY);
  const knob = clampStickKnob(dx, dy);
  const length = Math.hypot(knob.x, knob.y);
  moveStick.value.knobX = knob.x;
  moveStick.value.knobY = knob.y;


  if (length < touchStick.dead) {
    sim.touchX = 0;
    sim.touchZ = 0;
    return;
  }


  const strength = (length - touchStick.dead) / (touchStick.radius - touchStick.dead);
  sim.touchX = (knob.x / length) * strength;
  sim.touchZ = (-knob.y / length) * strength;

}

function clearTouchControls() {
  sim.touchX = 0;
  sim.touchZ = 0;
  sim.movePointerId = null;
  sim.lookPointerId = null;
  moveStick.value.active = false;
  moveStick.value.knobX = 0;
  moveStick.value.knobY = 0;
  lookStick.value.active = false;
  lookStick.value.knobX = 0;
  lookStick.value.knobY = 0;
}

function handleMovePointerDown(event) {

  if (phase.value !== 'playing' || sim.movePointerId !== null) {
    return;
  }


  event.preventDefault();
  event.stopPropagation();


  const point = getSurfacePoint(event);
  sim.movePointerId = event.pointerId;
  moveStick.value.active = true;
  moveStick.value.baseX = point.x;
  moveStick.value.baseY = point.y;
  moveStick.value.knobX = 0;
  moveStick.value.knobY = 0;
  sim.touchX = 0;
  sim.touchZ = 0;
  event.currentTarget.setPointerCapture(event.pointerId);

}

function handleMovePointerMove(event) {

  if (sim.movePointerId !== event.pointerId) {
    return;
  }


  event.preventDefault();
  applyMoveStick(event.clientX, event.clientY);

}

function handleMovePointerUp(event) {

  if (sim.movePointerId !== event.pointerId) {
    return;
  }


  sim.movePointerId = null;
  sim.touchX = 0;
  sim.touchZ = 0;
  moveStick.value.active = false;
  moveStick.value.knobX = 0;
  moveStick.value.knobY = 0;

}

function handleLookPointerDown(event) {

  if (phase.value !== 'playing' || sim.lookPointerId !== null) {
    return;
  }


  event.preventDefault();
  event.stopPropagation();


  const point = getSurfacePoint(event);
  sim.lookPointerId = event.pointerId;
  sim.lookLastX = event.clientX;
  sim.lookLastY = event.clientY;
  lookStick.value.active = true;
  lookStick.value.baseX = point.x;
  lookStick.value.baseY = point.y;
  lookStick.value.knobX = 0;
  lookStick.value.knobY = 0;
  event.currentTarget.setPointerCapture(event.pointerId);

}

function handleLookPointerMove(event) {

  if (sim.lookPointerId !== event.pointerId) {
    return;
  }


  event.preventDefault();


  const dx = event.clientX - sim.lookLastX;
  const dy = event.clientY - sim.lookLastY;
  sim.lookYaw -= dx * 0.0072;
  sim.lookPitch = radClamp(sim.lookPitch - dy * 0.0054, -0.9, 0.2);
  sim.lookLastX = event.clientX;
  sim.lookLastY = event.clientY;


  const knob = clampStickKnob(lookStick.value.knobX + dx, lookStick.value.knobY + dy);
  lookStick.value.knobX = knob.x;
  lookStick.value.knobY = knob.y;

}

function handleLookPointerUp(event) {

  if (sim.lookPointerId !== event.pointerId) {
    return;
  }


  sim.lookPointerId = null;
  lookStick.value.active = false;
  lookStick.value.knobX = 0;
  lookStick.value.knobY = 0;

}

function handleJumpPointer(event) {

  event.preventDefault();
  event.stopPropagation();

  if (phase.value !== 'playing') {
    return;
  }

  sim.jumpQueued = true;

}

function handleFlagPointer(event) {
  event.preventDefault();
  event.stopPropagation();
  flagHere();
}

function handleSurfacePointerDown(event) {

  if (event.button !== 2 || phase.value !== 'playing' || isTouchPlay.value) {
    return;
  }


  event.preventDefault();
  flagHere();

}


/* field */

import { cellAt, reveal, chord, toggleFlag } from '../../libs/minesweeper-rules';
import { buildLamps, buildTeeth } from '../../libs/minesweeper-rim';
import { playBeep } from '../../libs/runned-over-audio';


const board = ref(null);
const digitYaw = ref(0);


const deck = computed(() => {

  if (!board.value) {
    return {
      width: 12,
      depth: 9,
    };
  }


  const span = (count) => (count - 1) * stride + field.cell + 1.6;

  return {
    width: span(board.value.cols),
    depth: span(board.value.rows),
  };

});

const lamps = computed(() => {
  return buildLamps(deck.value);
});

const edgeTeeth = computed(() => {
  return buildTeeth(deck.value);
});

const boothAnchor = computed(() => {
  if (!board.value) {
    return 0;
  }
  else {
    return fieldOrigin(board.value.cols, board.value.rows).z - 1.8;
  }
});


function fieldOrigin(cols, rows) {
  return {
    x: -((cols - 1) * stride) / 2,
    z: -((rows - 1) * stride) / 2,
  };
}

function cellPosition(col, row, cols, rows) {

  const origin = fieldOrigin(cols, rows);

  return {
    x: origin.x + col * stride,
    z: origin.z + row * stride,
  };

}

function standingCell() {

  if (!board.value) {
    return null;
  }


  const origin = fieldOrigin(board.value.cols, board.value.rows);
  const col = Math.round((sim.playerX - origin.x) / stride);
  const row = Math.round((sim.playerZ - origin.z) / stride);

  if (col < 0 || row < 0 || col >= board.value.cols || row >= board.value.rows) {
    return null;
  }

  return {
    col,
    row,
  };

}

function tileHeight(cell) {
  if (!cell.revealed || cell.flagged) {
    return 0.36;
  }
  else {
    return 0.12;
  }
}

function tileColor(cell) {
  if (cell.revealed && cell.mine && cell.hit) {
    return '#c4382a';
  }
  else if (cell.revealed && cell.mine) {
    return '#3a3a3a';
  }
  else if (cell.revealed) {
    return '#d7cbb8';
  }
  else {
    return '#8ea0b0';
  }
}

function formatClock(seconds) {
  return String(radClamp(Math.floor(seconds), 0, 999)).padStart(3, '0');
}

function bestFor(id) {

  const value = Number(bestTimes.value?.[id]);

  if (Number.isFinite(value) && value >= 0) {
    return value;
  }
  else {
    return -1;
  }

}

function bestLine(id) {

  const seconds = bestFor(id);

  if (seconds < 0) {
    return 'BEST ---';
  }
  else {
    return `BEST ${formatClock(seconds)}`;
  }

}

function flagHere() {

  if (phase.value !== 'playing' || !board.value) {
    return;
  }


  const spot = standingCell();

  if (!spot) {
    return;
  }


  const changed = toggleFlag(board.value, spot.col, spot.row);

  if (!changed) {
    return;
  }


  const cell = cellAt(board.value, spot.col, spot.row);
  const place = cellPosition(spot.col, spot.row, board.value.cols, board.value.rows);
  playBeep(340, 0.05, 0.024);

  if (cell.flagged) {
    burstCrumbs(place.x, 0.7, place.z, 4, '#e07a2f', 2.2, true);
  }
  else {
    burstCrumbs(place.x, 0.55, place.z, 4, '#c4b8a5', 1.4, false);
  }

}

function handleLanding() {

  if (phase.value !== 'playing' || !board.value) {
    return;
  }


  const spot = standingCell();

  if (!spot) {
    return;
  }


  const cell = cellAt(board.value, spot.col, spot.row);

  if (!cell) {
    return;
  }


  burstCrumbs(sim.playerX, 0.08, sim.playerZ, 6, '#c4b8a5', 1.8, false);


  const result = cell.revealed && !cell.mine && cell.adjacent > 0 ? chord(board.value, spot.col, spot.row) : reveal(board.value, spot.col, spot.row);

  if (result.kind === 'none') {

    if (cell.flagged) {
      playBeep(180, 0.04, 0.015);
    }

    return;

  }

  if (result.kind === 'mismatch') {
    playBeep(150, 0.07, 0.02);
    return;
  }

  if (!sim.timerRunning) {
    sim.timerRunning = true;
  }

  if (result.kind === 'open') {

    playBeep(result.opened.length > 8 ? 680 : 520, 0.045, 0.03);

    if (result.opened.length > 8) {
      sim.shake = Math.max(sim.shake, 0.18);
      burstCrumbs(sim.playerX, 0.4, sim.playerZ, 8, '#ffd36a', 3.2, true);
      banner.value = 'WIDE OPEN';
      sim.bannerUntil = sim.elapsed + 0.7;
    }

    return;

  }

  if (result.kind === 'win') {
    finishRound('win');
    return;
  }

  if (result.kind === 'lose') {
    finishRound('lose');
  }

}


/* world */

import { clouds, skyTowers, skyIslands, sunChunks } from '../../libs/minesweeper-skyline';


const skyGroup = shallowRef();
const playerGroup = shallowRef();
const playBannerGroup = shallowRef();
const highlightMesh = shallowRef();
const playerCamera = shallowRef();


function updateSky(elapsed) {

  if (!skyGroup.value) {
    return;
  }

  skyGroup.value.rotation.y = elapsed * 0.012;

}

function updatePlayBanner() {

  const group = playBannerGroup.value;

  if (!group) {
    return;
  }


  group.position.set(sim.playerX, sim.playerY + 2.4, sim.playerZ);
  group.rotation.y = digitYaw.value;

}

function setFog(near, far) {

  const fog = playerCamera.value?.parent?.fog;

  if (!fog) {
    return;
  }


  fog.near = near;
  fog.far = far;

}

function updateHighlight() {

  const mesh = highlightMesh.value;

  if (!mesh || !board.value) {
    return;
  }


  const spot = standingCell();

  if (!spot || phase.value !== 'playing') {
    mesh.visible = false;
    return;
  }


  const cell = cellAt(board.value, spot.col, spot.row);
  const place = cellPosition(spot.col, spot.row, board.value.cols, board.value.rows);
  mesh.visible = true;
  mesh.position.set(place.x, tileHeight(cell) + 0.03, place.z);

}

function hidePlayer() {

  if (!playerGroup.value) {
    return;
  }

  playerGroup.value.visible = phase.value === 'playing' || (phase.value === 'over' && overReason.value === 'win');

}


/* player */

function getLookAxes() {
  return {
    forwardX: Math.sin(sim.lookYaw),
    forwardZ: Math.cos(sim.lookYaw),
    rightX: Math.cos(sim.lookYaw),
    rightZ: -Math.sin(sim.lookYaw),
  };
}

function getMoveAxes() {

  const camera = playerCamera.value;

  if (!camera) {
    return getLookAxes();
  }


  const elements = camera.matrixWorld.elements;
  const rightX = elements[0];
  const rightZ = elements[2];
  const forwardX = -elements[8];
  const forwardZ = -elements[10];
  const rightLength = Math.hypot(rightX, rightZ);
  const forwardLength = Math.hypot(forwardX, forwardZ);

  if (rightLength < 0.0001 || forwardLength < 0.0001) {
    return getLookAxes();
  }

  return {
    forwardX: forwardX / forwardLength,
    forwardZ: forwardZ / forwardLength,
    rightX: rightX / rightLength,
    rightZ: rightZ / rightLength,
  };

}

function updatePlayer(step, elapsed) {

  const input = readMoveInput();
  const axes = getMoveAxes();
  const desiredVx = (axes.forwardX * input.z + axes.rightX * input.x) * field.moveSpeed;
  const desiredVz = (axes.forwardZ * input.z + axes.rightZ * input.x) * field.moveSpeed;
  const blend = Math.min(1, step * 16);
  const origin = fieldOrigin(board.value.cols, board.value.rows);
  const maxX = origin.x + (board.value.cols - 1) * stride;
  const maxZ = origin.z + (board.value.rows - 1) * stride;


  sim.playerVx = radLerp(sim.playerVx, desiredVx, blend);
  sim.playerVz = radLerp(sim.playerVz, desiredVz, blend);
  sim.playerX = radClamp(sim.playerX + sim.playerVx * step, origin.x, maxX);
  sim.playerZ = radClamp(sim.playerZ + sim.playerVz * step, origin.z, maxZ);
  sim.playerYaw = Math.atan2(axes.forwardX, axes.forwardZ);


  const grounded = sim.playerY <= 0 && sim.playerVy <= 0;

  if (sim.jumpQueued) {

    sim.jumpQueued = false;

    if (grounded) {
      sim.playerVy = field.jumpSpeed;
      sim.leftGround = true;
      playBeep(280, 0.04, 0.018);
      burstCrumbs(sim.playerX, 0.08, sim.playerZ, 5, '#c4b8a5', 1.4, false);
    }

  }

  if (sim.playerVy > 0 || sim.playerY > 0) {

    sim.playerVy -= field.gravity * step;
    sim.playerY += sim.playerVy * step;

    if (sim.playerY <= 0) {

      sim.playerY = 0;
      sim.playerVy = 0;

      if (sim.leftGround) {
        sim.leftGround = false;
        handleLanding();
      }

    }

  }

  if (!playerGroup.value || phase.value !== 'playing') {
    return;
  }


  const moving = Math.hypot(sim.playerVx, sim.playerVz) > 0.35;
  const bob = moving && sim.playerY <= 0 ? Math.sin(elapsed * 11) * 0.04 : 0;
  playerGroup.value.position.set(sim.playerX, sim.playerY + bob, sim.playerZ);
  playerGroup.value.rotation.y = sim.playerYaw;
  playerGroup.value.visible = true;

  if (moving && sim.playerY <= 0 && phase.value === 'playing') {

    sim.dustAcc += step;

    if (sim.dustAcc > 0.11) {
      sim.dustAcc = 0;
      burstCrumbs(sim.playerX, 0.08, sim.playerZ, 2, '#c4b8a5', 1.1, false);
    }

  }

}


/* crumbs */

const crumbs = ref([]);


let nextCrumbId = 1;


function burstCrumbs(x, y, z, count, color, speed, spark) {

  const next = crumbs.value.slice();

  for (let index = 0; index < count; index += 1) {

    const angle = Math.random() * Math.PI * 2;
    const lift = 2.4 + Math.random() * 5.5;

    next.push({
      id: nextCrumbId++,
      x,
      y,
      z,
      vx: Math.cos(angle) * speed * (0.4 + Math.random()),
      vy: lift * (spark ? 0.7 : 0.35),
      vz: Math.sin(angle) * speed * (0.4 + Math.random()),
      life: 0.45 + Math.random() * 0.7,
      size: spark ? 0.08 + Math.random() * 0.1 : 0.1 + Math.random() * 0.14,
      color,
      spark,
      mesh: null,
    });

  }

  crumbs.value = next.slice(-80);

}

function bindCrumbMesh(crumb, mesh) {

  crumb.mesh = mesh || null;

  if (mesh) {
    mesh.position.set(crumb.x, crumb.y, crumb.z);
  }

}

function updateCrumbs(step) {

  const keep = [];

  for (const crumb of crumbs.value) {

    crumb.vy -= 22 * step;
    crumb.x += crumb.vx * step;
    crumb.y += crumb.vy * step;
    crumb.z += crumb.vz * step;
    crumb.life -= step;

    if (crumb.y < 0.08) {
      crumb.y = 0.08;
      crumb.vy *= -0.18;
      crumb.vx *= 0.6;
      crumb.vz *= 0.6;
    }

    if (crumb.mesh) {
      crumb.mesh.position.set(crumb.x, crumb.y, crumb.z);
      crumb.mesh.rotation.x += step * 8;
      crumb.mesh.rotation.z += step * 6;
    }

    if (crumb.life > 0) {
      keep.push(crumb);
    }

  }

  if (keep.length !== crumbs.value.length) {
    crumbs.value = keep;
  }

}


/* camera */

function updateCamera(step) {

  if (!playerCamera.value) {
    return;
  }


  const distance = 5.2;
  const height = 2.75;
  const shoulder = 0.48;
  const lookAhead = 1.55;
  const facingX = Math.sin(sim.lookYaw);
  const facingZ = Math.cos(sim.lookYaw);
  const rightX = Math.cos(sim.lookYaw);
  const rightZ = -Math.sin(sim.lookYaw);
  const shakeX = (Math.random() - 0.5) * sim.shake;
  const shakeY = (Math.random() - 0.5) * sim.shake;
  const targetX = sim.playerX - facingX * distance + rightX * shoulder + shakeX;
  const targetY = sim.playerY + height + sim.lookPitch * 0.85 + shakeY;
  const targetZ = sim.playerZ - facingZ * distance + rightZ * shoulder;
  const lookX = sim.playerX + facingX * lookAhead;
  const lookY = sim.playerY + 0.42 + sim.lookPitch * 1.55;
  const lookZ = sim.playerZ + facingZ * lookAhead;

  if (sim.needsCameraSnap) {
    playerCamera.value.position.set(targetX, targetY, targetZ);
    sim.needsCameraSnap = false;
  }
  else {
    const follow = Math.min(1, step * 10);
    playerCamera.value.position.x = radLerp(playerCamera.value.position.x, targetX, follow);
    playerCamera.value.position.y = radLerp(playerCamera.value.position.y, targetY, follow);
    playerCamera.value.position.z = radLerp(playerCamera.value.position.z, targetZ, follow);
  }


  const speedBoost = Math.min(6, Math.hypot(sim.playerVx, sim.playerVz) * 0.35);
  playerCamera.value.fov = 56 + sim.fovKick + speedBoost;
  playerCamera.value.updateProjectionMatrix();
  playerCamera.value.lookAt(lookX, lookY, lookZ);
  playerCamera.value.updateMatrixWorld();
  digitYaw.value = playerCamera.value.rotation.y;

}

function updateBoothCamera(step, elapsed) {

  if (!playerCamera.value) {
    return;
  }


  const camera = playerCamera.value;
  const aspect = camera.aspect > 0.05 ? camera.aspect : 16 / 9;
  const portrait = aspect < 0.9;
  const breathe = Math.sin(elapsed * 0.62) * 0.04;
  const follow = Math.min(1, step * 2.3);
  const fov = portrait ? 54 : 44;
  const lookY = 2.05;
  const lookZ = boothAnchor.value;
  const frameWidth = portrait ? 3.8 : 5;
  const frameHeight = portrait ? 4.8 : 4.3;
  const verticalFov = (fov * Math.PI) / 180;
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
  const distance = Math.max((frameWidth * 0.5) / Math.tan(horizontalFov * 0.5), (frameHeight * 0.5) / Math.tan(verticalFov * 0.5)) * 1.12;
  const targetY = lookY + (portrait ? 0.2 : 0.05) + breathe;
  const targetZ = lookZ - distance;

  camera.position.x = radLerp(camera.position.x, 0, follow);
  camera.position.y = radLerp(camera.position.y, targetY, follow);
  camera.position.z = radLerp(camera.position.z, targetZ, follow);
  camera.fov = radLerp(camera.fov, fov, follow);
  camera.updateProjectionMatrix();
  camera.lookAt(0, lookY + breathe * 0.2, lookZ);
  camera.updateMatrixWorld();
  digitYaw.value = camera.rotation.y;

}


/* signs */

import { createSign, fillParagraph, paintPanel, paintButton } from '../../libs/runned-over-signs';


const digitColors = [
  '#0000ff',
  '#008000',
  '#ff0000',
  '#000080',
  '#800000',
  '#008080',
  '#000000',
  '#808080',
];


const boardSign = shallowRef(null);
const bannerSign = shallowRef(null);
const beginnerSign = shallowRef(null);
const intermediateSign = shallowRef(null);
const expertSign = shallowRef(null);
const againSign = shallowRef(null);
const backSign = shallowRef(null);
const digitSigns = shallowRef([]);
const hoveredWorldButton = ref('');


watchImmediate(
  () => [
    phase.value,
    banner.value,
    overReason.value,
    difficultyId.value,
    hoveredWorldButton.value,
    bestTimes.value,
    clock.value,
  ],
  paintAllSigns,
);

onMounted(() => {
  boardSign.value = createSign(1024, 400);
  bannerSign.value = createSign(1024, 256);
  beginnerSign.value = createSign(1024, 320);
  intermediateSign.value = createSign(1024, 320);
  expertSign.value = createSign(1024, 320);
  againSign.value = createSign(1024, 320);
  backSign.value = createSign(1024, 320);
  paintDigits();
  paintAllSigns();
});


function paintChoice(sign, label, hot) {

  if (!sign) {
    return;
  }


  const { ctx, canvas, texture } = sign;
  ctx.fillStyle = hot ? '#3d8a3a' : '#1f4d1d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6d0';
  ctx.font = '900 64px ui-sans-serif, system-ui';
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 4);
  texture.needsUpdate = true;

}

function paintDigits() {

  const next = [];

  for (const color of digitColors) {
    const sign = createSign(256, 256);
    sign.ctx.clearRect(0, 0, sign.canvas.width, sign.canvas.height);
    sign.ctx.fillStyle = color;
    sign.ctx.font = '900 200px ui-sans-serif, system-ui';
    sign.ctx.textAlign = 'center';
    sign.ctx.textBaseline = 'middle';
    sign.ctx.fillText(String(next.length + 1), sign.canvas.width / 2, sign.canvas.height / 2 + 10);
    sign.texture.needsUpdate = true;
    next.push(sign);
  }

  digitSigns.value = next;

}

function paintBoard() {
  paintPanel(boardSign.value, '#1b1713', (ctx, canvas) => {

    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 64px ui-sans-serif, system-ui';

    if (phase.value === 'over') {
      ctx.fillText(overReason.value === 'win' ? 'FIELD CLEAR' : 'YOU HIT A MINE', canvas.width / 2, 120);
      ctx.fillStyle = '#efe7d8';
      ctx.font = '700 34px ui-sans-serif, system-ui';
      ctx.fillText(overReason.value === 'win' ? `Time ${formatClock(clock.value)}` : 'The blast took the round.', canvas.width / 2, 200);
      ctx.fillStyle = '#c4b8a5';
      ctx.font = '800 28px ui-sans-serif, system-ui';
      ctx.fillText(bestLine(difficultyId.value), canvas.width / 2, 280);
      return;
    }

    ctx.fillText('MINESWEEPER', canvas.width / 2, 78);
    ctx.fillStyle = '#efe7d8';
    ctx.font = '700 30px ui-sans-serif, system-ui';
    fillParagraph(ctx, 'Walk the grid. Jump into a tile to clear it. Land on a mine and the field goes up.', canvas.width / 2, 145, canvas.width - 160, 40);
    ctx.fillStyle = '#c4b8a5';
    ctx.font = '800 26px ui-sans-serif, system-ui';
    ctx.fillText(`Beginner ${bestLine('beginner')}`, canvas.width / 2, 270);
    ctx.fillText(`Intermediate ${bestLine('intermediate')}`, canvas.width / 2, 312);
    ctx.fillText(`Expert ${bestLine('expert')}`, canvas.width / 2, 354);

  });
}

function paintBanner() {
  paintPanel(bannerSign.value, '#3a140e', (ctx, canvas) => {
    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 92px ui-sans-serif, system-ui';
    ctx.fillText(banner.value || '', canvas.width / 2, canvas.height / 2);
  });
}

function paintAllSigns() {
  paintBoard();
  paintBanner();
  paintChoice(beginnerSign.value, 'BEGINNER', hoveredWorldButton.value === 'beginner');
  paintChoice(intermediateSign.value, 'INTERMEDIATE', hoveredWorldButton.value === 'intermediate');
  paintChoice(expertSign.value, 'EXPERT', hoveredWorldButton.value === 'expert');
  paintButton(againSign.value, 'ONE MORE', hoveredWorldButton.value === 'again');
  paintButton(backSign.value, 'THE LINEUP', hoveredWorldButton.value === 'back');
}

function handleWorldButtonEnter(name) {

  hoveredWorldButton.value = name;

  if (import.meta.client) {
    document.body.style.cursor = 'pointer';
  }

}

function handleWorldButtonLeave(name) {

  if (hoveredWorldButton.value === name) {
    hoveredWorldButton.value = '';
  }

  if (import.meta.client) {
    document.body.style.cursor = '';
  }

}


/* run */

function resetSim() {
  crumbs.value = [];
  clock.value = 0;
  flashOpacity.value = 0;
  flashColor.value = '255 255 255';
  banner.value = '';
  sceneTint.value = '#6ea3b6';
  vignette.value = 0.28;
  sim.lookYaw = 0;
  sim.lookPitch = -0.32;
  sim.shake = 0;
  sim.needsCameraSnap = true;
  sim.playerX = 0;
  sim.playerY = 0;
  sim.playerZ = 0;
  sim.playerYaw = 0;
  sim.playerVx = 0;
  sim.playerVz = 0;
  sim.playerVy = 0;
  clearTouchControls();
  sim.timeScale = 1;
  sim.fovKick = 0;
  sim.dustAcc = 0;
  sim.bannerUntil = 0;
  sim.elapsedPlay = 0;
  sim.timerRunning = false;
  sim.jumpQueued = false;
  sim.leftGround = false;
}

function finishRound(reason) {

  if (phase.value !== 'playing') {
    return;
  }


  phase.value = 'over';
  overReason.value = reason;
  sim.timerRunning = false;
  sim.timeScale = 0.18;
  sim.fovKick = reason === 'lose' ? 14 : 6;
  sim.shake = reason === 'lose' ? 0.62 : 0.16;
  flashColor.value = reason === 'lose' ? '220 40 28' : '255 224 138';
  flashOpacity.value = reason === 'lose' ? 0.7 : 0.34;
  banner.value = reason === 'lose' ? 'BOOM' : 'CLEAR';
  vignette.value = 0.62;
  clock.value = Math.floor(sim.elapsedPlay);


  if (reason === 'lose') {

    burstCrumbs(sim.playerX, 0.8, sim.playerZ, 28, '#2a2a2a', 7.2, false);
    burstCrumbs(sim.playerX, 0.9, sim.playerZ, 14, '#ff6a3a', 8.4, true);

    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      burstCrumbs(sim.playerX + Math.cos(angle) * 0.85, 0.45, sim.playerZ + Math.sin(angle) * 0.85, 1, '#ff6a3a', 4.6, true);
    }

    playBeep(90, 0.22, 0.05);
    playBeep(48, 0.34, 0.04);

  }
  else {

    const seconds = Math.min(999, clock.value);
    const previous = bestFor(difficultyId.value);

    if (previous < 0 || seconds < previous) {
      bestTimes.value = {
        ...bestTimes.value,
        [difficultyId.value]: seconds,
      };
    }

    burstCrumbs(sim.playerX, 0.6, sim.playerZ, 16, '#efe7d8', 3.4, false);
    burstCrumbs(sim.playerX, 0.7, sim.playerZ, 10, '#ffd36a', 4.2, true);
    playBeep(520, 0.08, 0.03);
    playBeep(780, 0.1, 0.03);

  }

  unlockPointer();
  clearTouchControls();
  hidePlayer();

}


/* loop */

import { closeAudioContext } from '../../libs/runned-over-audio';


onBeforeUnmount(() => {

  unlockPointer();
  closeAudioContext();

  if (import.meta.client) {
    document.body.style.cursor = '';
  }


  const signs = [
    boardSign.value,
    bannerSign.value,
    beginnerSign.value,
    intermediateSign.value,
    expertSign.value,
    againSign.value,
    backSign.value,
    ...digitSigns.value,
  ];

  for (const sign of signs) {
    sign?.texture?.dispose();
  }

});


function handleReady(context) {

  const renderer = context.renderer?.instance ?? context.renderer;

  if (renderer?.shadowMap) {
    renderer.shadowMap.enabled = true;
  }

  if (renderer && 'toneMappingExposure' in renderer) {
    renderer.toneMappingExposure = 1.08;
  }

}

function handleLoop({ delta, elapsed }) {

  const raw = Math.min(delta || 0.016, 0.05);
  sim.elapsed = elapsed;
  sim.timeScale = radLerp(sim.timeScale, 1, Math.min(1, raw * 3.6));
  sim.fovKick = radLerp(sim.fovKick, 0, Math.min(1, raw * 5.5));


  const step = raw * sim.timeScale;
  updateSky(elapsed);
  updateCrumbs(step);
  sim.shake = Math.max(0, sim.shake - raw * 1.7);
  flashOpacity.value = Math.max(0, flashOpacity.value - raw * 1.05);
  vignette.value = radLerp(vignette.value, phase.value === 'playing' ? 0.32 : 0.42, Math.min(1, raw * 3));

  if (phase.value !== 'playing') {

    sceneTint.value = '#6ea3b6';
    setFog(16, 78);
    updateBoothCamera(raw, elapsed);
    hidePlayer();

    if (highlightMesh.value) {
      highlightMesh.value.visible = false;
    }

    return;

  }

  if (!isPageVisible.value) {
    return;
  }

  if (sim.timerRunning) {
    sim.elapsedPlay += step;
    clock.value = Math.floor(sim.elapsedPlay);
  }


  const dusk = Math.min(0.45, sim.elapsedPlay * 0.006);
  sceneTint.value = dusk > 0.08 ? '#7f8ea0' : '#6ea3b6';
  setFog(14, 62);
  updateCamera(raw);
  updatePlayer(step, elapsed);
  updateHighlight();
  updatePlayBanner();

  if (phase.value === 'playing' && banner.value && elapsed > sim.bannerUntil) {
    banner.value = '';
  }

}


/* handlers */

import { difficulties, createBoard } from '../../libs/minesweeper-rules';


async function handleStart(id) {

  const picked = difficulties.find(it => it.id === id) || difficulties[0];
  difficultyId.value = picked.id;
  board.value = createBoard(picked.cols, picked.rows, picked.mines);
  resetSim();


  const center = cellPosition(Math.floor((picked.cols - 1) / 2), Math.floor((picked.rows - 1) / 2), picked.cols, picked.rows);
  sim.playerX = center.x;
  sim.playerZ = center.z;
  phase.value = 'playing';
  banner.value = 'SWEEP IT';
  sim.bannerUntil = sim.elapsed + 1.1;
  sim.fovKick = 6;
  burstCrumbs(sim.playerX, 0.2, sim.playerZ, 12, '#efe7d8', 3.2, false);
  playBeep(320, 0.06, 0.03);
  playBeep(520, 0.08, 0.03);

  if (isTouchPlay.value) {
    return;
  }

  try {
    await lockPointer();
  }
  catch {
  }

}

async function handleReplay() {
  await handleStart(difficultyId.value);
}

function handleBackToLineup() {
  navigateTo({
    name: 'mini-games.list',
  });
}

function handleSurfaceClick() {
  if (phase.value === 'playing' && !isTouchPlay.value && !isPointerLocked.value) {
    lockPointer();
  }
}

</script>


<template>
  <window-base pito="game-controller" title="Minesweeper">
    <div ref="gameSurfaceEl" class="relative h-full min-h-[28rem] overflow-hidden touch-none select-none overscroll-none" :style="{ backgroundColor: sceneTint }" @click="handleSurfaceClick()" @pointerdown="handleSurfacePointerDown($event)" @contextmenu.prevent>

      <tres-canvas shadows :clear-color="sceneTint" class="absolute inset-0" @ready="handleReady($event)" @loop="handleLoop($event)">

        <tres-perspective-camera
          ref="playerCamera"
          :args="[
            56,
            1,
            0.12,
            180,
          ]"
          :position="[
            0,
            2.6,
            -7,
          ]"
        />

        <tres-fog
          :args="[
            sceneTint,
            16,
            78,
          ]"
        />

        <tres-hemisphere-light
          :args="[
            '#d5e8ef',
            '#8a7a64',
            0.78,
          ]"
        />

        <tres-ambient-light :intensity="0.22" />

        <tres-directional-light
          :position="[
            16,
            28,
            10,
          ]"
          :intensity="3.15"
          :cast-shadow="true"
          :shadow-mapSize-width="2048"
          :shadow-mapSize-height="2048"
          :shadow-bias="-0.00025"
          :shadow-camera-near="2"
          :shadow-camera-far="90"
          :shadow-camera-left="-24"
          :shadow-camera-right="24"
          :shadow-camera-top="18"
          :shadow-camera-bottom="-18"
        />

        <tres-mesh
          :position="[
            0,
            -0.24,
            0,
          ]"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              deck.width,
              0.4,
              deck.depth,
            ]"
          />

          <tres-mesh-standard-material
            color="#8d8273"
            :roughness="1"
            :metalness="0"
          />

        </tres-mesh>

        <template v-for="tooth in edgeTeeth" :key="tooth.id">
          <tres-mesh :position="tooth.position" :cast-shadow="true" :receive-shadow="true">

            <tres-box-geometry :args="tooth.size" />

            <tres-mesh-standard-material
              :color="tooth.color"
              :roughness="0.7"
              :metalness="0.04"
              :emissive="tooth.color === '#e07a2f' ? '#5a2208' : '#000000'"
            />

          </tres-mesh>
        </template>

        <template v-for="lamp in lamps" :key="lamp.id">
          <tres-group
            :position="[
              lamp.x,
              -0.04,
              lamp.z,
            ]">

            <tres-mesh
              :position="[
                0,
                1.05,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.16,
                  2.1,
                  0.16,
                ]"
              />

              <tres-mesh-standard-material
                color="#2d2d2d"
                :roughness="0.55"
                :metalness="0.2"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                2.18,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.42,
                  0.22,
                  0.42,
                ]"
              />

              <tres-mesh-standard-material
                color="#ffd27a"
                emissive="#ffb347"
                :emissive-intensity="1.4"
                :roughness="0.35"
                :metalness="0.05"
              />

            </tres-mesh>

          </tres-group>
        </template>

        <template v-if="board">

          <template v-for="cell in board.cells" :key="`${cell.col}-${cell.row}`">
            <tres-group
              :position="[
                cellPosition(cell.col, cell.row, board.cols, board.rows).x,
                0,
                cellPosition(cell.col, cell.row, board.cols, board.rows).z,
              ]">

              <tres-mesh
                :position="[
                  0,
                  tileHeight(cell) / 2,
                  0,
                ]"
                :scale="[
                  1,
                  tileHeight(cell),
                  1,
                ]"
                :cast-shadow="true"
                :receive-shadow="true">

                <tres-box-geometry
                  :args="[
                    field.cell,
                    1,
                    field.cell,
                  ]"
                />

                <tres-mesh-standard-material
                  :color="tileColor(cell)"
                  :roughness="0.86"
                  :metalness="0.02"
                />

              </tres-mesh>

              <template v-if="cell.revealed && !cell.mine && cell.adjacent > 0 && digitSigns[cell.adjacent - 1]">
                <tres-mesh
                  :position="[
                    0,
                    0.46,
                    0,
                  ]"
                  :rotation="[
                    0,
                    digitYaw,
                    0,
                  ]">

                  <tres-plane-geometry
                    :args="[
                      0.52,
                      0.52,
                    ]"
                  />

                  <tres-mesh-basic-material
                    :map="digitSigns[cell.adjacent - 1].texture"
                    :transparent="true"
                    :tone-mapped="false"
                  />

                </tres-mesh>
              </template>

              <template v-if="cell.flagged && !cell.wrongFlag && !cell.hit">

                <tres-mesh
                  :position="[
                    0,
                    0.58,
                    0,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.05,
                      0.44,
                      0.05,
                    ]"
                  />

                  <tres-mesh-standard-material
                    color="#efe7d8"
                    :roughness="0.6"
                  />

                </tres-mesh>

                <tres-mesh
                  :position="[
                    0.16,
                    0.72,
                    0,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.28,
                      0.16,
                      0.04,
                    ]"
                  />

                  <tres-mesh-standard-material
                    color="#d23a2a"
                    :roughness="0.45"
                  />

                </tres-mesh>

              </template>

              <template v-if="cell.revealed && cell.mine && !cell.flagged">
                <tres-mesh
                  :position="[
                    0,
                    0.3,
                    0,
                  ]"
                  :cast-shadow="true">

                  <tres-sphere-geometry
                    :args="[
                      0.2,
                      14,
                      10,
                    ]"
                  />

                  <template v-if="cell.hit">
                    <tres-mesh-standard-material
                      color="#ff4b3a"
                      emissive="#ff2a1a"
                      :emissive-intensity="0.7"
                      :roughness="0.4"
                    />
                  </template>

                  <template v-else>
                    <tres-mesh-standard-material
                      color="#1c1c1c"
                      emissive="#000000"
                      :emissive-intensity="0"
                      :roughness="0.4"
                    />
                  </template>

                </tres-mesh>
              </template>

              <template v-if="cell.wrongFlag">

                <tres-mesh
                  :position="[
                    0,
                    0.56,
                    0,
                  ]"
                  :rotation="[
                    0,
                    0,
                    0.78,
                  ]">

                  <tres-box-geometry
                    :args="[
                      0.46,
                      0.07,
                      0.07,
                    ]"
                  />

                  <tres-mesh-standard-material color="#c4382a" />

                </tres-mesh>

                <tres-mesh
                  :position="[
                    0,
                    0.56,
                    0,
                  ]"
                  :rotation="[
                    0,
                    0,
                    -0.78,
                  ]">

                  <tres-box-geometry
                    :args="[
                      0.46,
                      0.07,
                      0.07,
                    ]"
                  />

                  <tres-mesh-standard-material color="#c4382a" />

                </tres-mesh>

              </template>

            </tres-group>
          </template>

          <tres-mesh ref="highlightMesh" :visible="false">

            <tres-box-geometry
              :args="[
                field.cell + 0.1,
                0.045,
                field.cell + 0.1,
              ]"
            />

            <tres-mesh-standard-material
              color="#e07a2f"
              emissive="#e07a2f"
              :emissive-intensity="0.85"
              :transparent="true"
              :opacity="0.9"
            />

          </tres-mesh>

        </template>

        <tres-group ref="playerGroup" :visible="false">

          <tres-mesh
            :position="[
              0,
              0.74,
              0,
            ]"
            :cast-shadow="true"
            :receive-shadow="true">

            <tres-box-geometry
              :args="[
                0.42,
                0.74,
                0.28,
              ]"
            />

            <tres-mesh-standard-material
              color="#2a2a2a"
              :roughness="0.62"
              :metalness="0.08"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0.2,
              0.96,
              0,
            ]"
            :cast-shadow="true">

            <tres-box-geometry
              :args="[
                0.16,
                0.14,
                0.3,
              ]"
            />

            <tres-mesh-standard-material
              color="#d8d1c5"
              :roughness="0.55"
              :metalness="0.04"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0,
              1.24,
              0,
            ]"
            :cast-shadow="true">

            <tres-box-geometry
              :args="[
                0.28,
                0.28,
                0.28,
              ]"
            />

            <tres-mesh-standard-material
              color="#3a3a3a"
              :roughness="0.58"
              :metalness="0.06"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0,
              1.5,
              0,
            ]"
            :cast-shadow="true">

            <tres-box-geometry
              :args="[
                0.16,
                0.1,
                0.16,
              ]"
            />

            <tres-mesh-standard-material
              color="#c4b8a5"
              :roughness="0.5"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0,
              1.6,
              0.08,
            ]">

            <tres-box-geometry
              :args="[
                0.08,
                0.08,
                0.08,
              ]"
            />

            <tres-mesh-standard-material
              color="#ffe08a"
              emissive="#ffb347"
              :emissive-intensity="1.8"
              :roughness="0.3"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              -0.07,
              1.28,
              0.15,
            ]">

            <tres-box-geometry
              :args="[
                0.07,
                0.07,
                0.05,
              ]"
            />

            <tres-mesh-standard-material
              color="#7fe7ff"
              emissive="#3ad4ff"
              :emissive-intensity="1.6"
              :roughness="0.2"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0.07,
              1.28,
              0.15,
            ]">

            <tres-box-geometry
              :args="[
                0.07,
                0.07,
                0.05,
              ]"
            />

            <tres-mesh-standard-material
              color="#7fe7ff"
              emissive="#3ad4ff"
              :emissive-intensity="1.6"
              :roughness="0.2"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              -0.12,
              0.22,
              0,
            ]"
            :cast-shadow="true">

            <tres-box-geometry
              :args="[
                0.14,
                0.36,
                0.16,
              ]"
            />

            <tres-mesh-standard-material
              color="#1f1f1f"
              :roughness="0.7"
              :metalness="0.04"
            />

          </tres-mesh>

          <tres-mesh
            :position="[
              0.12,
              0.22,
              0,
            ]"
            :cast-shadow="true">

            <tres-box-geometry
              :args="[
                0.14,
                0.36,
                0.16,
              ]"
            />

            <tres-mesh-standard-material
              color="#1f1f1f"
              :roughness="0.7"
              :metalness="0.04"
            />

          </tres-mesh>

        </tres-group>

        <template v-for="crumb in crumbs" :key="crumb.id">
          <tres-mesh :ref="it => bindCrumbMesh(crumb, it)">

            <tres-box-geometry
              :args="[
                crumb.size,
                crumb.size,
                crumb.size,
              ]"
            />

            <tres-mesh-standard-material
              :color="crumb.color"
              :emissive="crumb.spark ? crumb.color : '#000000'"
              :emissive-intensity="crumb.spark ? 1.8 : 0"
              :roughness="0.55"
              :metalness="0.05"
            />

          </tres-mesh>
        </template>

        <template v-if="phase === 'playing' && bannerSign">
          <tres-group ref="playBannerGroup" :visible="!!banner">

            <tres-mesh>

              <tres-box-geometry
                :args="[
                  2.4,
                  0.56,
                  0.1,
                ]"
              />

              <tres-mesh-standard-material
                color="#3a140e"
                :roughness="0.7"
                :metalness="0"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                0,
                0.06,
              ]">

              <tres-plane-geometry
                :args="[
                  2.2,
                  0.46,
                ]"
              />

              <tres-mesh-basic-material
                :map="bannerSign.texture"
                :tone-mapped="false"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                0,
                -0.06,
              ]"
              :rotation="[
                0,
                Math.PI,
                0,
              ]">

              <tres-plane-geometry
                :args="[
                  2.2,
                  0.46,
                ]"
              />

              <tres-mesh-basic-material
                :map="bannerSign.texture"
                :tone-mapped="false"
              />

            </tres-mesh>

          </tres-group>
        </template>

        <tres-group ref="skyGroup">

          <template v-for="island in skyIslands" :key="island.id">
            <tres-mesh :position="island.position" :cast-shadow="true" :receive-shadow="true">

              <tres-box-geometry :args="island.size" />

              <tres-mesh-standard-material
                :color="island.color"
                :roughness="0.96"
                :metalness="0"
              />

            </tres-mesh>
          </template>

          <template v-for="tower in skyTowers" :key="tower.id">
            <tres-mesh :position="tower.position" :cast-shadow="true" :receive-shadow="true">

              <tres-box-geometry :args="tower.size" />

              <tres-mesh-standard-material
                :color="tower.color"
                :roughness="0.92"
                :metalness="0.03"
              />

            </tres-mesh>
          </template>

          <template v-for="cloud in clouds" :key="cloud.id">
            <tres-mesh :position="cloud.position">

              <tres-box-geometry :args="cloud.size" />

              <tres-mesh-standard-material
                color="#eef4f6"
                :roughness="1"
                :metalness="0"
              />

            </tres-mesh>
          </template>

        </tres-group>

        <template v-for="chunk in sunChunks" :key="chunk.id">
          <tres-mesh :position="chunk.position">

            <tres-box-geometry :args="chunk.size" />

            <tres-mesh-standard-material
              color="#ffd36a"
              emissive="#ffb020"
              :emissive-intensity="1.8"
              :roughness="0.4"
              :metalness="0"
            />

          </tres-mesh>
        </template>

        <template v-if="phase !== 'playing'">
          <tres-group
            :position="[
              0,
              0,
              boothAnchor,
            ]"
            :rotation="[
              0,
              Math.PI,
              0,
            ]">

            <template v-if="boardSign">

              <tres-mesh
                :position="[
                  0,
                  3.1,
                  0,
                ]"
                :cast-shadow="true">

                <tres-box-geometry
                  :args="[
                    3.4,
                    1.4,
                    0.12,
                  ]"
                />

                <tres-mesh-standard-material
                  color="#1b1713"
                  :roughness="0.7"
                />

              </tres-mesh>

              <tres-mesh
                :position="[
                  0,
                  3.1,
                  0.08,
                ]">

                <tres-plane-geometry
                  :args="[
                    3.2,
                    1.25,
                  ]"
                />

                <tres-mesh-basic-material
                  :map="boardSign.texture"
                  :tone-mapped="false"
                />

              </tres-mesh>

            </template>

            <template v-if="banner && bannerSign">
              <tres-mesh
                :position="[
                  0,
                  4.05,
                  0.08,
                ]">

                <tres-plane-geometry
                  :args="[
                    2.6,
                    0.62,
                  ]"
                />

                <tres-mesh-basic-material
                  :map="bannerSign.texture"
                  :tone-mapped="false"
                />

              </tres-mesh>
            </template>

            <template v-if="phase === 'menu' && beginnerSign && intermediateSign && expertSign">
              <template v-for="(choice, index) in difficulties" :key="choice.id">
                <tres-group
                  :position="[
                    0,
                    1.9 - index * 0.7,
                    0.55,
                  ]"
                  :scale="hoveredWorldButton === choice.id ? 1.06 : 1"
                  @click="handleStart(choice.id)"
                  @pointerdown="handleWorldButtonEnter(choice.id)"
                  @pointerenter="handleWorldButtonEnter(choice.id)"
                  @pointerleave="handleWorldButtonLeave(choice.id)"
                  @pointerup="handleWorldButtonLeave(choice.id)">

                  <tres-mesh :cast-shadow="true">

                    <tres-box-geometry
                      :args="[
                        2.5,
                        0.56,
                        0.2,
                      ]"
                    />

                    <tres-mesh-standard-material
                      :color="hoveredWorldButton === choice.id ? '#3d8a3a' : '#2c5f2a'"
                      :emissive="hoveredWorldButton === choice.id ? '#1d4a1c' : '#0d220c'"
                      :roughness="0.55"
                    />

                  </tres-mesh>

                  <tres-mesh
                    :position="[
                      0,
                      0,
                      0.12,
                    ]">

                    <tres-plane-geometry
                      :args="[
                        2.35,
                        0.46,
                      ]"
                    />

                    <template v-if="choice.id === 'beginner'">
                      <tres-mesh-basic-material
                        :map="beginnerSign.texture"
                        :tone-mapped="false"
                      />
                    </template>

                    <template v-else-if="choice.id === 'intermediate'">
                      <tres-mesh-basic-material
                        :map="intermediateSign.texture"
                        :tone-mapped="false"
                      />
                    </template>

                    <template v-else>
                      <tres-mesh-basic-material
                        :map="expertSign.texture"
                        :tone-mapped="false"
                      />
                    </template>

                  </tres-mesh>

                </tres-group>
              </template>
            </template>

            <template v-if="phase === 'over' && againSign && backSign">

              <tres-group
                :position="[
                  0,
                  1.25,
                  0.55,
                ]"
                :scale="hoveredWorldButton === 'again' ? 1.06 : 1"
                @click="handleReplay()"
                @pointerdown="handleWorldButtonEnter('again')"
                @pointerenter="handleWorldButtonEnter('again')"
                @pointerleave="handleWorldButtonLeave('again')"
                @pointerup="handleWorldButtonLeave('again')">

                <tres-mesh :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      2.5,
                      0.56,
                      0.2,
                    ]"
                  />

                  <tres-mesh-standard-material
                    :color="hoveredWorldButton === 'again' ? '#3d8a3a' : '#2c5f2a'"
                    :emissive="hoveredWorldButton === 'again' ? '#1d4a1c' : '#0d220c'"
                    :roughness="0.55"
                  />

                </tres-mesh>

                <tres-mesh
                  :position="[
                    0,
                    0,
                    0.12,
                  ]">

                  <tres-plane-geometry
                    :args="[
                      2.35,
                      0.46,
                    ]"
                  />

                  <tres-mesh-basic-material
                    :map="againSign.texture"
                    :tone-mapped="false"
                  />

                </tres-mesh>

              </tres-group>

              <tres-group
                :position="[
                  0,
                  0.5,
                  0.55,
                ]"
                :scale="hoveredWorldButton === 'back' ? 1.06 : 1"
                @click="handleBackToLineup()"
                @pointerdown="handleWorldButtonEnter('back')"
                @pointerenter="handleWorldButtonEnter('back')"
                @pointerleave="handleWorldButtonLeave('back')"
                @pointerup="handleWorldButtonLeave('back')">

                <tres-mesh :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      2.5,
                      0.56,
                      0.2,
                    ]"
                  />

                  <tres-mesh-standard-material
                    :color="hoveredWorldButton === 'back' ? '#6a5340' : '#3d3228'"
                    :emissive="hoveredWorldButton === 'back' ? '#2a2018' : '#100c09'"
                    :roughness="0.6"
                  />

                </tres-mesh>

                <tres-mesh
                  :position="[
                    0,
                    0,
                    0.12,
                  ]">

                  <tres-plane-geometry
                    :args="[
                      2.35,
                      0.46,
                    ]"
                  />

                  <tres-mesh-basic-material
                    :map="backSign.texture"
                    :tone-mapped="false"
                  />

                </tres-mesh>

              </tres-group>

            </template>

          </tres-group>
        </template>

      </tres-canvas>

      <div
        class="absolute inset-0 pointer-events-none"
        :style="{ boxShadow: `inset 0 0 140px rgb(0 0 0 / ${vignette}), inset 0 0 0 9999px rgb(${flashColor} / ${flashOpacity})` }"
      />

      <template v-if="phase !== 'menu'">
        <div class="pointer-events-none absolute left-[max(0.75rem,env(safe-area-inset-left))] top-3 flex gap-2">

          <p class="rounded-md bg-black/55 px-3 py-1 font-mono text-sm font-black tracking-[0.16em] text-[#ffe08a]">
            MINES {{ minesText }}
          </p>

          <p class="rounded-md bg-black/55 px-3 py-1 font-mono text-sm font-black tracking-[0.16em] text-[#efe7d8]">
            TIME {{ clockText }}
          </p>

        </div>
      </template>

      <template v-if="phase === 'playing' && isTouchPlay">

        <div
          class="absolute inset-y-0 left-0 w-[48%] touch-none pointer-events-auto"
          @pointerdown="handleMovePointerDown($event)"
          @pointermove="handleMovePointerMove($event)"
          @pointerup="handleMovePointerUp($event)"
          @pointercancel="handleMovePointerUp($event)"
        />

        <div
          class="absolute inset-y-0 right-0 w-[48%] touch-none pointer-events-auto"
          @pointerdown="handleLookPointerDown($event)"
          @pointermove="handleLookPointerMove($event)"
          @pointerup="handleLookPointerUp($event)"
          @pointercancel="handleLookPointerUp($event)"
        />

        <button type="button" class="absolute bottom-[max(6.75rem,calc(env(safe-area-inset-bottom)+5.25rem))] left-1/2 z-10 size-16 -translate-x-[120%] rounded-full border-2 border-[#e07a2f] bg-[#efe7d8]/95 text-[10px] font-black tracking-[0.14em] text-[#1b1713]" @pointerdown="handleJumpPointer($event)">
          JUMP
        </button>

        <button type="button" class="absolute bottom-[max(6.75rem,calc(env(safe-area-inset-bottom)+5.25rem))] left-1/2 z-10 size-16 translate-x-[20%] rounded-full border-2 border-[#efe7d8]/80 bg-[#d23a2a]/90 text-[10px] font-black tracking-[0.14em] text-[#fff6d0]" @pointerdown="handleFlagPointer($event)">
          FLAG
        </button>

        <template v-if="moveStick.active">
          <div
            class="absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e07a2f]/80 bg-black/40 shadow-[inset_0_0_22px_rgb(0_0_0/0.4)] pointer-events-none"
            :style="{
              left: `${moveStick.baseX}px`,
              top: `${moveStick.baseY}px`,
            }">
            <div
              class="absolute left-1/2 top-1/2 size-11 rounded-full border border-[#e07a2f] bg-[#efe7d8]/95"
              :style="{ transform: `translate(calc(-50% + ${moveStick.knobX}px), calc(-50% + ${moveStick.knobY}px))` }"
            />
          </div>
        </template>

        <template v-else>
          <div class="absolute left-[max(1.25rem,env(safe-area-inset-left))] bottom-[max(1.5rem,env(safe-area-inset-bottom))] size-28 rounded-full border-2 border-[#e07a2f]/45 bg-black/25 pointer-events-none">

            <div class="absolute left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e07a2f]/70 bg-[#efe7d8]/70" />

            <p class="absolute inset-x-0 -bottom-5 text-center text-[10px] font-bold tracking-[0.22em] text-white/70">
              MOVE
            </p>

          </div>
        </template>

        <template v-if="lookStick.active">
          <div
            class="absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#efe7d8]/55 bg-black/30 shadow-[inset_0_0_22px_rgb(0_0_0/0.35)] pointer-events-none"
            :style="{
              left: `${lookStick.baseX}px`,
              top: `${lookStick.baseY}px`,
            }">
            <div
              class="absolute left-1/2 top-1/2 size-11 rounded-full border border-[#efe7d8]/80 bg-[#e07a2f]/90"
              :style="{ transform: `translate(calc(-50% + ${lookStick.knobX}px), calc(-50% + ${lookStick.knobY}px))` }"
            />
          </div>
        </template>

        <template v-else>
          <div class="absolute right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.5rem,env(safe-area-inset-bottom))] size-28 rounded-full border-2 border-[#efe7d8]/35 bg-black/20 pointer-events-none">

            <div class="absolute left-1/2 top-1/2 size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#efe7d8]/60 bg-[#e07a2f]/65" />

            <p class="absolute inset-x-0 -bottom-5 text-center text-[10px] font-bold tracking-[0.22em] text-white/70">
              LOOK
            </p>

          </div>
        </template>

      </template>

    </div>
  </window-base>
</template>
