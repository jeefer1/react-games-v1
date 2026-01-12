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
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white rounded-full transition-all">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight absolute left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap">
          Connect Four
        </h1>
        <div className="w-10"></div>
      </div>

      {/* Mode Selector */}
      <div className="bg-slate-200 p-1 rounded-xl flex w-full max-w-xs shadow-inner">
        <button onClick={() => toggleMode('SINGLE')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${gameMode === 'SINGLE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <User className="w-4 h-4" /> vs AI
        </button>
        <button onClick={() => toggleMode('TWO_PLAYER')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${gameMode === 'TWO_PLAYER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
          <Users className="w-4 h-4" /> 2 Player
        </button>
      </div>

      {/* Status Bar */}
      {winner ? (
         <div className="flex items-center gap-2 bg-white px-6 py-2 rounded-full shadow-lg animate-bounce border border-slate-100">
            <Trophy className={`w-5 h-5 ${winner === 'P1' ? 'text-indigo-600' : winner === 'P2' ? 'text-rose-500' : 'text-slate-500'}`} />
            <span className="font-bold text-slate-800">
                {winner === 'Draw' ? 'Game Draw!' : winner === 'P1' ? (gameMode === 'SINGLE' ? (humanPlayerId === 'P1' ? 'You Win!' : 'AI Wins!') : 'Player 1 Wins!') : (gameMode === 'SINGLE' ? (humanPlayerId === 'P2' ? 'You Win!' : 'AI Wins!') : 'Player 2 Wins!')}
            </span>
         </div>
      ) : (
         <div className={`flex items-center gap-3 px-5 py-2 rounded-full shadow-sm border transition-colors duration-300 ${currentPlayer === 'P1' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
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

      {/* Game Board */}
      <div className="relative bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-slate-200">
        
        {/* Hover Indicator */}
        {!winner && !isAiThinking && hoverCol !== null && (
           <div 
             className={`absolute -top-8 left-4 transition-all duration-150 transform`}
             style={{ 
               left: `calc(16px + ${hoverCol} * ((100% - 32px) / 7) + ((100% - 32px) / 14) - 12px)`
             }}
           >
             <ArrowDown className={`w-6 h-6 animate-bounce ${currentPlayer === 'P1' ? 'text-indigo-500' : 'text-rose-500'}`} />
           </div>
        )}

        {/* The Grid */}
        <div className="bg-slate-700 p-2 sm:p-3 rounded-2xl shadow-inner">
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
                       w-8 h-8 sm:w-12 sm:h-12 rounded-full shadow-inner transition-all duration-500
                       ${board[rowIndex][colIndex] === 'P1' ? 'bg-indigo-500 shadow-indigo-700 ring-2 ring-indigo-900/20 scale-100' : ''}
                       ${board[rowIndex][colIndex] === 'P2' ? 'bg-rose-500 shadow-rose-700 ring-2 ring-rose-900/20 scale-100' : ''}
                       ${board[rowIndex][colIndex] === null ? 'bg-slate-200 shadow-inner' : ''}
                       ${!board[rowIndex][colIndex] && !winner && !isAiThinking && hoverCol === colIndex ? 'opacity-80' : ''}
                     `}
                   />
                ))}
              </div>
            ))}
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
            : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:shadow-xl'
          }
        `}
      >
        <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${winner ? 'group-hover:rotate-180' : ''}`} />
        <span>{winner ? 'Next Match' : 'Restart Game'}</span>
      </button>

    </div>
  );
};