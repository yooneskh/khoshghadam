<script setup>

/* responsibility */

// Plays a turn-based night
// on a floating grid.


/* page */

definePageMeta({
  name: 'mini-games.last-lamp',
});


/* seo */

useHead({
  title: 'Last Lamp',
});

useSeoMeta({
  description: 'A turn-based night on a floating grid. Plant a lamp, or the tile drops. Reach the stair.',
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
          'name': 'Last Lamp',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/minigames/last-lamp',
            'name': 'Last Lamp',
          },
        },
      ],
    },
    {
      '@type': 'VideoGame',
      'name': 'Last Lamp',
      'description': 'A turn-based night on a floating grid. Plant a lamp, or the tile drops. Reach the stair.',
      'url': 'https://khoshghadam.com/minigames/last-lamp',
      'gamePlatform': 'Web browser',
      'playMode': 'SinglePlayer',
    },
  ],
});


/* score */

const bestTurns = useLocalStorage(`--${useAppConfig().brand.id}-minigames-last-lamp-best-turns--`, {
  wick: -1,
  vigil: -1,
  blackout: -1,
});

const flashOpacity = ref(0);
const flashColor = ref('255 255 255');
const banner = ref('');
const sceneTint = ref('#243644');
const vignette = ref(0.42);


/* state */

const phase = ref('menu');
const overReason = ref('lose');
const difficultyId = ref('wick');
const busy = ref(false);
const pose = ref({});


const sim = {
  yaw: 0.15,
  pitch: 0.92,
  dragging: false,
  moved: false,
  suppressClick: false,
  lastX: 0,
  lastY: 0,
  shake: 0,
  x: 0,
  z: 0,
  face: 0,
  drop: 0,
  dropping: false,
  elapsed: 0,
  bannerUntil: 0,
};


/* input */

const isCoarsePointer = useMediaQuery('(pointer: coarse)');
const isHoverless = useMediaQuery('(hover: none)');


const isTouchPlay = computed(() => {
  return isCoarsePointer.value || isHoverless.value;
});


useEventListener(window, 'keydown', handleKeydown, {
  passive: false,
});


function handleKeydown(event) {

  if (phase.value !== 'playing') {
    return;
  }

  if (event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
    event.preventDefault();
  }

  if (event.repeat || busy.value || !board.value) {
    return;
  }


  const col = board.value.player.col;
  const row = board.value.player.row;

  if (event.code === 'KeyW' || event.code === 'ArrowUp') {
    commit({
      type: 'step',
      col,
      row: row + 1,
    });
  }
  else if (event.code === 'KeyS' || event.code === 'ArrowDown') {
    commit({
      type: 'step',
      col,
      row: row - 1,
    });
  }
  else if (event.code === 'KeyA' || event.code === 'ArrowLeft') {
    commit({
      type: 'step',
      col: col - 1,
      row,
    });
  }
  else if (event.code === 'KeyD' || event.code === 'ArrowRight') {
    commit({
      type: 'step',
      col: col + 1,
      row,
    });
  }
  else if (event.code === 'KeyF') {
    commit({
      type: 'plant',
    });
  }
  else if (event.code === 'KeyR') {
    commit({
      type: 'take',
    });
  }

}

function handleOrbitDown(event) {

  if (event.button !== 0) {
    return;
  }

  sim.dragging = true;
  sim.moved = false;
  sim.lastX = event.clientX;
  sim.lastY = event.clientY;

}

function handleOrbitMove(event) {

  if (!sim.dragging || phase.value !== 'playing') {
    return;
  }


  const dx = event.clientX - sim.lastX;
  const dy = event.clientY - sim.lastY;

  if (Math.hypot(dx, dy) > 5) {
    sim.moved = true;
  }

  if (!sim.moved) {
    return;
  }


  sim.yaw -= dx * 0.005;
  sim.pitch = radClamp(sim.pitch + dy * 0.004, 0.42, 1.2);
  sim.lastX = event.clientX;
  sim.lastY = event.clientY;

}

function handleOrbitUp() {
  sim.dragging = false;
  sim.suppressClick = sim.moved;
}

function handleLampPointer(event) {

  event.preventDefault();
  event.stopPropagation();

  commit({
    type: 'plant',
  });

}

function handleTakePointer(event) {

  event.preventDefault();
  event.stopPropagation();

  commit({
    type: 'take',
  });

}


/* field */

