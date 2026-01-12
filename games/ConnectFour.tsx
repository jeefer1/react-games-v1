import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps, GameMode, C4Board, C4Player } from '../types';
import { createInitialBoard, dropPiece, checkC4Winner, isBoardFull, getBestMoveC4, ROWS, COLS } from '../utils/connectFourLogic';
import { ArrowLeft, User, Users, Bot, RefreshCw, Trophy, ArrowDown } from 'lucide-react';

export const ConnectFour: React.FC<GameComponentProps> = ({ onBack }) => {
  const [gameMode, setGameMode] = useState<GameMode>('SINGLE');
  const [humanPlayerId, setHumanPlayerId] = useState<C4Player>('P1');
  const [board, setBoard] = useState<C4Board>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<C4Player>('P1');
  const [winner, setWinner] = useState<C4Player | 'Draw' | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [hoverCol, setHoverCol] = useState<number | null>(null);

  const handleGameEndAction = useCallback(() => {
    if (winner) {
      setHumanPlayerId(prev => prev === 'P1' ? 'P2' : 'P1');
    }
    setBoard(createInitialBoard());
    setCurrentPlayer('P1'); // P1 always starts
    setWinner(null);
    setIsAiThinking(false);
  }, [winner]);

  const toggleMode = (mode: GameMode) => {
    setGameMode(mode);
    setHumanPlayerId('P1');
    setBoard(createInitialBoard());
    setCurrentPlayer('P1');
    setWinner(null);
    setIsAiThinking(false);
  };

  const handleColumnClick = useCallback((col: number) => {
    if (winner || isAiThinking) return;
    if (gameMode === 'SINGLE' && currentPlayer !== humanPlayerId) return;

    const result = dropPiece(board, col, currentPlayer);
    if (!result) return; // Column full

    setBoard(result.newBoard);
    
    // Check win/draw immediately
    const win = checkC4Winner(result.newBoard);
    if (win) {
      setWinner(win);
      return;
    }
    if (isBoardFull(result.newBoard)) {
      setWinner('Draw');
      return;
    }

    setCurrentPlayer(prev => prev === 'P1' ? 'P2' : 'P1');
  }, [board, winner, isAiThinking, gameMode, currentPlayer, humanPlayerId]);

  // AI Turn
  useEffect(() => {
    if (gameMode === 'SINGLE' && !winner && currentPlayer !== humanPlayerId) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const bestCol = getBestMoveC4(board, currentPlayer);
        const result = dropPiece(board, bestCol, currentPlayer);
        
        if (result) {
          setBoard(result.newBoard);
          const win = checkC4Winner(result.newBoard);
          if (win) setWinner(win);
          else if (isBoardFull(result.newBoard)) setWinner('Draw');
          else setCurrentPlayer(prev => prev === 'P1' ? 'P2' : 'P1');
        }
        setIsAiThinking(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [gameMode, winner, currentPlayer, board, humanPlayerId]);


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
          Connect Four
        </h1>
        <div className="w-10"></div>
      </div>

      {/* Mode Selector */}
      <div className="bg-slate-200 dark:bg-slate-700 p-1 rounded-xl flex w-full max-w-xs shadow-inner transition-colors">
        <button onClick={() => toggleMode('SINGLE')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${gameMode === 'SINGLE' ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
          <User className="w-4 h-4" /> vs AI
        </button>
        <button onClick={() => toggleMode('TWO_PLAYER')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${gameMode === 'TWO_PLAYER' ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
          <Users className="w-4 h-4" /> 2 Player
        </button>
      </div>

      {/* Status Bar */}
      {winner ? (
         <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-6 py-2 rounded-full shadow-lg animate-bounce border border-slate-100 dark:border-slate-700">
            <Trophy className={`w-5 h-5 ${winner === 'P1' ? 'text-indigo-600 dark:text-indigo-400' : winner === 'P2' ? 'text-rose-500 dark:text-rose-400' : 'text-slate-500'}`} />
            <span className="font-bold text-slate-800 dark:text-slate-200">
                {winner === 'Draw' ? 'Game Draw!' : winner === 'P1' ? (gameMode === 'SINGLE' ? (humanPlayerId === 'P1' ? 'You Win!' : 'AI Wins!') : 'Player 1 Wins!') : (gameMode === 'SINGLE' ? (humanPlayerId === 'P2' ? 'You Win!' : 'AI Wins!') : 'Player 2 Wins!')}
            </span>
         </div>
      ) : (
         <div className={`flex items-center gap-3 px-5 py-2 rounded-full shadow-sm border transition-colors duration-300 ${currentPlayer === 'P1' ? 'bg-indigo-50 border-indigo-100 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-300' : 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-300'}`}>
            {isAiThinking ? (
                <>
                  <Bot className="w-5 h-5 animate-pulse" />
                  <span className="font-medium text-base">AI is thinking...</span>
                </>
            ) : (
                <>
                  {currentPlayer === 'P1' ? <User className="w-5 h-5" /> : (gameMode === 'SINGLE' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />)}
                  <span className="font-medium text-base">
                    {gameMode === 'SINGLE' ? (currentPlayer === humanPlayerId ? "Your Turn" : "AI's Turn") : `Player ${currentPlayer === 'P1' ? '1' : '2'}'s Turn`}
                  </span>
                </>
            )}
         </div>
      )}

      {/* Game Board Container */}
      <div className="w-full max-w-[360px] sm:max-w-[420px]">
        {/* Hover Arrow Row */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 px-2 sm:px-3">
          {Array(7).fill(null).map((_, i) => (
             <div key={`arrow-${i}`} className="flex justify-center h-6 sm:h-8 items-end">
                {!winner && !isAiThinking && hoverCol === i && (
                  <ArrowDown className={`w-full h-auto max-w-[24px] animate-bounce ${currentPlayer === 'P1' ? 'text-indigo-500 dark:text-indigo-400' : 'text-rose-500 dark:text-rose-400'}`} />
                )}
             </div>
          ))}
        </div>

        {/* The Grid */}
        <div className="bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700">
          <div className="bg-slate-700 dark:bg-slate-900 p-2 sm:p-3 rounded-2xl shadow-inner">
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {board[0].map((_, colIndex) => (
                <div 
                  key={colIndex} 
                  className="flex flex-col gap-1 sm:gap-2 cursor-pointer group"
                  onClick={() => handleColumnClick(colIndex)}
                  onMouseEnter={() => setHoverCol(colIndex)}
                  onMouseLeave={() => setHoverCol(null)}
                >
                  {board.map((row, rowIndex) => (
                     <div 
                       key={`${rowIndex}-${colIndex}`}
                       className={`
                         aspect-square w-full rounded-full shadow-inner transition-all duration-500
                         ${board[rowIndex][colIndex] === 'P1' ? 'bg-indigo-500 shadow-indigo-700 ring-2 ring-indigo-900/20 scale-100' : ''}
                         ${board[rowIndex][colIndex] === 'P2' ? 'bg-rose-500 shadow-rose-700 ring-2 ring-rose-900/20 scale-100' : ''}
                         ${board[rowIndex][colIndex] === null ? 'bg-slate-200 dark:bg-slate-800 shadow-inner' : ''}
                         ${!board[rowIndex][colIndex] && !winner && !isAiThinking && hoverCol === colIndex ? 'opacity-80' : ''}
                       `}
                     />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Restart */}
      <button
        onClick={handleGameEndAction}
        className={`
          group flex items-center gap-2 px-8 py-3 rounded-full font-semibold shadow-lg transition-all duration-300 mt-2
          ${winner 
            ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/30 hover:scale-105' 
            : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:shadow-xl dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-400'
          }
        `}
      >
        <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${winner ? 'group-hover:rotate-180' : ''}`} />
        <span>{winner ? 'Next Match' : 'Restart Game'}</span>
      </button>

    </div>
  );
};