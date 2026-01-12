import { C4Board, C4Player } from "../types";

export const ROWS = 6;
export const COLS = 7;

export const createInitialBoard = (): C4Board => 
  Array(ROWS).fill(null).map(() => Array(COLS).fill(null));

// Drop piece logic
// Returns new board and the row index where it landed, or null if column full
export const dropPiece = (board: C4Board, col: number, player: C4Player): { newBoard: C4Board, row: number } | null => {
  if (board[0][col] !== null) return null; // Column full

  const newBoard = board.map(r => [...r]);
  let row = ROWS - 1;
  while (row >= 0) {
    if (newBoard[row][col] === null) {
      newBoard[row][col] = player;
      return { newBoard, row };
    }
    row--;
  }
  return null;
};

// Win Detection
export const checkC4Winner = (board: C4Board): C4Player | null => {
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const p = board[r][c];
      if (p && p === board[r][c+1] && p === board[r][c+2] && p === board[r][c+3]) return p;
    }
  }
  // Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c];
      if (p && p === board[r+1][c] && p === board[r+2][c] && p === board[r+3][c]) return p;
    }
  }
  // Diagonal (Down-Right)
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const p = board[r][c];
      if (p && p === board[r+1][c+1] && p === board[r+2][c+2] && p === board[r+3][c+3]) return p;
    }
  }
  // Diagonal (Up-Right)
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const p = board[r][c];
      if (p && p === board[r-1][c+1] && p === board[r-2][c+2] && p === board[r-3][c+3]) return p;
    }
  }
  return null;
};

export const isBoardFull = (board: C4Board): boolean => {
  return board[0].every(cell => cell !== null);
};

// --- AI Logic ---

// Heuristic Scoring
const evaluateWindow = (window: (C4Player | null)[], player: C4Player): number => {
  const opponent = player === 'P1' ? 'P2' : 'P1';
  let score = 0;
  const countP = window.filter(c => c === player).length;
  const countEmpty = window.filter(c => c === null).length;
  const countOpp = window.filter(c => c === opponent).length;

  if (countP === 4) score += 100;
  else if (countP === 3 && countEmpty === 1) score += 5;
  else if (countP === 2 && countEmpty === 2) score += 2;

  if (countOpp === 3 && countEmpty === 1) score -= 4; // Block immediately

  return score;
};

const scorePosition = (board: C4Board, player: C4Player): number => {
  let score = 0;

  // Center Column Preference
  const centerArray = board.map(row => row[Math.floor(COLS / 2)]);
  const centerCount = centerArray.filter(c => c === player).length;
  score += centerCount * 3;

  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[r][c], board[r][c+1], board[r][c+2], board[r][c+3]];
      score += evaluateWindow(window, player);
    }
  }
  // Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const window = [board[r][c], board[r+1][c], board[r+2][c], board[r+3][c]];
      score += evaluateWindow(window, player);
    }
  }
  // Diagonal
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[r][c], board[r+1][c+1], board[r+2][c+2], board[r+3][c+3]];
      score += evaluateWindow(window, player);
    }
  }
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [board[r][c], board[r-1][c+1], board[r-2][c+2], board[r-3][c+3]];
      score += evaluateWindow(window, player);
    }
  }
  return score;
};

export const getBestMoveC4 = (board: C4Board, player: C4Player): number => {
  // 1. Check for immediate win
  const validMoves = [];
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === null) validMoves.push(c);
  }

  // Check winning move
  for (const col of validMoves) {
    const result = dropPiece(board, col, player);
    if (result && checkC4Winner(result.newBoard) === player) return col;
  }

  // Check blocking move
  const opponent = player === 'P1' ? 'P2' : 'P1';
  for (const col of validMoves) {
    const result = dropPiece(board, col, opponent);
    if (result && checkC4Winner(result.newBoard) === opponent) return col;
  }

  // 2. Score remaining moves
  let bestScore = -Infinity;
  let bestMove = validMoves[Math.floor(Math.random() * validMoves.length)];

  for (const col of validMoves) {
    const result = dropPiece(board, col, player);
    if (result) {
      const score = scorePosition(result.newBoard, player);
      // Add slight randomness to break ties and make it feel less robotic
      const jitter = Math.random() * 0.5; 
      if (score + jitter > bestScore) {
        bestScore = score + jitter;
        bestMove = col;
      }
    }
  }

  return bestMove;
};