
/* responsibility */

// Defines the slab rim
// for the Minesweeper minigame.


export function buildLamps(deck) {

  const halfW = deck.width / 2 - 0.35;
  const halfD = deck.depth / 2 - 0.35;

  const spots = [
    [
      -halfW,
      -halfD,
    ],
    [
      halfW,
      -halfD,
    ],
    [
      -halfW,
      halfD,
    ],
    [
      halfW,
      halfD,
    ],
  ];

  const lamps = [];

  for (let index = 0; index < spots.length; index += 1) {
    lamps.push({
      id: `lamp-${index + 1}`,
      x: spots[index][0],
      z: spots[index][1],
    });
  }

  return lamps;

}

export function buildTeeth(deck) {

  const teeth = [];
  const halfW = deck.width / 2;
  const halfD = deck.depth / 2;
  const step = 1.12;
  let index = 0;

  function pushTooth(x, z, alongX) {

    teeth.push({
      id: `tooth-${index}`,
      position: [
        x,
        0.04,
        z,
      ],
      size: alongX
        ? [
            0.62,
            0.16,
            0.28,
          ]
        : [
            0.28,
            0.16,
            0.62,
          ],
      color: index % 2 === 0 ? '#e07a2f' : '#1c1c1c',
    });

    index += 1;

  }

  for (let x = -halfW; x <= halfW; x += step) {
    pushTooth(x, -halfD, true);
    pushTooth(x, halfD, true);
  }

  for (let z = -halfD + step; z <= halfD - step; z += step) {
    pushTooth(-halfW, z, false);
    pushTooth(halfW, z, false);
  }

  return teeth;

}