import { difficulties, createBoard, canStep, play } from '../../libs/last-lamp-rules';
import { playBeep, closeAudioContext } from '../../libs/runned-over-audio';


const field = {
  cell: 1.12,
  gap: 0.08,
};

const stride = field.cell + field.gap;
const board = ref(createBoard(difficulties[0]));


const deck = computed(() => {

  const span = (count) => (count - 1) * stride + field.cell + 1.5;

  return {
    width: span(board.value.cols),
    depth: span(board.value.rows),
  };

});

const lampsLeft = computed(() => {
  return String(board.value?.lampsInHand ?? 0).padStart(2, '0');
});

const turnsText = computed(() => {
  return formatTurns(board.value?.turn ?? 0);
});

const legalSteps = computed(() => {

  if (phase.value !== 'playing' || busy.value || !board.value) {
    return [];
  }


  const steps = [];

  for (const [colOffset, rowOffset] of [
    [
      1,
      0,
    ],
    [
      -1,
      0,
    ],
    [
      0,
      1,
    ],
    [
      0,
      -1,
    ],
  ]) {

    const col = board.value.player.col + colOffset;
    const row = board.value.player.row + rowOffset;

    if (!canStep(board.value, col, row)) {
      continue;
    }

    steps.push({
      id: `${col}-${row}`,
      col,
      row,
    });

  }

  return steps;

});

