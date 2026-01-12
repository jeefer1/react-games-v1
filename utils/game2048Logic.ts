import { G2048Board } from "../types";

export const SIZE = 4;

export const createInitialBoard = (): G2048Board => {
  const board = Array(SIZE).fill(0).map(() => Array(SIZE).fill(0));
  spawnTile(board);
  spawnTile(board);
  return board;
};

export const spawnTile = (board: G2048Board): boolean => {
  const emptyCells: {r: number, c: number}[] = [];
  for(let r=0; r<SIZE; r++){
    for(let c=0; c<SIZE; c++){
      if(board[r][c] === 0) emptyCells.push({r, c});
    }
  }

  if(emptyCells.length === 0) return false;

  const {r, c} = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
  return true;
};

// Returns new board and points gained
export const processMove = (board: G2048Board, direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): { board: G2048Board, score: number, moved: boolean } => {
  let newBoard = board.map(row => [...row]);
  let score = 0;
  let moved = false;

  const rotateLeft = (b: G2048Board) => {
    const res = Array(SIZE).fill(0).map(() => Array(SIZE).fill(0));
    for(let r=0; r<SIZE; r++) {
      for(let c=0; c<SIZE; c++) {
        // 90 degree counter-clockwise rotation
        res[SIZE-1-c][r] = b[r][c];
      }
    }
    return res;
  };

  // Rotate board so we always process as "Slide Left"
  // UP (1 CCW): Columns become rows. Top becomes Left. Sliding Left moves tiles to "Top".
  // RIGHT (2 CCW): 180 flip. Right becomes Left. Sliding Left moves tiles to "Right".
  // DOWN (3 CCW): Bottom becomes Left. Sliding Left moves tiles to "Bottom".
  
  let rotations = 0;
  if (direction === 'UP') rotations = 1;
  if (direction === 'RIGHT') rotations = 2;
  if (direction === 'DOWN') rotations = 3;

  for(let i=0; i<rotations; i++) newBoard = rotateLeft(newBoard);

  // Process Slide Left
  for(let r=0; r<SIZE; r++) {
    const row = newBoard[r];
    
    // 1. Filter zeros
    let filtered = row.filter(val => val !== 0);
    
    // 2. Merge
    for(let i=0; i<filtered.length-1; i++) {
      if(filtered[i] === filtered[i+1]) {
        filtered[i] *= 2;
        score += filtered[i];
        filtered[i+1] = 0;
        i++; // skip next
      }
    }
    filtered = filtered.filter(val => val !== 0);

    // 3. Pad
    while(filtered.length < SIZE) filtered.push(0);

    // Check change
    if(filtered.some((v, i) => v !== row[i])) moved = true;
    newBoard[r] = filtered;
  }

  // Rotate back
  const reverseRotations = (4 - rotations) % 4;
  for(let i=0; i<reverseRotations; i++) newBoard = rotateLeft(newBoard);

  return { board: newBoard, score, moved };
};

export const checkGameOver = (board: G2048Board): boolean => {
  // Check for zeros
  for(let r=0; r<SIZE; r++)
    for(let c=0; c<SIZE; c++)
      if(board[r][c] === 0) return false;

  // Check for possible merges
  for(let r=0; r<SIZE; r++) {
    for(let c=0; c<SIZE; c++) {
      const val = board[r][c];
      if(c+1 < SIZE && board[r][c+1] === val) return false;
      if(r+1 < SIZE && board[r+1][c] === val) return false;
    }
  }
  return true;
};

export const hasWon = (board: G2048Board): boolean => {
  for(let r=0; r<SIZE; r++)
    for(let c=0; c<SIZE; c++)
      if(board[r][c] >= 2048) return true;
  return false;
};