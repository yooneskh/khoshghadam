<script setup>

/* responsibility */

// Plays Reversi on a stone court.
// Dawn is local. Dusk is the house opponent.


/* page */

definePageMeta({
  name: 'mini-games.reversi',
});


/* seo */

useHead({
  title: 'Reversi',
});

useSeoMeta({
  description: 'A blocky dusk-and-dawn Reversi board. Play offline against the house. Most discs wins.',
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
          'name': 'Reversi',
          'item': {
            '@type': 'WebPage',
            '@id': 'https://khoshghadam.com/minigames/reversi',
            'name': 'Reversi',
          },
        },
      ],
    },
    {
      '@type': 'VideoGame',
      'name': 'Reversi',
      'description': 'A blocky dusk-and-dawn Reversi board. Play offline against the house. Most discs wins.',
      'url': 'https://khoshghadam.com/minigames/reversi',
      'gamePlatform': 'Web browser',
      'playMode': 'SinglePlayer',
    },
  ],
});


/* state */

import { createMatch } from '../../libs/reversi-rules';


const phase = ref('menu');
const overReason = ref('');
const busy = ref(false);
const banner = ref('');
const match = ref(createMatch());
const flipProgress = ref({});
const sceneTint = ref('#243044');
const flashOpacity = ref(0);
const flashColor = ref('255 224 138');
const vignette = ref(0.55);
const flameLift = ref(0);
const markerBob = ref(0);
const hoveredWorldButton = ref('');


const playYaw = 0;
const playFov = 40;
const playTilt = Math.tan((16 * Math.PI) / 180);


const sim = {
  yaw: playYaw,
  dragging: false,
  moved: false,
  suppressClick: false,
  lastX: 0,
  lastY: 0,
  shake: 0,
  elapsed: 0,
  bannerUntil: 0,
};


/* court */

import { DAWN, DUSK, EMPTY, SIZE, discCounts, legalMoves, turnStatus } from '../../libs/reversi-rules';


const court = {
  cell: 1.02,
  gap: 0.1,
};

const stride = court.cell + court.gap;
const span = (SIZE - 1) * stride + court.cell;
const plinthSize = span + 1.7;
const reach = span / 2 + 1.2;
const boothZ = -(span / 2 + 2.9);
const wallLength = reach * 2 - 0.85;

const braziers = [
  {
    id: 'north-west',
    x: -reach,
    z: -reach,
  },
  {
    id: 'north-east',
    x: reach,
    z: -reach,
  },
  {
    id: 'south-west',
    x: -reach,
    z: reach,
  },
  {
    id: 'south-east',
    x: reach,
    z: reach,
  },
];

const trees = [
  {
    id: 'ash',
    x: -reach - 2.6,
    z: 0.2,
  },
  {
    id: 'elm',
    x: reach + 2.6,
    z: -0.4,
  },
  {
    id: 'yew',
    x: -2.1,
    z: reach + 2.8,
  },
  {
    id: 'oak',
    x: 2.3,
    z: reach + 3.1,
  },
];


const counts = computed(() => {
  return discCounts(match.value);
});

const dawnText = computed(() => {
  return String(counts.value.dawn).padStart(2, '0');
});

const duskText = computed(() => {
  return String(counts.value.dusk).padStart(2, '0');
});

const legalIds = computed(() => {

  const ids = new Set();

  if (phase.value !== 'playing' || busy.value || match.value.turn !== DAWN) {
    return ids;
  }

  if (turnStatus(match.value) !== 'play') {
    return ids;
  }


  for (const move of legalMoves(match.value)) {
    ids.add(`${move.col}-${move.row}`);
  }

  return ids;

});


function cellPosition(col, row) {

  const origin = -((SIZE - 1) * stride) / 2;

  return {
    x: origin + col * stride,
    z: origin + row * stride,
  };

}

function cellKey(cell) {
  return `${cell.col}-${cell.row}`;
}

function tileColor(cell) {
  if ((cell.col + cell.row) % 2 === 0) {
    return '#6e6558';
  }
  else {
    return '#574f46';
  }
}

function faceOf(cell) {

  const flip = flipProgress.value[cellKey(cell)];

  if (flip && flip.progress < 0.5 && flip.from !== EMPTY) {
    return flip.from;
  }
  else {
    return cell.disc;
  }

}

function hasDisc(cell) {
  return cell.disc !== EMPTY;
}

