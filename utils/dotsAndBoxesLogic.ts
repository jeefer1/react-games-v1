import { DnbPlayer } from "../types";

export interface DnbState {
  hLines: boolean[][]; // 4 rows x 3 cols
  vLines: boolean[][]; // 3 rows x 4 cols
  boxes: (DnbPlayer | null)[][]; // 3x3
  scores: { P1: number; P2: number };
}

export const ROWS = 3;
export const COLS = 3;

export const createInitialState = (): DnbState => ({
  hLines: Array(ROWS + 1).fill(null).map(() => Array(COLS).fill(false)),
  vLines: Array(ROWS).fill(null).map(() => Array(COLS + 1).fill(false)),
  boxes: Array(ROWS).fill(null).map(() => Array(COLS).fill(null)),
  scores: { P1: 0, P2: 0 },
});

export const isGameComplete = (boxes: (DnbPlayer | null)[][]): boolean => {
  return boxes.every(row => row.every(box => box !== null));
};

// Returns number of new boxes completed by this move
export const checkCompletedBoxes = (
  hLines: boolean[][],
  vLines: boolean[][],
  boxes: (DnbPlayer | null)[][],
  player: DnbPlayer
): { newBoxes: number, updatedBoxes: (DnbPlayer | null)[][] } => {
  let count = 0;
  const newBoxes = boxes.map(row => [...row]);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (newBoxes[r][c] === null) {
        const top = hLines[r][c];
        const bottom = hLines[r + 1][c];
        const left = vLines[r][c];
        const right = vLines[r][c + 1];

        if (top && bottom && left && right) {
          newBoxes[r][c] = player;
          count++;
        }
      }
    }
  }
  return { newBoxes: count, updatedBoxes: newBoxes };
};

interface Move {
  type: 'h' | 'v';
  r: number;
  c: number;
}

// AI Logic
export const getBestMoveDnb = (state: DnbState): Move | null => {
  const possibleMoves: Move[] = [];

  // Gather all available moves
  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!state.hLines[r][c]) possibleMoves.push({ type: 'h', r, c });
    }
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      if (!state.vLines[r][c]) possibleMoves.push({ type: 'v', r, c });
    }
  }

  if (possibleMoves.length === 0) return null;

  // Helper to count lines around a specific box
  const countLinesForBox = (r: number, c: number, h: boolean[][], v: boolean[][]): number => {
    let count = 0;
    if (h[r][c]) count++;
    if (h[r + 1][c]) count++;
    if (v[r][c]) count++;
    if (v[r][c + 1]) count++;
    return count;
  };

  // 1. SCORING MOVES: Find a move that completes a box
  for (const move of possibleMoves) {
    const tempH = state.hLines.map(row => [...row]);
    const tempV = state.vLines.map(row => [...row]);
    if (move.type === 'h') tempH[move.r][move.c] = true;
    else tempV[move.r][move.c] = true;

    // Check if this move completes any box
    // Note: A single line can complete up to 2 boxes (neighbors)
    let completesBox = false;
    
    // Check relevant boxes for this line
    if (move.type === 'h') {
      // Box below the line (move.r, move.c)
      if (move.r < ROWS && countLinesForBox(move.r, move.c, tempH, tempV) === 4) completesBox = true;
      // Box above the line (move.r-1, move.c)
      if (move.r > 0 && countLinesForBox(move.r - 1, move.c, tempH, tempV) === 4) completesBox = true;
    } else {
      // Box to the right (move.r, move.c)
      if (move.c < COLS && countLinesForBox(move.r, move.c, tempH, tempV) === 4) completesBox = true;
      // Box to the left (move.r, move.c-1)
      if (move.c > 0 && countLinesForBox(move.r, move.c - 1, tempH, tempV) === 4) completesBox = true;
    }

    if (completesBox) return move;
  }

  // 2. SAFE MOVES: Filter out moves that would give the opponent a box (make a box have 3 lines)
  const safeMoves = possibleMoves.filter(move => {
    const tempH = state.hLines.map(row => [...row]);
    const tempV = state.vLines.map(row => [...row]);
    if (move.type === 'h') tempH[move.r][move.c] = true;
    else tempV[move.r][move.c] = true;

    // Check neighbor boxes. If any neighbor box reaches 3 lines, it's unsafe.
    if (move.type === 'h') {
      if (move.r < ROWS && countLinesForBox(move.r, move.c, tempH, tempV) === 3) return false;
      if (move.r > 0 && countLinesForBox(move.r - 1, move.c, tempH, tempV) === 3) return false;
    } else {
      if (move.c < COLS && countLinesForBox(move.r, move.c, tempH, tempV) === 3) return false;
      if (move.c > 0 && countLinesForBox(move.r, move.c - 1, tempH, tempV) === 3) return false;
    }
    return true;
  });

  if (safeMoves.length > 0) {
    return safeMoves[Math.floor(Math.random() * safeMoves.length)];
  }

  // 3. SACRIFICE: If no safe moves, pick minimal damage or random
  // (Simplification: just random)
  return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
};
