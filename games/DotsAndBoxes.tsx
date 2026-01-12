import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps, GameMode, DnbPlayer } from '../types';
import { createInitialState, getBestMoveDnb, checkCompletedBoxes, isGameComplete, ROWS, COLS } from '../utils/dotsAndBoxesLogic';
import { ArrowLeft, User, Users, Bot, RefreshCw, Trophy } from 'lucide-react';

export const DotsAndBoxes: React.FC<GameComponentProps> = ({ onBack }) => {
  const [gameMode, setGameMode] = useState<GameMode>('SINGLE');
  const [humanPlayerId, setHumanPlayerId] = useState<DnbPlayer>('P1');
  const [gameState, setGameState] = useState(createInitialState());
  const [currentPlayer, setCurrentPlayer] = useState<DnbPlayer>('P1');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [winner, setWinner] = useState<DnbPlayer | 'Draw' | null>(null);

  // Constants for rendering
  const DOT_SIZE = 12; // Visual dot size
  const SPACING = 80; // Space between dots

  // Reset Game / Next Match
  const handleGameEndAction = useCallback(() => {
    if (winner) {
      setHumanPlayerId(prev => prev === 'P1' ? 'P2' : 'P1');
    }
    setGameState(createInitialState());
    setCurrentPlayer('P1'); // P1 always starts
    setWinner(null);
    setIsAiThinking(false);
  }, [winner]);

  const toggleMode = (mode: GameMode) => {
    setGameMode(mode);
    setGameState(createInitialState());
    setHumanPlayerId('P1');
    setCurrentPlayer('P1');
    setWinner(null);
    setIsAiThinking(false);
  };

  // Handle Move Logic
  const handleLineClick = useCallback((type: 'h' | 'v', r: number, c: number) => {
    if (winner || isAiThinking) return;
    if (gameMode === 'SINGLE' && currentPlayer !== humanPlayerId) return;

    if (type === 'h' && gameState.hLines[r][c]) return; // Already taken
    if (type === 'v' && gameState.vLines[r][c]) return; // Already taken

    performMove(type, r, c);
  }, [gameState, winner, isAiThinking, gameMode, currentPlayer, humanPlayerId]);

  const performMove = (type: 'h' | 'v', r: number, c: number) => {
    setGameState(prev => {
      const newH = prev.hLines.map(row => [...row]);
      const newV = prev.vLines.map(row => [...row]);
      
      if (type === 'h') newH[r][c] = true;
      else newV[r][c] = true;

      const { newBoxes, updatedBoxes } = checkCompletedBoxes(newH, newV, prev.boxes, currentPlayer);
      
      const newScores = { ...prev.scores };
      if (newBoxes > 0) {
        newScores[currentPlayer] += newBoxes;
      }

      const nextState = {
        hLines: newH,
        vLines: newV,
        boxes: updatedBoxes,
        scores: newScores
      };

      // Check win condition
      if (isGameComplete(updatedBoxes)) {
         if (newScores.P1 > newScores.P2) setWinner('P1');
         else if (newScores.P2 > newScores.P1) setWinner('P2');
         else setWinner('Draw');
      }

      // If no boxes made, switch turn. If box made, keep turn.
      if (newBoxes === 0) {
        setCurrentPlayer(curr => curr === 'P1' ? 'P2' : 'P1');
      }

      return nextState;
    });
  };

  // AI Logic
  useEffect(() => {
    if (gameMode === 'SINGLE' && !winner && currentPlayer !== humanPlayerId) {
      setIsAiThinking(true);
      const timer = setTimeout(() => {
        const move = getBestMoveDnb(gameState);
        if (move) {
            setGameState(prev => {
                const newH = prev.hLines.map(row => [...row]);
                const newV = prev.vLines.map(row => [...row]);
                
                if (move.type === 'h') newH[move.r][move.c] = true;
                else newV[move.r][move.c] = true;
          
                const { newBoxes, updatedBoxes } = checkCompletedBoxes(newH, newV, prev.boxes, currentPlayer);
                
                const newScores = { ...prev.scores };
                if (newBoxes > 0) {
                  newScores[currentPlayer] += newBoxes;
                }
          
                return {
                  hLines: newH,
                  vLines: newV,
                  boxes: updatedBoxes,
                  scores: newScores
                };
            });
            
            // Re-eval move on current state to decide turn switch logic locally for the effect flow
            const dummyH = gameState.hLines.map(row => [...row]);
            const dummyV = gameState.vLines.map(row => [...row]);
            if(move.type === 'h') dummyH[move.r][move.c] = true;
            else dummyV[move.r][move.c] = true;
            const { newBoxes } = checkCompletedBoxes(dummyH, dummyV, gameState.boxes, currentPlayer);
            
            if (newBoxes === 0) {
                setCurrentPlayer(prev => prev === 'P1' ? 'P2' : 'P1');
            }
        }
        setIsAiThinking(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [gameMode, winner, currentPlayer, gameState, humanPlayerId]);

  // Separate effect for winner detection
  useEffect(() => {
      if (!winner && isGameComplete(gameState.boxes)) {
          if (gameState.scores.P1 > gameState.scores.P2) setWinner('P1');
          else if (gameState.scores.P2 > gameState.scores.P1) setWinner('P2');
          else setWinner('Draw');
      }
  }, [gameState, winner]);


  return (
    <div className="flex flex-col items-center gap-6 w-full animate-in fade-in zoom-in duration-300">
      
      {/* Header */}
      <div className="w-full flex items-center justify-between">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded-full transition-all">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight absolute left-1/2 -translate-x-1/2 pointer-events-none">
          Dots & Boxes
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

      {/* Score Board */}
      <div className="flex items-center gap-8 w-full max-w-xs justify-center">
         <div className={`flex flex-col items-center p-3 rounded-xl min-w-[90px] transition-all border-2 ${currentPlayer === 'P1' && !winner ? 'bg-indigo-50 border-indigo-200 scale-105 shadow-md dark:bg-indigo-900/30 dark:border-indigo-700' : 'bg-white border-transparent dark:bg-slate-800 dark:border-transparent'}`}>
             <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                {gameMode === 'SINGLE' ? (humanPlayerId === 'P1' ? 'You' : 'AI') : 'P1'}
             </span>
             <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{gameState.scores.P1}</span>
         </div>
         <div className={`flex flex-col items-center p-3 rounded-xl min-w-[90px] transition-all border-2 ${currentPlayer === 'P2' && !winner ? 'bg-rose-50 border-rose-200 scale-105 shadow-md dark:bg-rose-900/30 dark:border-rose-700' : 'bg-white border-transparent dark:bg-slate-800 dark:border-transparent'}`}>
             <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                {gameMode === 'SINGLE' ? (humanPlayerId === 'P2' ? 'You' : 'AI') : 'P2'}
             </span>
             <span className="text-3xl font-bold text-rose-500 dark:text-rose-400">{gameState.scores.P2}</span>
         </div>
      </div>

      {/* Game Status Message */}
      {winner ? (
          <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-6 py-2 rounded-full shadow-lg animate-bounce border border-slate-100 dark:border-slate-700">
              <Trophy className={`w-5 h-5 ${winner === 'P1' ? 'text-indigo-600 dark:text-indigo-400' : winner === 'P2' ? 'text-rose-500 dark:text-rose-400' : 'text-slate-500'}`} />
              <span className="font-bold text-slate-800 dark:text-slate-200">
                  {winner === 'Draw' ? 'Game Draw!' : winner === 'P1' ? (gameMode === 'SINGLE' ? (humanPlayerId === 'P1' ? 'You Win!' : 'AI Wins!') : 'Player 1 Wins!') : (gameMode === 'SINGLE' ? (humanPlayerId === 'P2' ? 'You Win!' : 'AI Wins!') : 'Player 2 Wins!')}
              </span>
          </div>
      ) : (
          <div className="h-10 flex items-center text-slate-500 dark:text-slate-400 font-medium">
              {isAiThinking ? (
                  <span className="flex items-center gap-2 animate-pulse"><Bot className="w-4 h-4" /> AI is thinking...</span>
              ) : (
                  <span>
                      {gameMode === 'SINGLE' && currentPlayer === humanPlayerId ? "Your Turn" : ""}
                      {gameMode === 'TWO_PLAYER' ? `Player ${currentPlayer === 'P1' ? '1' : '2'}'s Turn` : ""}
                  </span>
              )}
          </div>
      )}

      {/* The Grid Board */}
      <div className="relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-xl select-none" style={{ width: '320px', height: '320px' }}>
         {/* Render Horizontal Lines */}
         {gameState.hLines.map((row, r) => row.map((taken, c) => (
             <div 
                key={`h-${r}-${c}`}
                onClick={() => handleLineClick('h', r, c)}
                className={`absolute h-3 transition-colors duration-200 cursor-pointer flex items-center justify-center z-10`}
                style={{
                    top: r * SPACING + 24 - 6, // 24 padding, -6 half height
                    left: c * SPACING + 24,
                    width: SPACING,
                }}
             >
                 {/* Visible Line */}
                 <div className={`h-1.5 w-full rounded-full transition-all duration-300 ${taken ? 'opacity-100' : 'opacity-0 hover:opacity-30 bg-slate-300 dark:bg-slate-600'} ${taken && gameState.hLines[r][c] ? 'bg-slate-800 dark:bg-slate-200' : ''}`} />
             </div>
         )))}

         {/* Render Vertical Lines */}
         {gameState.vLines.map((row, r) => row.map((taken, c) => (
             <div 
                key={`v-${r}-${c}`}
                onClick={() => handleLineClick('v', r, c)}
                className={`absolute w-3 transition-colors duration-200 cursor-pointer flex items-center justify-center z-10`}
                style={{
                    top: r * SPACING + 24,
                    left: c * SPACING + 24 - 6, // -6 half width
                    height: SPACING,
                }}
             >
                 <div className={`w-1.5 h-full rounded-full transition-all duration-300 ${taken ? 'opacity-100' : 'opacity-0 hover:opacity-30 bg-slate-300 dark:bg-slate-600'} ${taken && gameState.vLines[r][c] ? 'bg-slate-800 dark:bg-slate-200' : ''}`} />
             </div>
         )))}

         {/* Render Boxes (Fills) */}
         {gameState.boxes.map((row, r) => row.map((owner, c) => (
             <div 
                key={`b-${r}-${c}`}
                className={`absolute transition-all duration-500 rounded-lg flex items-center justify-center transform ${owner ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
                style={{
                    top: r * SPACING + 24 + 8, // +8 offset for gap
                    left: c * SPACING + 24 + 8,
                    width: SPACING - 16,
                    height: SPACING - 16,
                }}
             >
                 {owner && (
                     <div className={`w-full h-full rounded-lg ${owner === 'P1' ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'bg-rose-100 dark:bg-rose-900/50'}`}></div>
                 )}
                 {owner && (
                    <span className={`absolute font-bold text-xl ${owner === 'P1' ? 'text-indigo-400' : 'text-rose-400'}`}>
                        {owner === 'P1' ? (gameMode === 'SINGLE' ? (humanPlayerId === 'P1' ? 'Y' : 'AI') : '1') : (gameMode === 'SINGLE' ? (humanPlayerId === 'P2' ? 'Y' : 'AI') : '2')}
                    </span>
                 )}
             </div>
         )))}

         {/* Render Dots */}
         {Array(ROWS + 1).fill(0).map((_, r) => (
             Array(COLS + 1).fill(0).map((_, c) => (
                 <div 
                    key={`d-${r}-${c}`}
                    className="absolute rounded-full bg-slate-800 dark:bg-slate-200 z-20 shadow-sm"
                    style={{
                        width: DOT_SIZE,
                        height: DOT_SIZE,
                        top: r * SPACING + 24 - (DOT_SIZE/2),
                        left: c * SPACING + 24 - (DOT_SIZE/2),
                    }}
                 />
             ))
         ))}
      </div>
      
      {/* Restart */}
      <button
        onClick={handleGameEndAction}
        className={`
          group flex items-center gap-2 px-8 py-3 rounded-full font-semibold shadow-lg transition-all duration-300 mt-4
          ${winner 
            ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/30 hover:scale-105' 
            : 'bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:shadow-xl dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-400'
          }
        `}
      >
        <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${winner ? 'group-hover:rotate-180' : ''}`} />
        <span>{winner ? 'Next Match' : 'Restart Board'}</span>
      </button>

    </div>
  );
};