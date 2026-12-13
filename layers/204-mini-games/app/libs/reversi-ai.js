
/* responsibility */

// Picks a Dusk move
// for the Reversi minigame.


/* move */

import { DAWN, DUSK, applyMove, discCounts, legalMoves, passTurn, turnStatus } from './reversi-rules';


const weights = [
  120,
  -20,
  20,
  5,
  5,
  20,
  -20,
  120,
  -20,
  -40,
  -5,
  -5,
  -5,
  -5,
  -40,
  -20,
  20,
  -5,
  15,
  3,
  3,
  15,
  -5,
  20,
  5,
  -5,
  3,
  3,
  3,
  3,
  -5,
  5,
  5,
  -5,
  3,
  3,
  3,
  3,
  -5,
  5,
  20,
  -5,
  15,
  3,
  3,
  15,
  -5,
  20,
  -20,
  -40,
  -5,
  -5,
  -5,
  -5,
  -40,
  -20,
  120,
  -20,
  20,
  5,
  5,
  20,
  -20,
  120,
];


function evaluate(match) {

  const status = turnStatus(match);

  if (status === 'over') {
    const counts = discCounts(match);
    return (counts.dusk - counts.dawn) * 10000;
  }

  let score = 0;

  for (let index = 0; index < match.cells.length; index += 1) {

    const cell = match.cells[index];

    if (cell.disc === DUSK) {
      score += weights[index];
    }
    else if (cell.disc === DAWN) {
      score -= weights[index];
    }

  }

  return score;

}

function replyScore(match) {

  const status = turnStatus(match);

  if (status === 'over') {
    return evaluate(match);
  }

  if (status === 'pass') {
    return evaluate(passTurn(match));
  }

  let best = Infinity;

  for (const move of legalMoves(match)) {

    const next = applyMove(match, move);

    if (!next) {
      continue;
    }

    const score = evaluate(next);

    if (score < best) {
      best = score;
    }

  }

  return best;

}

export function chooseMove(match) {

  if (!match || match.turn !== DUSK) {
    return null;
  }

  let bestMove = null;
  let bestScore = -Infinity;

  for (const move of legalMoves(match)) {

    const next = applyMove(match, move);

    if (!next) {
      continue;
    }

    const score = replyScore(next);

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }

  }

  return bestMove;

}
