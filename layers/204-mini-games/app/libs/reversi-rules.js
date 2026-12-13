
/* responsibility */

// Runs the Reversi rules
// for the Reversi minigame.


export const DAWN = 'dawn';

export const DUSK = 'dusk';

export const EMPTY = 'empty';

export const SIZE = 8;

const directions = [
  [
    -1,
    -1,
  ],
  [
    -1,
    0,
  ],
  [
    -1,
    1,
  ],
  [
    0,
    -1,
  ],
  [
    0,
    1,
  ],
  [
    1,
    -1,
  ],
  [
    1,
    0,
  ],
  [
    1,
    1,
  ],
];


function otherSide(side) {
  if (side === DAWN) {
    return DUSK;
  }
  else {
    return DAWN;
  }
}

function cellAt(match, col, row) {
  if (!radInRange(col, 0, SIZE) || !radInRange(row, 0, SIZE)) {
    return null;
  }
  else {
    return match.cells[row * SIZE + col];
  }
}

function writeDisc(cells, col, row, disc) {
  cells[row * SIZE + col].disc = disc;
}

function cloneMatch(match, turn) {
  return {
    cells: match.cells.map((cell) => {
      return {
        col: cell.col,
        row: cell.row,
        disc: cell.disc,
      };
    }),
    turn,
  };
}

function lineFlips(match, col, row, side, colStep, rowStep) {

  const enemy = otherSide(side);
  const flipped = [];
  let nextCol = col + colStep;
  let nextRow = row + rowStep;

  while (true) {

    const cell = cellAt(match, nextCol, nextRow);

    if (!cell || cell.disc !== enemy) {
      break;
    }

    flipped.push(cell);
    nextCol += colStep;
    nextRow += rowStep;

  }

  const end = cellAt(match, nextCol, nextRow);

  if (flipped.length === 0 || !end || end.disc !== side) {
    return [];
  }

  return flipped;

}

function flipsFor(match, col, row, side) {

  const cell = cellAt(match, col, row);

  if (!cell || cell.disc !== EMPTY) {
    return [];
  }

  const flipped = [];

  for (const [colStep, rowStep] of directions) {
    flipped.push(...lineFlips(match, col, row, side, colStep, rowStep));
  }

  return flipped;

}

export function createMatch() {

  const cells = [];

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      cells.push({
        col,
        row,
        disc: EMPTY,
      });
    }
  }

  writeDisc(cells, 3, 3, DUSK);
  writeDisc(cells, 4, 4, DUSK);
  writeDisc(cells, 3, 4, DAWN);
  writeDisc(cells, 4, 3, DAWN);

  return {
    cells,
    turn: DAWN,
  };

}

export function legalMoves(match) {
  return radSelect(
    match.cells,
    (cell) => {
      return {
        row: cell.row,
        col: cell.col,
      };
    },
    cell => flipsFor(match, cell.col, cell.row, match.turn).length > 0,
  );
}

export function applyMove(match, move) {

  if (!move) {
    return null;
  }

  const flipped = flipsFor(match, move.col, move.row, match.turn);

  if (flipped.length === 0) {
    return null;
  }

  const next = cloneMatch(match, otherSide(match.turn));
  writeDisc(next.cells, move.col, move.row, match.turn);

  for (const cell of flipped) {
    writeDisc(next.cells, cell.col, cell.row, match.turn);
  }

  return next;

}

export function passTurn(match) {
  return cloneMatch(match, otherSide(match.turn));
}

export function turnStatus(match) {
  if (legalMoves(match).length > 0) {
    return 'play';
  }
  else if (legalMoves(passTurn(match)).length > 0) {
    return 'pass';
  }
  else {
    return 'over';
  }
}

export function discCounts(match) {

  const counts = radCounting(match.cells, cell => cell.disc);

  return {
    dawn: counts[DAWN] ?? 0,
    dusk: counts[DUSK] ?? 0,
  };

}