function discColor(cell) {
  if (faceOf(cell) === DAWN) {
    return '#f3e6c4';
  }
  else {
    return '#241c22';
  }
}

function discEmissive(cell) {
  if (faceOf(cell) === DUSK) {
    return '#3a2450';
  }
  else {
    return '#000000';
  }
}

function discEmissiveIntensity(cell) {
  if (faceOf(cell) === DUSK) {
    return 0.35;
  }
  else {
    return 0;
  }
}

function discScaleY(cell) {

  const flip = flipProgress.value[cellKey(cell)];

  if (!flip) {
    return 1;
  }
  else if (flip.from === EMPTY) {
    return 0.08 + 0.92 * Math.sin((flip.progress * Math.PI) / 2);
  }
  else {
    return 0.08 + 0.92 * Math.abs(Math.cos(flip.progress * Math.PI));
  }

}

function discCenterY(cell) {
  return 0.28 + (0.16 * discScaleY(cell)) / 2;
}

function isLegal(cell) {
  return legalIds.value.has(cellKey(cell));
}

function rememberFlips(before, after) {

  const next = {
    ...flipProgress.value,
  };

  for (let index = 0; index < after.cells.length; index += 1) {

    const previous = before.cells[index];
    const cell = after.cells[index];

    if (previous.disc === cell.disc || cell.disc === EMPTY) {
      continue;
    }

    next[cellKey(cell)] = {
      progress: 0,
      from: previous.disc,
    };

  }

  flipProgress.value = next;

}

function updateFlips(step) {

  const current = flipProgress.value;
  const ids = Object.keys(current);

  if (ids.length === 0) {
    return;
  }


  const next = {};

  for (const id of ids) {

    const flip = current[id];
    const progress = Math.min(1, flip.progress + step * 2.4);

    if (progress < 1) {
      next[id] = {
        progress,
        from: flip.from,
      };
    }

  }

  flipProgress.value = next;

}


/* input */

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
  sim.lastX = event.clientX;
  sim.lastY = event.clientY;

}

function handleOrbitUp() {
  sim.dragging = false;
  sim.suppressClick = sim.moved;
}

function handleTile(cell) {

  if (sim.suppressClick) {
    sim.suppressClick = false;
    return;
  }

  playMove(cell.col, cell.row);

}

function handleTileEnter(cell) {

  if (!import.meta.client || !isLegal(cell)) {
    return;
  }

  document.body.style.cursor = 'pointer';

}

function handleTileLeave() {

  if (!import.meta.client || hoveredWorldButton.value) {
    return;
  }

  document.body.style.cursor = '';

}


/* camera */

const playerCamera = shallowRef();
const playBannerGroup = shallowRef();


function setFog(near, far) {

  const fog = playerCamera.value?.parent?.fog;

  if (!fog) {
    return;
  }

  fog.near = near;
  fog.far = far;

}

function updateOrbitCamera(step) {

  if (!playerCamera.value) {
    return;
  }


  const camera = playerCamera.value;
  const aspect = camera.aspect > 0.05 ? camera.aspect : 1;
  const height = 15.5 * Math.max(1, 1 / aspect);
  const offset = height * playTilt;
  const shakeX = (Math.random() - 0.5) * sim.shake;
  const shakeY = (Math.random() - 0.5) * sim.shake;
  const follow = Math.min(1, step * 3);

  camera.position.x = radLerp(camera.position.x, Math.sin(sim.yaw) * offset + shakeX, follow);
  camera.position.y = radLerp(camera.position.y, height + shakeY, follow);
  camera.position.z = radLerp(camera.position.z, Math.cos(sim.yaw) * offset, follow);
  camera.fov = radLerp(camera.fov, playFov, follow);
  camera.updateProjectionMatrix();
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

}

function updateBoothCamera(step) {

  if (!playerCamera.value) {
    return;
  }


  const camera = playerCamera.value;
  const follow = Math.min(1, step * 2.3);
  camera.position.x = radLerp(camera.position.x, 0, follow);
  camera.position.y = radLerp(camera.position.y, 2.4, follow);
  camera.position.z = radLerp(camera.position.z, boothZ - 6.6, follow);
  camera.fov = radLerp(camera.fov, 42, follow);
  camera.updateProjectionMatrix();
  camera.lookAt(0, 1.7, boothZ + 1.2);
  camera.updateMatrixWorld();

}

