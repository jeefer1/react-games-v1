import { BoardState, Player } from '../types';

export interface WinnerResult {
  winner: Player | 'Draw';
  line: number[] | null;
}

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export const checkWinner = (board: BoardState): WinnerResult | null => {
  // Check for win
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }

  // Check for draw
  if (!board.includes(null)) {
    return { winner: 'Draw', line: null };
  }

  return null;
};

// Simple AI: 
// 1. Win if able
// 2. Block if threatened
// 3. Take center
// 4. Random valid move
export const getBestMove = (board: BoardState, aiPlayer: Player): number => {
  const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';

  // Helper to find move that results in 3 in a row for a specific player
  const findCriticalMove = (player: Player): number => {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line;
      const squares = [board[a], board[b], board[c]];
      const playerCount = squares.filter(s => s === player).length;
      const emptyCount = squares.filter(s => s === null).length;

      if (playerCount === 2 && emptyCount === 1) {
        // Find the empty index in this line
        if (!board[a]) return a;
        if (!board[b]) return b;
        if (!board[c]) return c;
      }
    }
    return -1;
  };

  // 1. Try to win
  const winningMove = findCriticalMove(aiPlayer);
  if (winningMove !== -1) return winningMove;

  // 2. Block opponent
  const blockingMove = findCriticalMove(humanPlayer);
  if (blockingMove !== -1) return blockingMove;

  // 3. Take center if empty
  if (!board[4]) return 4;

  // 4. Take random available spot
  const availableMoves = board
    .map((val, idx) => (val === null ? idx : null))
    .filter((val): val is number => val !== null);
  
  if (availableMoves.length > 0) {
    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
  }

  return -1;
};