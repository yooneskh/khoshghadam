
/* responsibility */

// Runs the Windows XP minesweeper rules
// for the Minesweeper minigame.


export const difficulties = [
  {
    id: 'beginner',
    label: 'BEGINNER',
    cols: 9,
    rows: 9,
    mines: 10,
  },
  {
    id: 'intermediate',
    label: 'INTERMEDIATE',
    cols: 16,
    rows: 16,
    mines: 40,
  },
  {
    id: 'expert',
    label: 'EXPERT',
    cols: 30,
    rows: 16,
    mines: 99,
  },
];


function neighborCoords(col, row) {

  const coords = [];

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {

      if (colOffset === 0 && rowOffset === 0) {
        continue;
      }

      coords.push([
        col + colOffset,
        row + rowOffset,
      ]);

    }
  }

  return coords;

}

function placeMines(total, mineCount, randomInt) {

  const indices = radList(0, total - 1);
  const count = Math.min(mineCount, total);

  for (let index = 0; index < count; index += 1) {
    const swap = index + randomInt(0, total - index - 1);
    const hold = indices[index];
    indices[index] = indices[swap];
    indices[swap] = hold;
  }

  return new Set(indices.slice(0, count));

}

export function cellAt(board, col, row) {

  if (col < 0 || row < 0 || col >= board.cols || row >= board.rows) {
    return null;
  }

  return board.cells[row * board.cols + col];

}

function countAdjacentMines(cells, cols, rows, col, row) {

  let count = 0;

  for (const [nextCol, nextRow] of neighborCoords(col, row)) {

    if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) {
      continue;
    }

    if (cells[nextRow * cols + nextCol].mine) {
      count += 1;
    }

  }

  return count;

}

export function createBoard(cols, rows, mineCount, randomInt = radRandom) {

  const total = cols * rows;
  const mines = placeMines(total, mineCount, randomInt);
  const cells = [];

  for (let index = 0; index < total; index += 1) {
    cells.push({
      col: index % cols,
      row: Math.floor(index / cols),
      mine: mines.has(index),
      revealed: false,
      flagged: false,
      adjacent: 0,
      hit: false,
      wrongFlag: false,
    });
  }

  for (const cell of cells) {

    if (cell.mine) {
      continue;
    }

    cell.adjacent = countAdjacentMines(cells, cols, rows, cell.col, cell.row);

  }

  return {
    cols,
    rows,
    mineCount,
    flags: 0,
    status: 'playing',
    cells,
  };

}

function openSafe(board, start, opened) {

  const queue = [
    start,
  ];

  start.revealed = true;
  opened.push(start);

  if (start.adjacent !== 0) {
    return;
  }

  while (queue.length > 0) {

    const current = queue.shift();

    for (const [col, row] of neighborCoords(current.col, current.row)) {

      const next = cellAt(board, col, row);

      if (!next || next.revealed || next.flagged || next.mine) {
        continue;
      }

      next.revealed = true;
      opened.push(next);

      if (next.adjacent === 0) {
        queue.push(next);
      }

    }

  }

}

function everySafeCellOpen(board) {
  return board.cells.every(cell => cell.mine || cell.revealed);
}

function claimWin(board) {

  for (const cell of board.cells) {
    if (cell.mine && !cell.flagged) {
      cell.flagged = true;
      board.flags += 1;
    }
  }

  board.status = 'won';

}

function exposeMines(board) {

  for (const cell of board.cells) {
    if (cell.mine) {
      cell.revealed = true;
    }
    else if (cell.flagged) {
      cell.wrongFlag = true;
    }
  }

  board.status = 'lost';

}

export function toggleFlag(board, col, row) {

  if (board.status !== 'playing') {
    return false;
  }

  const cell = cellAt(board, col, row);

  if (!cell || cell.revealed) {
    return false;
  }

  cell.flagged = !cell.flagged;
  board.flags += cell.flagged ? 1 : -1;
  return true;

}

export function reveal(board, col, row) {

  if (board.status !== 'playing') {
    return {
      kind: 'none',
    };
  }

  const cell = cellAt(board, col, row);

  if (!cell || cell.revealed || cell.flagged) {
    return {
      kind: 'none',
    };
  }

  if (cell.mine) {

    cell.hit = true;
    cell.revealed = true;
    exposeMines(board);

    return {
      kind: 'lose',
      cell,
    };

  }

  const opened = [];
  openSafe(board, cell, opened);

  if (everySafeCellOpen(board)) {

    claimWin(board);

    return {
      kind: 'win',
      opened,
    };

  }

  return {
    kind: 'open',
    opened,
  };

}

export function chord(board, col, row) {

  if (board.status !== 'playing') {
    return {
      kind: 'none',
    };
  }

  const cell = cellAt(board, col, row);

  if (!cell || !cell.revealed || cell.mine || cell.adjacent === 0) {
    return {
      kind: 'none',
    };
  }

  const around = [];
  let flags = 0;

  for (const [nextCol, nextRow] of neighborCoords(col, row)) {

    const neighbor = cellAt(board, nextCol, nextRow);

    if (!neighbor) {
      continue;
    }

    around.push(neighbor);

    if (neighbor.flagged) {
      flags += 1;
    }

  }

  if (flags !== cell.adjacent) {
    return {
      kind: 'mismatch',
    };
  }

  const opened = [];
  let hit = null;

  for (const neighbor of around) {

    if (neighbor.revealed || neighbor.flagged) {
      continue;
    }

    if (neighbor.mine) {
      neighbor.hit = true;
      neighbor.revealed = true;
      hit = neighbor;
      continue;
    }

    openSafe(board, neighbor, opened);

  }

  if (hit) {

    exposeMines(board);

    return {
      kind: 'lose',
      cell: hit,
      opened,
    };

  }

  if (everySafeCellOpen(board)) {

    claimWin(board);

    return {
      kind: 'win',
      opened,
    };

  }

  if (opened.length === 0) {
    return {
      kind: 'none',
    };
  }

  return {
    kind: 'open',
    opened,
  };

}
