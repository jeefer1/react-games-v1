import React, { useState, useEffect, useCallback } from 'react';
import { Board } from '../components/Board';
import { GameStatus } from '../components/GameStatus';
import { checkWinner, getBestMove, WinnerResult } from '../utils/gameLogic';
import { Player, BoardState, GameMode, GameComponentProps } from '../types';
import { RefreshCw, User, Bot, Users, ArrowRightLeft, ArrowLeft } from 'lucide-react';

export const TicTacToe: React.FC<GameComponentProps> = ({ onBack }) => {
  // Game Configuration
  const [gameMode, setGameMode] = useState<GameMode>('SINGLE');
  const [humanPlayerSymbol, setHumanPlayerSymbol] = useState<Player>('X');

  // Game State
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [winnerResult, setWinnerResult] = useState<WinnerResult | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Derived State
  const currentPlayer = isXNext ? 'X' : 'O';

  // --- Actions ---

  const toggleMode = (mode: GameMode) => {
    setGameMode(mode);
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinnerResult(null);
    setHumanPlayerSymbol('X');
    setIsAiThinking(false);
  };

  const handleGameEndAction = useCallback(() => {
    if (winnerResult) {
      setHumanPlayerSymbol(prev => prev === 'X' ? 'O' : 'X');
    }
    setBoard(Array(9).fill(null));
    setWinnerResult(null);
    setIsXNext(true); 
    setIsAiThinking(false);
  }, [winnerResult]);

  const handleSquareClick = useCallback((index: number) => {
    if (board[index] || winnerResult || isAiThinking) return;
    if (gameMode === 'SINGLE' && currentPlayer !== humanPlayerSymbol) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    setIsXNext(!isXNext);
  }, [board, winnerResult, isAiThinking, gameMode, currentPlayer, humanPlayerSymbol, isXNext]);

  // --- Effects ---

  useEffect(() => {
    const result = checkWinner(board);
    if (result) {
      setWinnerResult(result);
    }
  }, [board]);

  useEffect(() => {
    if (gameMode === 'SINGLE' && !winnerResult && currentPlayer !== humanPlayerSymbol) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const aiSymbol = humanPlayerSymbol === 'X' ? 'O' : 'X';
        const aiMoveIndex = getBestMove(board, aiSymbol);
        
        if (aiMoveIndex !== -1) {
          setBoard(prev => {
            const newBoard = [...prev];
            newBoard[aiMoveIndex] = aiSymbol;
            return newBoard;
          });
          setIsXNext(prev => !prev);
        }
        setIsAiThinking(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [gameMode, winnerResult, currentPlayer, humanPlayerSymbol, board]);

  return (
    <div className="flex flex-col items-center gap-6 w-full animate-in fade-in zoom-in duration-300">
      
      {/* Header with Back Button */}
      <div className="w-full flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded-full transition-all"
          title="Back to Games"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight absolute left-1/2 -translate-x-1/2 pointer-events-none">
          Tic Tac Toe
        </h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Mode Selector */}
      <div className="bg-slate-200 dark:bg-slate-700 p-1 rounded-xl flex w-full max-w-xs shadow-inner transition-colors">
        <button
          onClick={() => toggleMode('SINGLE')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
            gameMode === 'SINGLE' 
              ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400' 
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <User className="w-4 h-4" />
          vs AI
        </button>
        <button
          onClick={() => toggleMode('TWO_PLAYER')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
            gameMode === 'TWO_PLAYER' 
              ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400' 
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          2 Player
        </button>
      </div>

      {/* Match Info */}
      <div className="flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/50 px-4 py-2 rounded-full border border-slate-200/60 dark:border-slate-700/60">
        <div className="flex items-center gap-1.5">
          {gameMode === 'SINGLE' ? <User className="w-4 h-4" /> : <span className="font-bold">P1</span>}
          <span className={humanPlayerSymbol === 'X' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : ''}>
            {humanPlayerSymbol}
          </span>
        </div>
        <ArrowRightLeft className="w-3 h-3 opacity-30" />
        <div className="flex items-center gap-1.5">
          {gameMode === 'SINGLE' ? <Bot className="w-4 h-4" /> : <span className="font-bold">P2</span>}
          <span className={humanPlayerSymbol === 'O' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : ''}>
            {humanPlayerSymbol === 'X' ? 'O' : 'X'}
          </span>
        </div>
      </div>

      <GameStatus 
        winnerResult={winnerResult} 
        isXNext={isXNext} 
        gameMode={gameMode}
        humanPlayerSymbol={humanPlayerSymbol}
        isAiThinking={isAiThinking}
      />

      <Board 
        board={board} 
        onSquareClick={handleSquareClick} 
        winningLine={winnerResult?.line || null}
      />

      <button
        onClick={handleGameEndAction}
        className={`
          group flex items-center gap-2 px-8 py-3 rounded-full font-semibold shadow-lg transition-all duration-300
          ${winnerResult 
            ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/30 hover:scale-105' 
            : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:shadow-xl dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-400'
          }
        `}
      >
        <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${winnerResult ? 'group-hover:rotate-180' : ''}`} />
        <span>{winnerResult ? 'Next Match' : 'Restart'}</span>
      </button>

      <footer className="mt-4 text-slate-400 dark:text-slate-600 text-xs font-medium tracking-wide">
        {gameMode === 'SINGLE' ? 'SINGLE PLAYER MODE' : 'TWO PLAYER MODE'}
      </footer>
    </div>
  );
};