const boothAnchor = computed(() => {
  return fieldOrigin(board.value.cols, board.value.rows).z - 1.8;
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

function cellId(col, row) {
  return `${col}-${row}`;
}

function poseOf(cell) {
  return pose.value[cellId(cell.col, cell.row)] ?? -1;
}

function tileHeight(cell) {
  if (poseOf(cell) >= 2) {
    return 0.14;
  }
  else if (poseOf(cell) === 1) {
    return 0.24;
  }
  else {
    return 0.36;
  }
}

function tileColor(cell) {
  if (cell.stair) {
    return '#efe7d8';
  }
  else if (poseOf(cell) >= 2) {
    return '#3a342c';
  }
  else if (poseOf(cell) === 1) {
    return '#6d624f';
  }
  else {
    return '#8ea0b0';
  }
}

function formatTurns(value) {
  return String(radClamp(Math.floor(value), 0, 999)).padStart(3, '0');
}

function bestFor(id) {

  const value = Number(bestTurns.value?.[id]);

  if (Number.isFinite(value) && value >= 0) {
    return value;
  }
  else {
    return -1;
  }

}

function bestLine(id) {

  const turns = bestFor(id);

  if (turns < 0) {
    return 'BEST ---';
  }
  else {
    return `BEST ${formatTurns(turns)}`;
  }

}

function rememberPose(nextBoard) {
  pose.value = radObjectify(nextBoard.cells, (cell) => cellId(cell.col, cell.row), (cell) => cell.gone ? -1 : cell.sink);
}

function snapActor() {
  const place = cellPosition(board.value.player.col, board.value.player.row, board.value.cols, board.value.rows);
  sim.x = place.x;
  sim.z = place.z;
  sim.face = 0;
  sim.drop = 0;
  sim.dropping = false;
}

function handleTile(cell) {

  if (sim.suppressClick) {
    sim.suppressClick = false;
    return;
  }

  if (cell.col === board.value.player.col && cell.row === board.value.player.row) {

    if (cell.lamp) {
      commit({
        type: 'take',
      });
    }
    else {
      commit({
        type: 'plant',
      });
    }

    return;

  }

  commit({
    type: 'step',
    col: cell.col,
    row: cell.row,
  });

}

async function commit(action) {

  if (phase.value !== 'playing' || busy.value || !board.value) {
    return;
  }


  const fromCol = board.value.player.col;
  const fromRow = board.value.player.row;
  const result = play(board.value, action);

  if (result.kind === 'none') {
    playBeep(150, 0.05, 0.016);
    return;
  }


  if (action.type === 'step') {
    sim.face = Math.atan2(action.col - fromCol, action.row - fromRow);
  }

  if (action.type === 'plant') {
    playBeep(420, 0.05, 0.02);
  }

  if (action.type === 'take') {
    playBeep(240, 0.05, 0.018);
  }


  busy.value = true;
  await radSleep(280);
  rememberPose(board.value);

  for (const spot of result.fallen) {
    const place = cellPosition(spot.col, spot.row, board.value.cols, board.value.rows);
    burstCrumbs(place.x, 0.2, place.z, 8, '#8d8273', 2.4, false);
  }

  if (result.kind === 'win') {
    finishRound('win');
  }
  else if (result.kind === 'lose') {
    burstCrumbs(sim.x, 0.4, sim.z, 14, '#2a2a2a', 4.2, false);
    finishRound('lose');
  }


  await radSleep(180);
  busy.value = false;

}


rememberPose(board.value);


/* world */

import { clouds, skyIslands, moonChunks } from '../../libs/last-lamp-world';


const skyGroup = shallowRef();
const playerGroup = shallowRef();
const playBannerGroup = shallowRef();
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

  group.position.set(sim.x, 2.35 - sim.drop, sim.z);
  group.rotation.y = playerCamera.value?.rotation.y || 0;

}

function updateActor(step) {

  if (!playerGroup.value || !board.value) {
    return;
  }


  const place = cellPosition(board.value.player.col, board.value.player.row, board.value.cols, board.value.rows);
  const follow = Math.min(1, step * 8);
  sim.x = radLerp(sim.x, place.x, follow);
  sim.z = radLerp(sim.z, place.z, follow);

  if (sim.dropping) {
    sim.drop = Math.min(6, sim.drop + step * 3.2);
  }

  playerGroup.value.position.set(sim.x, -sim.drop, sim.z);
  playerGroup.value.rotation.y = radLerp(playerGroup.value.rotation.y, sim.face, follow);
  playerGroup.value.visible = phase.value === 'playing' || (phase.value === 'over' && overReason.value === 'win');

}

function setFog(near, far) {

  const fog = playerCamera.value?.parent?.fog;

  if (!fog) {
    return;
  }

  fog.near = near;
  fog.far = far;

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

function updateOrbitCamera(step) {

  if (!playerCamera.value || !board.value) {
    return;
  }


  const distance = Math.max(board.value.cols, board.value.rows) * stride * 0.98;
  const flat = Math.cos(sim.pitch);
  const shakeX = (Math.random() - 0.5) * sim.shake;
  const shakeY = (Math.random() - 0.5) * sim.shake;
  const camera = playerCamera.value;
  const follow = Math.min(1, step * 6);

  camera.position.x = radLerp(camera.position.x, Math.sin(sim.yaw) * flat * distance + shakeX, follow);
  camera.position.y = radLerp(camera.position.y, 0.4 + Math.sin(sim.pitch) * distance + shakeY, follow);
  camera.position.z = radLerp(camera.position.z, Math.cos(sim.yaw) * flat * distance, follow);
  camera.fov = radLerp(camera.fov, 46, follow);
  camera.updateProjectionMatrix();
  camera.lookAt(0, 0.2, 0);
  camera.updateMatrixWorld();

}

function updateBoothCamera(step, elapsed) {

  if (!playerCamera.value) {
    return;
  }


  const camera = playerCamera.value;
  const breathe = Math.sin(elapsed * 0.62) * 0.04;
  const follow = Math.min(1, step * 2.3);
  const lookZ = boothAnchor.value;

  camera.position.x = radLerp(camera.position.x, 0, follow);
  camera.position.y = radLerp(camera.position.y, 2.2 + breathe, follow);
  camera.position.z = radLerp(camera.position.z, lookZ - 6.4, follow);
  camera.fov = radLerp(camera.fov, 42, follow);
  camera.updateProjectionMatrix();
  camera.lookAt(0, 2.05 + breathe * 0.2, lookZ);
  camera.updateMatrixWorld();

}


/* signs */

import { createSign, fillParagraph, paintPanel, paintButton } from '../../libs/runned-over-signs';


const boardSign = shallowRef(null);
const bannerSign = shallowRef(null);
const wickSign = shallowRef(null);
const vigilSign = shallowRef(null);
const blackoutSign = shallowRef(null);
const againSign = shallowRef(null);
const backSign = shallowRef(null);
const hoveredWorldButton = ref('');


watchImmediate(
  () => [
    phase.value,
    banner.value,
    overReason.value,
    difficultyId.value,
    hoveredWorldButton.value,
    bestTurns.value,
  ],
  paintAllSigns,
);

onMounted(() => {
  boardSign.value = createSign(1024, 420);
  bannerSign.value = createSign(1024, 256);
  wickSign.value = createSign(1024, 320);
  vigilSign.value = createSign(1024, 320);
  blackoutSign.value = createSign(1024, 320);
  againSign.value = createSign(1024, 320);
  backSign.value = createSign(1024, 320);
  paintAllSigns();
});


function signFor(id) {
  if (id === 'wick') {
    return wickSign.value;
  }
  else if (id === 'vigil') {
    return vigilSign.value;
  }
  else {
    return blackoutSign.value;
  }
}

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

function paintBoardSign() {
  paintPanel(boardSign.value, '#1b1713', (ctx, canvas) => {
    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 72px ui-sans-serif, system-ui';
    ctx.fillText('LAST LAMP', canvas.width / 2, 78);
    ctx.fillStyle = '#efe7d8';
    ctx.font = '700 28px ui-sans-serif, system-ui';
    fillParagraph(ctx, 'You do not glow. Plant a lamp, or the tile drops. Reach the stair.', canvas.width / 2, 150, canvas.width - 150, 38);
    ctx.fillStyle = '#c4b8a5';
    ctx.font = '800 26px ui-sans-serif, system-ui';
    ctx.fillText(`Wick ${bestLine('wick')}`, canvas.width / 2, 268);
    ctx.fillText(`Vigil ${bestLine('vigil')}`, canvas.width / 2, 312);
    ctx.fillText(`Blackout ${bestLine('blackout')}`, canvas.width / 2, 356);
    ctx.fillStyle = '#8d8273';
    ctx.font = '700 22px ui-sans-serif, system-ui';
    ctx.fillText('Up runs toward the stair. F plants. R takes.', canvas.width / 2, 392);
  });
}

function paintBanner() {
  paintPanel(bannerSign.value, '#3a140e', (ctx, canvas) => {
    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 84px ui-sans-serif, system-ui';
    ctx.fillText(banner.value || '', canvas.width / 2, canvas.height / 2);
  });
}

function paintAllSigns() {
  paintBoardSign();
  paintBanner();
  paintChoice(wickSign.value, 'WICK', hoveredWorldButton.value === 'wick');
  paintChoice(vigilSign.value, 'VIGIL', hoveredWorldButton.value === 'vigil');
  paintChoice(blackoutSign.value, 'BLACKOUT', hoveredWorldButton.value === 'blackout');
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

function finishRound(reason) {

  if (phase.value !== 'playing') {
    return;
  }


  phase.value = 'over';
  overReason.value = reason;
  sim.shake = reason === 'lose' ? 0.5 : 0.12;
  flashColor.value = reason === 'lose' ? '180 210 230' : '255 224 138';
  flashOpacity.value = reason === 'lose' ? 0.55 : 0.34;
  banner.value = reason === 'lose' ? 'FALL' : 'CLEAR';
  vignette.value = 0.66;

  if (reason === 'lose') {
    sim.dropping = true;
    playBeep(90, 0.18, 0.04);
    playBeep(48, 0.28, 0.035);
  }
  else {

    const turns = board.value.turn;
    const previous = bestFor(difficultyId.value);

    if (previous < 0 || turns < previous) {
      bestTurns.value = {
        ...bestTurns.value,
        [difficultyId.value]: turns,
      };
    }

    burstCrumbs(sim.x, 0.8, sim.z, 12, '#efe7d8', 3.2, false);
    burstCrumbs(sim.x, 0.9, sim.z, 8, '#ffd36a', 4, true);
    playBeep(520, 0.08, 0.03);
    playBeep(780, 0.1, 0.03);

  }

}


/* loop */

onBeforeUnmount(() => {

  closeAudioContext();

  if (import.meta.client) {
    document.body.style.cursor = '';
  }


  const signs = [
    boardSign.value,
    bannerSign.value,
    wickSign.value,
    vigilSign.value,
    blackoutSign.value,
    againSign.value,
    backSign.value,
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
    renderer.toneMappingExposure = 1.02;
  }

}

function handleLoop({ delta, elapsed }) {

  const raw = Math.min(delta || 0.016, 0.05);
  sim.elapsed = elapsed;
  updateSky(elapsed);
  updateCrumbs(raw);
  sim.shake = Math.max(0, sim.shake - raw * 1.7);
  flashOpacity.value = Math.max(0, flashOpacity.value - raw * 1.05);
  vignette.value = radLerp(vignette.value, phase.value === 'playing' ? 0.46 : 0.55, Math.min(1, raw * 3));

  if (phase.value !== 'playing') {
    setFog(18, 72);
    updateBoothCamera(raw, elapsed);
    updateActor(raw);
    return;
  }

  if (banner.value && elapsed > sim.bannerUntil) {
    banner.value = '';
  }

  setFog(12, 46);
  updateOrbitCamera(raw);
  updateActor(raw);
  updatePlayBanner();

}


/* handlers */

function handleStart(id) {
  const picked = difficulties.find(it => it.id === id) || difficulties[0];
  difficultyId.value = picked.id;
  board.value = createBoard(picked);
  rememberPose(board.value);
  snapActor();
  phase.value = 'playing';
  overReason.value = 'lose';
  busy.value = false;
  banner.value = 'NIGHT FALLS';
  sim.bannerUntil = sim.elapsed + 1.1;
  sim.shake = 0;
  sim.dropping = false;
  sim.drop = 0;
  flashOpacity.value = 0;
  crumbs.value = [];
  playBeep(280, 0.06, 0.03);
  playBeep(180, 0.08, 0.03);
}

function handleReplay() {
  handleStart(difficultyId.value);
}

function handleBackToLineup() {
  navigateTo({
    name: 'mini-games.list',
  });
}

</script>


<template>
  <window-base pito="game-controller" title="Last Lamp">
    <div class="relative h-full min-h-[28rem] overflow-hidden touch-none select-none overscroll-none" :style="{ backgroundColor: sceneTint }" @pointerdown="handleOrbitDown($event)" @pointermove="handleOrbitMove($event)" @pointerup="handleOrbitUp()" @pointercancel="handleOrbitUp()" @contextmenu.prevent>

      <tres-canvas shadows :clear-color="sceneTint" class="absolute inset-0" @ready="handleReady($event)" @loop="handleLoop($event)">

        <tres-perspective-camera
          ref="playerCamera"
          :args="[
            46,
            1,
            0.12,
            180,
          ]"
          :position="[
            0,
            2.4,
            -8,
          ]"
        />

        <tres-fog
          :args="[
            sceneTint,
            18,
            72,
          ]"
        />

        <tres-hemisphere-light
          :args="[
            '#9eb4c4',
            '#3a342c',
            0.55,
          ]"
        />

        <tres-ambient-light :intensity="0.18" />

        <tres-directional-light
          :position="[
            -12,
            22,
            8,
          ]"
          :intensity="2.4"
          :cast-shadow="true"
          :shadow-mapSize-width="2048"
          :shadow-mapSize-height="2048"
          :shadow-bias="-0.00025"
          :shadow-camera-near="2"
          :shadow-camera-far="80"
          :shadow-camera-left="-22"
          :shadow-camera-right="22"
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
            color="#5c564c"
            :roughness="1"
            :metalness="0"
          />

        </tres-mesh>

        <template v-for="cell in board.cells" :key="cellId(cell.col, cell.row)">
          <template v-if="poseOf(cell) >= 0">
            <tres-group
              :position="[
                cellPosition(cell.col, cell.row, board.cols, board.rows).x,
                0,
                cellPosition(cell.col, cell.row, board.cols, board.rows).z,
              ]"
              @click="handleTile(cell)">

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
                  :emissive="cell.stair ? '#5a4a32' : '#000000'"
                  :emissive-intensity="cell.stair ? 0.35 : 0"
                  :roughness="0.86"
                  :metalness="0.02"
                />

              </tres-mesh>

              <template v-if="cell.stair">

                <tres-mesh
                  :position="[
                    0,
                    tileHeight(cell) + 0.08,
                    0.18,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.86,
                      0.12,
                      0.28,
                    ]"
                  />

                  <tres-mesh-standard-material
                    color="#efe7d8"
                    :roughness="0.7"
                  />

                </tres-mesh>

                <tres-mesh
                  :position="[
                    0,
                    tileHeight(cell) + 0.2,
                    -0.02,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.64,
                      0.12,
                      0.28,
                    ]"
                  />

                  <tres-mesh-standard-material
                    color="#fff6d0"
                    emissive="#ffd36a"
                    :emissive-intensity="0.45"
                    :roughness="0.55"
                  />

                </tres-mesh>

              </template>

              <template v-if="cell.lamp">

                <tres-mesh
                  :position="[
                    0,
                    tileHeight(cell) + 0.42,
                    0,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.1,
                      0.84,
                      0.1,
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
                    tileHeight(cell) + 0.92,
                    0,
                  ]"
                  :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      0.36,
                      0.18,
                      0.36,
                    ]"
                  />

                  <tres-mesh-standard-material
                    color="#ffd27a"
                    emissive="#ffb347"
                    :emissive-intensity="1.6"
                    :roughness="0.35"
                  />

                </tres-mesh>

              </template>

            </tres-group>
          </template>
        </template>

        <template v-for="step in legalSteps" :key="step.id">
          <tres-mesh
            :position="[
              cellPosition(step.col, step.row, board.cols, board.rows).x,
              0.4,
              cellPosition(step.col, step.row, board.cols, board.rows).z,
            ]">

            <tres-box-geometry
              :args="[
                field.cell + 0.06,
                0.04,
                field.cell + 0.06,
              ]"
            />

            <tres-mesh-standard-material
              color="#e07a2f"
              emissive="#e07a2f"
              :emissive-intensity="0.8"
              :transparent="true"
              :opacity="0.85"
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
            :cast-shadow="true">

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
              :emissive-intensity="1.5"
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
              :emissive-intensity="1.5"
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
            />

          </tres-mesh>
        </template>

        <template v-if="phase === 'playing' && banner && bannerSign">
          <tres-group ref="playBannerGroup" :visible="!!banner">

            <tres-mesh>

              <tres-box-geometry
                :args="[
                  2.6,
                  0.52,
                  0.1,
                ]"
              />

              <tres-mesh-standard-material
                color="#3a140e"
                :roughness="0.7"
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
                  2.4,
                  0.42,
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
                  2.4,
                  0.42,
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
            <tres-mesh :position="island.position">

              <tres-box-geometry :args="island.size" />

              <tres-mesh-standard-material
                :color="island.color"
                :roughness="0.96"
              />

            </tres-mesh>
          </template>

          <template v-for="cloud in clouds" :key="cloud.id">
            <tres-mesh :position="cloud.position">

              <tres-box-geometry :args="cloud.size" />

              <tres-mesh-standard-material
                color="#d5dee4"
                :roughness="1"
              />

            </tres-mesh>
          </template>

        </tres-group>

        <template v-for="chunk in moonChunks" :key="chunk.id">
          <tres-mesh :position="chunk.position">

            <tres-box-geometry :args="chunk.size" />

            <tres-mesh-standard-material
              color="#e7eef2"
              emissive="#c9d6de"
              :emissive-intensity="1.15"
              :roughness="0.45"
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
                  3.15,
                  0,
                ]"
                :cast-shadow="true">

                <tres-box-geometry
                  :args="[
                    3.5,
                    1.55,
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
                  3.15,
                  0.08,
                ]">

                <tres-plane-geometry
                  :args="[
                    3.28,
                    1.38,
                  ]"
                />

                <tres-mesh-basic-material
                  :map="boardSign.texture"
                  :tone-mapped="false"
                />

              </tres-mesh>

            </template>

            <template v-if="banner && bannerSign && phase === 'over'">
              <tres-mesh
                :position="[
                  0,
                  4.15,
                  0.08,
                ]">

                <tres-plane-geometry
                  :args="[
                    2.6,
                    0.58,
                  ]"
                />

                <tres-mesh-basic-material
                  :map="bannerSign.texture"
                  :tone-mapped="false"
                />

              </tres-mesh>
            </template>

            <template v-if="phase === 'menu'">
              <template v-for="(choice, index) in difficulties" :key="choice.id">
                <template v-if="signFor(choice.id)">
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

                      <tres-mesh-basic-material
                        :map="signFor(choice.id).texture"
                        :tone-mapped="false"
                      />

                    </tres-mesh>

                  </tres-group>
                </template>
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
            LAMPS {{ lampsLeft }}
          </p>

          <p class="rounded-md bg-black/55 px-3 py-1 font-mono text-sm font-black tracking-[0.16em] text-[#efe7d8]">
            TURNS {{ turnsText }}
          </p>

        </div>
      </template>

      <template v-if="phase === 'playing' && isTouchPlay">

        <button type="button" class="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-10 size-16 -translate-x-[120%] rounded-full border-2 border-[#e07a2f] bg-[#efe7d8]/95 text-[10px] font-black tracking-[0.14em] text-[#1b1713]" @pointerdown="handleLampPointer($event)">
          LAMP
        </button>

        <button type="button" class="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-10 size-16 translate-x-[20%] rounded-full border-2 border-[#efe7d8]/80 bg-[#1b1713]/90 text-[10px] font-black tracking-[0.14em] text-[#ffe08a]" @pointerdown="handleTakePointer($event)">
          TAKE
        </button>

      </template>

    </div>
  </window-base>
</template>
