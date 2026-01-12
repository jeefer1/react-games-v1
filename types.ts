export type Player = 'X' | 'O' | null;
export type BoardState = Player[];
export type GameMode = 'SINGLE' | 'TWO_PLAYER';

export interface GameState {
  board: BoardState;
  isXNext: boolean;
  winner: Player | 'Draw' | null;
}

export interface GameComponentProps {
  onBack: () => void;
}

export type DnbPlayer = 'P1' | 'P2';
export type DnbGridSize = 3; // 3x3 boxes

export type C4Player = 'P1' | 'P2';
export type C4Board = (C4Player | null)[][]; // 6 rows x 7 cols

export type G2048Board = number[][]; // 4x4 grid, 0 = empty
export type G2048Player = 'P1' | 'P2';
