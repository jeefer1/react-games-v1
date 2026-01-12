import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps, G2048Board } from '../types';
import { createInitialBoard, processMove, spawnTile, checkGameOver, hasWon } from '../utils/game2048Logic';
import { ArrowLeft, RefreshCw, Trophy, AlertCircle } from 'lucide-react';

export const Game2048: React.FC<GameComponentProps> = ({ onBack }) => {
  const [board, setBoard] = useState<G2048Board>(createInitialBoard());
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [hasContinued, setHasContinued] = useState(false);

  // Touch handling
  const touchStart = useRef<{x: number, y: number} | null>(null);

  const resetGame = useCallback(() => {
    setBoard(createInitialBoard());
    setScore(0);
    setGameOver(false);
    setWon(false);
    setHasContinued(false);
  }, []);

  const handleMove = useCallback((direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    if (gameOver) return;
    if (won && !hasContinued) return;

    const result = processMove(board, direction);
    if (result.moved) {
      const newBoard = result.board;
      spawnTile(newBoard);
      setBoard(newBoard);

      // Update Score
      setScore(s => s + result.score);

      // Check Status
      if (hasWon(newBoard) && !hasContinued && !won) {
        setWon(true);
      } else if (checkGameOver(newBoard)) {
        setGameOver(true);
      }
    }
  }, [board, gameOver, won, hasContinued]);

  // Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling
      if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      switch(e.key) {
        case 'ArrowUp': handleMove('UP'); break;
        case 'ArrowDown': handleMove('DOWN'); break;
        case 'ArrowLeft': handleMove('LEFT'); break;
        case 'ArrowRight': handleMove('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);

  // Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const diffX = e.changedTouches[0].clientX - touchStart.current.x;
    const diffY = e.changedTouches[0].clientY - touchStart.current.y;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (Math.abs(diffX) > 30) handleMove(diffX > 0 ? 'RIGHT' : 'LEFT');
    } else {
      if (Math.abs(diffY) > 30) handleMove(diffY > 0 ? 'DOWN' : 'UP');
    }
    touchStart.current = null;
  };

  const getTileColor = (val: number) => {
    switch(val) {
      case 2: return 'bg-slate-200 text-slate-700';
      case 4: return 'bg-orange-100 text-slate-700';
      case 8: return 'bg-orange-300 text-white';
      case 16: return 'bg-orange-400 text-white';
      case 32: return 'bg-orange-500 text-white';
      case 64: return 'bg-orange-600 text-white';
      case 128: return 'bg-amber-400 text-white shadow-[0_0_15px_rgba(251,191,36,0.4)]';
      case 256: return 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]';
      case 512: return 'bg-amber-600 text-white shadow-[0_0_20px_rgba(217,119,6,0.5)]';
      case 1024: return 'bg-yellow-500 text-white shadow-[0_0_25px_rgba(234,179,8,0.5)]';
      case 2048: return 'bg-yellow-600 text-white shadow-[0_0_30px_rgba(202,138,4,0.6)] ring-2 ring-yellow-300';
      default: return 'bg-slate-900 text-white';
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full animate-in fade-in zoom-in duration-300">
      
      {/* Header */}
      <div className="w-full flex items-center justify-between">
        <button 
          onClick={onBack} 
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded-full transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight absolute left-1/2 -translate-x-1/2 pointer-events-none">
          2048
        </h1>
        <div className="w-10"></div>
      </div>

      {/* Score */}
      <div className="bg-slate-700 dark:bg-slate-800 px-8 py-3 sm:px-10 sm:py-4 rounded-2xl text-center shadow-lg transform transition-all hover:scale-105 border border-slate-600 dark:border-slate-600">
        <span className="text-slate-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest block mb-1">Score</span>
        <div className="text-3xl sm:text-4xl font-extrabold text-white">{score}</div>
      </div>

      {/* Message Overlay */}
      {gameOver && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[90%] max-w-sm bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm p-6 sm:p-8 rounded-3xl shadow-2xl text-center animate-in zoom-in duration-300 border border-slate-200 dark:border-slate-700">
          <AlertCircle className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-slate-400 mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Game Over!</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium">No more moves possible.</p>
          <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-xl mb-6">
            <div className="text-sm text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Final Score</div>
            <div className="text-3xl font-bold text-slate-800 dark:text-white">{score}</div>
          </div>
          <button onClick={resetGame} className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-colors shadow-lg hover:shadow-indigo-500/30">
            Try Again
          </button>
        </div>
      )}

      {won && !hasContinued && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-[90%] max-w-sm bg-yellow-50/95 dark:bg-slate-800/95 backdrop-blur-sm p-6 sm:p-8 rounded-3xl shadow-2xl text-center animate-in zoom-in duration-300 border border-yellow-200 dark:border-yellow-900/30">
          <Trophy className="w-16 h-16 sm:w-20 sm:h-20 mx-auto text-yellow-500 mb-4 animate-bounce" />
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">2048!</h2>
          <p className="text-yellow-700 dark:text-yellow-500 font-medium mb-8 text-lg">You reached the goal!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={resetGame} className="bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-600 px-6 py-3 rounded-full font-bold hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
              New Game
            </button>
            <button onClick={() => setHasContinued(true)} className="bg-yellow-500 text-white px-8 py-3 rounded-full font-bold hover:bg-yellow-600 transition-colors shadow-lg hover:shadow-yellow-500/30">
              Keep Going
            </button>
          </div>
        </div>
      )}

      {/* Board */}
      <div 
        className="relative bg-slate-300 dark:bg-slate-700 p-2 sm:p-3 rounded-xl touch-none select-none shadow-inner mx-auto w-full max-w-[340px] sm:max-w-[400px] transition-colors"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {board.map((row, r) => row.map((val, c) => (
             <div 
               key={`${r}-${c}`} 
               className="aspect-square w-full rounded-lg bg-slate-200 dark:bg-slate-600 relative transition-colors"
             >
                {/* Background placeholder is already handled by parent div color/grid, but we need empty cell bg */}
                {val > 0 && (
                  <div className={`
                    w-full h-full rounded-lg flex items-center justify-center font-bold text-2xl sm:text-4xl transition-all duration-200 animate-in zoom-in
                    ${getTileColor(val)}
                  `}>
                    {val}
                  </div>
                )}
             </div>
          )))}
        </div>
      </div>

      <div className="text-slate-400 dark:text-slate-500 text-xs sm:text-sm font-medium">
        Use arrow keys or swipe to move
      </div>
      
      {!gameOver && !won && (
         <button onClick={resetGame} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 dark:text-slate-500 dark:hover:text-indigo-400 transition-colors font-semibold text-sm mt-2">
            <RefreshCw className="w-4 h-4" /> Restart Game
         </button>
      )}

    </div>
  );
};