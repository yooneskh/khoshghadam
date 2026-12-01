
/* responsibility */

// Runs the turn rules
// for the Last Lamp minigame.


// Darkness only covers rows you have already reached.
// An unlit tile there sinks once each night and falls at dieAt.
// Tiles farther ahead stay whole until you get there.

export const difficulties = [
  {
    id: 'wick',
    label: 'WICK',
    cols: 5,
    rows: 7,
    lamps: 2,
    dieAt: 1,
    holes: [],
  },
  {
    id: 'vigil',
    label: 'VIGIL',
    cols: 7,
    rows: 11,
    lamps: 3,
    dieAt: 2,
    holes: corridor(7, 11, [
      [
        3,
        0,
      ],
      [
        3,
        4,
      ],
      [
        4,
        4,
      ],
      [
        4,
        9,
      ],
      [
        3,
        9,
      ],
      [
        3,
        10,
      ],
    ]),
  },
  {
    id: 'blackout',
    label: 'BLACKOUT',
    cols: 9,
    rows: 13,
    lamps: 4,
    dieAt: 2,
    holes: corridor(9, 13, [
      [
        4,
        0,
      ],
      [
        4,
        3,
      ],
      [
        5,
        3,
      ],
      [
        5,
        7,
      ],
      [
        4,
        7,
      ],
      [
        4,
        10,
      ],
      [
        3,
        10,
      ],
      [
        3,
        12,
      ],
      [
        4,
        12,
      ],
    ]),
  },
];


function corridor(cols, rows, points) {

  const open = new Set();
  let col = points[0][0];
  let row = points[0][1];
  open.add(`${col},${row}`);

  for (let index = 1; index < points.length; index += 1) {

    const targetCol = points[index][0];
    const targetRow = points[index][1];

    while (col !== targetCol) {
      col += Math.sign(targetCol - col);
      open.add(`${col},${row}`);
    }

    while (row !== targetRow) {
      row += Math.sign(targetRow - row);
      open.add(`${col},${row}`);
    }

  }

  const holes = [];

  for (let holeRow = 0; holeRow < rows; holeRow += 1) {
    for (let holeCol = 0; holeCol < cols; holeCol += 1) {

      if (open.has(`${holeCol},${holeRow}`)) {
        continue;
      }

      holes.push([
        holeCol,
        holeRow,
      ]);

    }
  }

  return holes;

}


export function cellAt(board, col, row) {

  if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) {
    return null;
  }

  return board.cells[row * board.cols + col];

}

export function createBoard(difficulty) {

  const cells = [];
  const holes = new Set(difficulty.holes.map(([col, row]) => `${col},${row}`));
  const startCol = Math.floor((difficulty.cols - 1) / 2);
  const stairRow = difficulty.rows - 1;

  for (let row = 0; row < difficulty.rows; row += 1) {
    for (let col = 0; col < difficulty.cols; col += 1) {
      const stair = col === startCol && row === stairRow;
      const gone = holes.has(`${col},${row}`) && !stair;

      cells.push({
        col,
        row,
        sink: 0,
        lamp: false,
        gone,
        stair,
      });
    }
  }

  return {
    cols: difficulty.cols,
    rows: difficulty.rows,
    dieAt: difficulty.dieAt,
    lampsInHand: difficulty.lamps,
    turn: 0,
    reached: 0,
    status: 'playing',
    player: {
      col: startCol,
      row: 0,
    },
    cells,
  };

}

export function isLit(board, col, row) {

  const spots = [
    [
      col,
      row,
    ],
    [
      col + 1,
      row,
    ],
    [
      col - 1,
      row,
    ],
    [
      col,
      row + 1,
    ],
    [
      col,
      row - 1,
    ],
  ];

  for (const [nextCol, nextRow] of spots) {

    const cell = cellAt(board, nextCol, nextRow);

    if (cell?.lamp) {
      return true;
    }

  }

  return false;

}

export function canStep(board, col, row) {

  const cell = cellAt(board, col, row);

  if (!cell || cell.gone) {
    return false;
  }

  const colGap = Math.abs(col - board.player.col);
  const rowGap = Math.abs(row - board.player.row);

  return colGap + rowGap === 1;

}

export function play(board, action) {

  if (board.status !== 'playing') {
    return {
      kind: 'none',
      fallen: [],
    };
  }

  if (action.type === 'step') {

    if (!canStep(board, action.col, action.row)) {
      return {
        kind: 'none',
        fallen: [],
      };
    }

    board.player.col = action.col;
    board.player.row = action.row;
    board.turn += 1;

    const landed = cellAt(board, action.col, action.row);

    if (landed.stair) {
      board.status = 'won';
      return {
        kind: 'win',
        fallen: [],
      };
    }

  }
  else if (action.type === 'plant') {

    const cell = cellAt(board, board.player.col, board.player.row);

    if (!cell || cell.gone || cell.lamp || cell.stair || board.lampsInHand < 1) {
      return {
        kind: 'none',
        fallen: [],
      };
    }

    cell.lamp = true;
    board.lampsInHand -= 1;
    board.turn += 1;

  }
  else if (action.type === 'take') {

    const cell = cellAt(board, board.player.col, board.player.row);

    if (!cell || !cell.lamp) {
      return {
        kind: 'none',
        fallen: [],
      };
    }

    cell.lamp = false;
    board.lampsInHand += 1;
    board.turn += 1;

  }
  else {
    return {
      kind: 'none',
      fallen: [],
    };
  }

  return tickNight(board);

}

function tickNight(board) {

  if (board.player.row > board.reached) {
    board.reached = board.player.row;
  }

  const fallen = [];

  for (const cell of board.cells) {

    if (cell.gone || cell.stair || cell.row > board.reached || isLit(board, cell.col, cell.row)) {
      continue;
    }

    cell.sink += 1;

    if (cell.sink >= board.dieAt) {
      cell.gone = true;
      cell.lamp = false;
      fallen.push({
        col: cell.col,
        row: cell.row,
      });
    }

  }

  const under = cellAt(board, board.player.col, board.player.row);

  if (!under || under.gone) {
    board.status = 'lost';
    return {
      kind: 'lose',
      fallen,
    };
  }

  return {
    kind: 'tick',
    fallen,
  };

}
