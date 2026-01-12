import React from 'react';
import { X, Circle } from 'lucide-react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare?: boolean;
  disabled?: boolean;
}

export const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-24 h-24 sm:w-28 sm:h-28 rounded-xl flex items-center justify-center text-4xl
        transition-all duration-200
        ${
          !value && !disabled
            ? 'bg-white hover:bg-indigo-50 dark:bg-slate-700 dark:hover:bg-slate-600 cursor-pointer shadow-sm hover:shadow dark:shadow-none'
            : 'bg-white dark:bg-slate-700 cursor-default'
        }
        ${isWinningSquare ? 'bg-green-100 dark:bg-green-900/30 ring-4 ring-inset ring-green-300 dark:ring-green-600' : ''}
      `}
      aria-label={value ? `Square filled with ${value}` : "Empty square"}
    >
      <span
        className={`
          transform transition-all duration-300 
          ${value ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}
        `}
      >
        {value === 'X' && (
          <X 
            className={`w-12 h-12 sm:w-16 sm:h-16 ${isWinningSquare ? 'text-green-600 dark:text-green-400' : 'text-indigo-500 dark:text-indigo-400'}`} 
            strokeWidth={2.5} 
          />
        )}
        {value === 'O' && (
          <Circle 
            className={`w-10 h-10 sm:w-14 sm:h-14 ${isWinningSquare ? 'text-green-600 dark:text-green-400' : 'text-rose-500 dark:text-rose-400'}`} 
            strokeWidth={3} 
          />
        )}
      </span>
    </button>
  );
};