function updatePlayBanner() {

  const group = playBannerGroup.value;
  const camera = playerCamera.value;

  if (!group || !camera) {
    return;
  }


  const depth = 8.2;
  const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
  const viewY = 0.88 * depth * tanHalf;
  const basis = camera.matrixWorld.elements;

  group.position.set(
    camera.position.x + (basis[4] * viewY) - (basis[8] * depth),
    camera.position.y + (basis[5] * viewY) - (basis[9] * depth),
    camera.position.z + (basis[6] * viewY) - (basis[10] * depth),
  );

  group.lookAt(camera.position);

}


/* signs */

import { createSign, fillParagraph, paintButton, paintPanel } from '../../libs/runned-over-signs';


const boardSign = shallowRef(null);
const bannerSign = shallowRef(null);
const playSign = shallowRef(null);
const againSign = shallowRef(null);
const backSign = shallowRef(null);


watchImmediate(
  () => [
    phase.value,
    banner.value,
    hoveredWorldButton.value,
  ],
  paintAllSigns,
);

onMounted(() => {
  boardSign.value = createSign(1024, 420);
  bannerSign.value = createSign(1024, 256);
  playSign.value = createSign(1024, 320);
  againSign.value = createSign(1024, 320);
  backSign.value = createSign(1024, 320);
  paintAllSigns();
});


function paintBoardSign() {
  paintPanel(boardSign.value, '#1b1713', (ctx, canvas) => {

    if (phase.value === 'over') {
      ctx.fillStyle = '#ffe08a';
      ctx.font = '900 84px ui-sans-serif, system-ui';
      ctx.fillText(banner.value || '', canvas.width / 2, 150);
      ctx.fillStyle = '#efe7d8';
      ctx.font = '700 36px ui-sans-serif, system-ui';
      ctx.fillText(`DAWN ${counts.value.dawn}    DUSK ${counts.value.dusk}`, canvas.width / 2, 260);
      return;
    }

    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 80px ui-sans-serif, system-ui';
    ctx.fillText('REVERSI', canvas.width / 2, 88);
    ctx.fillStyle = '#efe7d8';
    ctx.font = '700 30px ui-sans-serif, system-ui';
    fillParagraph(ctx, 'Dawn moves first. Bracket a line of dusk discs to flip them. Most discs at the end wins.', canvas.width / 2, 168, canvas.width - 160, 40);
    ctx.fillStyle = '#c4b8a5';
    ctx.font = '700 24px ui-sans-serif, system-ui';
    ctx.fillText('Drag to look. Click a marked stone.', canvas.width / 2, 340);

  });
}

function paintBanner() {
  paintPanel(bannerSign.value, '#1b1713', (ctx, canvas) => {
    ctx.fillStyle = '#ffe08a';
    ctx.font = '900 72px ui-sans-serif, system-ui';
    ctx.fillText(banner.value || '', canvas.width / 2, canvas.height / 2);
  });
}

