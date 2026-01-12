import React from 'react';
import { WinnerResult } from '../utils/gameLogic';
import { Trophy, Frown, Minus, User, Bot, Users } from 'lucide-react';
import { GameMode, Player } from '../types';

interface GameStatusProps {
  winnerResult: WinnerResult | null;
  isXNext: boolean;
  gameMode: GameMode;
  humanPlayerSymbol: Player;
  isAiThinking: boolean;
}

export const GameStatus: React.FC<GameStatusProps> = ({ 
  winnerResult, 
  isXNext, 
  gameMode, 
  humanPlayerSymbol, 
  isAiThinking 
}) => {
  
  // Winner Display
  if (winnerResult) {
    if (winnerResult.winner === 'Draw') {
      return (
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-6 py-2 rounded-full shadow-sm border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <Minus className="w-5 h-5" />
          <span className="font-semibold text-lg">It's a Draw!</span>
        </div>
      );
    }

    // Determine message based on mode
    let message = '';
    let icon = <Trophy className="w-5 h-5" />;
    let styleClass = 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800';

    if (gameMode === 'SINGLE') {
      const isHumanWinner = winnerResult.winner === humanPlayerSymbol;
      if (isHumanWinner) {
        message = 'You Win!';
      } else {
        message = 'AI Wins!';
        icon = <Frown className="w-5 h-5" />;
        styleClass = 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
      }
    } else {
      // Two Player
      message = `Player ${winnerResult.winner} Wins!`;
      if (winnerResult.winner === 'O') {
        styleClass = 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
      }
    }

    return (
      <div className={`
        flex items-center gap-2 px-6 py-2 rounded-full shadow-md border animate-in fade-in slide-in-from-bottom-2
        ${styleClass}
      `}>
        {icon}
        <span className="font-bold text-lg">{message}</span>
      </div>
    );
  }

  // Active Game Status
  const currentPlayer = isXNext ? 'X' : 'O';

  if (gameMode === 'SINGLE') {
    if (isAiThinking) {
      return (
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-5 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700">
          <Bot className="w-5 h-5 text-rose-500 animate-pulse" />
          <span className="font-medium text-base">AI is thinking...</span>
        </div>
      );
    }
    
    // Human Turn
    return (
      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-5 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700">
        <User className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
        <span className="font-medium text-base">Your Turn ({humanPlayerSymbol})</span>
      </div>
    );
  }

  // Two Player Status
  return (
    <div className={`
      flex items-center gap-3 px-5 py-2 rounded-full shadow-sm border transition-colors duration-300
      ${currentPlayer === 'X' 
        ? 'bg-indigo-50 border-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-300' 
        : 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-300'}
    `}>
      <Users className="w-5 h-5" />
      <span className="font-medium text-base">Player {currentPlayer}'s Turn</span>
    </div>
  );
};