import React from 'react';
import { Square } from './Square';
import { BoardState } from '../types';

interface BoardProps {
  board: BoardState;
  onSquareClick: (index: number) => void;
  winningLine: number[] | null;
}

export const Board: React.FC<BoardProps> = ({ board, onSquareClick, winningLine }) => {
  return (
    <div className="grid grid-cols-3 gap-3 bg-slate-300 dark:bg-slate-800 p-3 rounded-2xl shadow-inner">
      {board.map((value, index) => (
        <Square
          key={index}
          value={value}
          onClick={() => onSquareClick(index)}
          isWinningSquare={winningLine?.includes(index)}
          disabled={!!value}
        />
      ))}
    </div>
  );
};