function paintAllSigns() {
  paintBoardSign();
  paintBanner();
  paintButton(playSign.value, 'PLAY', hoveredWorldButton.value === 'play');
  paintButton(againSign.value, 'AGAIN', hoveredWorldButton.value === 'again');
  paintButton(backSign.value, 'BACK', hoveredWorldButton.value === 'back');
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

import { applyMove, passTurn } from '../../libs/reversi-rules';
import { chooseMove } from '../../libs/reversi-ai';
import { playBeep } from '../../libs/runned-over-audio';


function finishMatch() {

  if (phase.value !== 'playing') {
    return;
  }


  const scored = discCounts(match.value);
  phase.value = 'over';
  flashOpacity.value = 0.34;

  if (scored.dawn > scored.dusk) {
    overReason.value = DAWN;
    banner.value = 'DAWN WINS';
    flashColor.value = '255 224 138';
    sim.shake = 0.1;
    playBeep(520, 0.08, 0.03);
    playBeep(780, 0.1, 0.03);
  }
  else if (scored.dusk > scored.dawn) {
    overReason.value = DUSK;
    banner.value = 'DUSK WINS';
    flashColor.value = '120 140 170';
    flashOpacity.value = 0.42;
    sim.shake = 0.28;
    playBeep(90, 0.16, 0.04);
    playBeep(48, 0.24, 0.03);
  }
  else {
    overReason.value = 'draw';
    banner.value = 'DRAW';
    flashColor.value = '255 255 255';
    flashOpacity.value = 0.28;
    sim.shake = 0.08;
    playBeep(360, 0.1, 0.028);
  }

}

async function answerDusk() {
  while (phase.value === 'playing') {

    const status = turnStatus(match.value);

    if (status === 'over') {
      finishMatch();
      return;
    }

    if (status === 'pass') {
      const side = match.value.turn;
      match.value = passTurn(match.value);
      banner.value = side === DAWN ? 'DAWN PASSES' : 'DUSK PASSES';
      sim.bannerUntil = sim.elapsed + 1.15;
      playBeep(220, 0.07, 0.02);
      await radSleep(640);
      continue;
    }

    if (match.value.turn !== DUSK) {
      return;
    }


    await radSleep(420);

    if (phase.value !== 'playing') {
      return;
    }


    const move = chooseMove(match.value);
    const next = move ? applyMove(match.value, move) : null;

    if (!next) {
      return;
    }

    rememberFlips(match.value, next);
    match.value = next;
    playBeep(196, 0.06, 0.02);
    await radSleep(260);

  }
}

async function playMove(col, row) {

  if (phase.value !== 'playing' || busy.value || match.value.turn !== DAWN) {
    return;
  }

  if (turnStatus(match.value) !== 'play') {
    return;
  }


  const next = applyMove(match.value, {
    col,
    row,
  });

  if (!next) {
    playBeep(150, 0.05, 0.016);
    return;
  }


  busy.value = true;
  rememberFlips(match.value, next);
  match.value = next;
  playBeep(440, 0.05, 0.02);
  await radSleep(280);
  await answerDusk();
  busy.value = false;

}


/* loop */

import { closeAudioContext } from '../../libs/runned-over-audio';


onBeforeUnmount(() => {

  closeAudioContext();

  if (import.meta.client) {
    document.body.style.cursor = '';
  }


  const signs = [
    boardSign.value,
    bannerSign.value,
    playSign.value,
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
  sim.shake = Math.max(0, sim.shake - raw * 1.7);
  flashOpacity.value = Math.max(0, flashOpacity.value - raw * 1.05);
  flameLift.value = Math.sin(elapsed * 7) * 0.05;
  markerBob.value = Math.sin(elapsed * 3) * 0.045;
  vignette.value = radLerp(vignette.value, phase.value === 'playing' ? 0.42 : 0.55, Math.min(1, raw * 3));
  updateFlips(raw);

  if (phase.value !== 'playing') {
    setFog(18, 78);
    updateBoothCamera(raw);
    return;
  }

  if (banner.value && elapsed > sim.bannerUntil) {
    banner.value = '';
  }

  setFog(36, 90);
  updateOrbitCamera(raw);
  updatePlayBanner();

}


/* handlers */

function handleStart() {
  match.value = createMatch();
  flipProgress.value = {};
  phase.value = 'playing';
  overReason.value = '';
  busy.value = false;
  banner.value = 'DAWN MOVES';
  sim.bannerUntil = sim.elapsed + 1.1;
  sim.shake = 0;
  sim.yaw = playYaw;
  flashOpacity.value = 0;
  playBeep(280, 0.06, 0.03);
  playBeep(180, 0.08, 0.03);
}

function handleReplay() {
  handleStart();
}

function handleBackToLineup() {
  navigateTo({
    name: 'mini-games.list',
  });
}

</script>


<template>
  <window-base pito="game-controller" title="Reversi">
    <div class="relative h-full min-h-[28rem] overflow-hidden touch-none select-none overscroll-none" :style="{ backgroundColor: sceneTint }" @pointerdown="handleOrbitDown($event)" @pointermove="handleOrbitMove($event)" @pointerup="handleOrbitUp()" @pointercancel="handleOrbitUp()" @contextmenu.prevent>

      <TresCanvas class="absolute inset-0" :clear-color="sceneTint" shadows @ready="handleReady($event)" @loop="handleLoop($event)">

        <tres-perspective-camera
          ref="playerCamera"
          :args="[
            42,
            1,
            0.12,
            180,
          ]"
        />

        <tres-fog
          :args="[
            sceneTint,
            18,
            78,
          ]"
        />

        <tres-hemisphere-light
          :args="[
            '#c4b49a',
            '#2a2420',
            0.62,
          ]"
        />

        <tres-ambient-light :intensity="0.22" />

        <tres-directional-light
          color="#ffe2c0"
          :position="[
            -8,
            18,
            6,
          ]"
          :intensity="2.2"
          :shadow-mapSize-width="2048"
          :shadow-mapSize-height="2048"
          :shadow-bias="-0.00025"
          :shadow-camera-near="2"
          :shadow-camera-far="80"
          :shadow-camera-left="-18"
          :shadow-camera-right="18"
          :shadow-camera-top="18"
          :shadow-camera-bottom="-18"
          :cast-shadow="true"
        />

        <tres-mesh
          :position="[
            0,
            -0.7,
            0,
          ]"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              48,
              0.4,
              48,
            ]"
          />

          <tres-mesh-standard-material
            color="#2c3332"
            :roughness="1"
            :metalness="0"
          />

        </tres-mesh>

        <tres-mesh
          :position="[
            0,
            -0.25,
            0,
          ]"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              plinthSize,
              0.5,
              plinthSize,
            ]"
          />

          <tres-mesh-standard-material
            color="#4a5244"
            :roughness="0.96"
            :metalness="0"
          />

        </tres-mesh>

        <tres-mesh
          :position="[
            0,
            0.12,
            -reach,
          ]"
          :cast-shadow="true"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              wallLength,
              0.5,
              0.42,
            ]"
          />

          <tres-mesh-standard-material
            color="#4a5344"
            :roughness="0.94"
          />

        </tres-mesh>

        <tres-mesh
          :position="[
            0,
            0.12,
            reach,
          ]"
          :cast-shadow="true"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              wallLength,
              0.5,
              0.42,
            ]"
          />

          <tres-mesh-standard-material
            color="#4a5344"
            :roughness="0.94"
          />

        </tres-mesh>

        <tres-mesh
          :position="[
            -reach,
            0.12,
            0,
          ]"
          :cast-shadow="true"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              0.42,
              0.5,
              wallLength,
            ]"
          />

          <tres-mesh-standard-material
            color="#4a5344"
            :roughness="0.94"
          />

        </tres-mesh>

        <tres-mesh
          :position="[
            reach,
            0.12,
            0,
          ]"
          :cast-shadow="true"
          :receive-shadow="true">

          <tres-box-geometry
            :args="[
              0.42,
              0.5,
              wallLength,
            ]"
          />

          <tres-mesh-standard-material
            color="#4a5344"
            :roughness="0.94"
          />

        </tres-mesh>

        <template v-for="brazier in braziers" :key="brazier.id">
          <tres-group
            :position="[
              brazier.x,
              0,
              brazier.z,
            ]">

            <tres-mesh
              :position="[
                0,
                0.58,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.62,
                  1.16,
                  0.62,
                ]"
              />

              <tres-mesh-standard-material
                color="#4e473f"
                :roughness="0.9"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                1.22,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.8,
                  0.16,
                  0.8,
                ]"
              />

              <tres-mesh-standard-material
                color="#6a5b48"
                :roughness="0.8"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                1.48 + flameLift,
                0,
              ]">

              <tres-box-geometry
                :args="[
                  0.22,
                  0.36,
                  0.22,
                ]"
              />

              <tres-mesh-standard-material
                color="#ffb15a"
                emissive="#ff7a1a"
                :emissive-intensity="1.8"
                :roughness="0.45"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0.08,
                1.62 + flameLift,
                -0.06,
              ]">

              <tres-box-geometry
                :args="[
                  0.14,
                  0.22,
                  0.14,
                ]"
              />

              <tres-mesh-standard-material
                color="#ffe08a"
                emissive="#ff9a3c"
                :emissive-intensity="1.5"
                :roughness="0.4"
              />

            </tres-mesh>

          </tres-group>
        </template>

        <template v-for="tree in trees" :key="tree.id">
          <tres-group
            :position="[
              tree.x,
              0,
              tree.z,
            ]">

            <tres-mesh
              :position="[
                0,
                0.7,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.38,
                  1.4,
                  0.38,
                ]"
              />

              <tres-mesh-standard-material
                color="#5a4030"
                :roughness="0.92"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0,
                1.7,
                0,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  1.35,
                  0.7,
                  1.35,
                ]"
              />

              <tres-mesh-standard-material
                color="#2f6a3e"
                :roughness="0.96"
              />

            </tres-mesh>

            <tres-mesh
              :position="[
                0.18,
                2.2,
                -0.12,
              ]"
              :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  0.9,
                  0.55,
                  0.9,
                ]"
              />

              <tres-mesh-standard-material
                color="#3f7d4c"
                :roughness="0.96"
              />

            </tres-mesh>

          </tres-group>
        </template>

        <template v-for="cell in match.cells" :key="cellKey(cell)">
          <tres-group
            :position="[
              cellPosition(cell.col, cell.row).x,
              0,
              cellPosition(cell.col, cell.row).z,
            ]"
            @click="handleTile(cell)"
            @pointerenter="handleTileEnter(cell)"
            @pointerleave="handleTileLeave()">

            <tres-mesh
              :position="[
                0,
                0.14,
                0,
              ]"
              :cast-shadow="true"
              :receive-shadow="true">

              <tres-box-geometry
                :args="[
                  court.cell,
                  0.28,
                  court.cell,
                ]"
              />

              <tres-mesh-standard-material
                :color="tileColor(cell)"
                :roughness="0.92"
                :metalness="0"
              />

            </tres-mesh>

            <template v-if="hasDisc(cell)">
              <tres-mesh
                :position="[
                  0,
                  discCenterY(cell),
                  0,
                ]"
                :scale="[
                  1,
                  discScaleY(cell),
                  1,
                ]"
                :cast-shadow="true">

                <tres-box-geometry
                  :args="[
                    0.7,
                    0.16,
                    0.7,
                  ]"
                />

                <tres-mesh-standard-material
                  :color="discColor(cell)"
                  :emissive="discEmissive(cell)"
                  :emissive-intensity="discEmissiveIntensity(cell)"
                  :roughness="0.45"
                  :metalness="0.08"
                />

              </tres-mesh>
            </template>

            <template v-if="isLegal(cell)">
              <tres-mesh
                :position="[
                  0,
                  0.48 + markerBob,
                  0,
                ]">

                <tres-box-geometry
                  :args="[
                    0.16,
                    0.16,
                    0.16,
                  ]"
                />

                <tres-mesh-standard-material
                  color="#e7c56a"
                  emissive="#a87820"
                  :emissive-intensity="0.7"
                  :roughness="0.4"
                />

              </tres-mesh>
            </template>

          </tres-group>
        </template>

        <template v-if="phase === 'playing' && banner && bannerSign">
          <tres-group ref="playBannerGroup">

            <tres-mesh :cast-shadow="true">

              <tres-box-geometry
                :args="[
                  2.8,
                  0.52,
                  0.1,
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
                0,
                0.06,
              ]">

              <tres-plane-geometry
                :args="[
                  2.6,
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
                  2.6,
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

        <template v-if="phase !== 'playing'">
          <tres-group
            :position="[
              0,
              0,
              boothZ,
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

            <template v-if="phase === 'menu' && playSign">
              <tres-group
                :position="[
                  0,
                  1.7,
                  0.55,
                ]"
                :scale="hoveredWorldButton === 'play' ? 1.06 : 1"
                @click="handleStart()"
                @pointerdown="handleWorldButtonEnter('play')"
                @pointerenter="handleWorldButtonEnter('play')"
                @pointerleave="handleWorldButtonLeave('play')"
                @pointerup="handleWorldButtonLeave('play')">

                <tres-mesh :cast-shadow="true">

                  <tres-box-geometry
                    :args="[
                      2.5,
                      0.56,
                      0.2,
                    ]"
                  />

                  <tres-mesh-standard-material
                    :color="hoveredWorldButton === 'play' ? '#3d8a3a' : '#2c5f2a'"
                    :emissive="hoveredWorldButton === 'play' ? '#1d4a1c' : '#0d220c'"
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
                    :map="playSign.texture"
                    :tone-mapped="false"
                  />

                </tres-mesh>

              </tres-group>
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

      </TresCanvas>

      <div
        class="absolute inset-0 pointer-events-none"
        :style="{ boxShadow: `inset 0 0 140px rgb(0 0 0 / ${vignette}), inset 0 0 0 9999px rgb(${flashColor} / ${flashOpacity})` }"
      />

      <template v-if="phase !== 'menu'">
        <div class="pointer-events-none absolute left-[max(0.75rem,env(safe-area-inset-left))] top-3 flex gap-2">

          <p class="rounded-md bg-black/55 px-3 py-1 font-mono text-sm font-black tracking-[0.16em] text-[#f3e6c4]">
            DAWN {{ dawnText }}
          </p>

          <p class="rounded-md bg-black/55 px-3 py-1 font-mono text-sm font-black tracking-[0.16em] text-[#d7c4de]">
            DUSK {{ duskText }}
          </p>

        </div>
      </template>

    </div>
  </window-base>
</template>
