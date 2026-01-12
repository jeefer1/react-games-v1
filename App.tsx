import React, { useState, useEffect } from 'react';
import { TicTacToe } from './games/TicTacToe';
import { DotsAndBoxes } from './games/DotsAndBoxes';
import { ConnectFour } from './games/ConnectFour';
import { Game2048 } from './games/Game2048';
import { Grid3X3, Grip, ArrowDownToLine, Layers, Moon, Sun } from 'lucide-react';

type Screen = 'HOME' | 'TTT' | 'DNB' | 'C4' | '2048';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('HOME');
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'TTT':
        return <TicTacToe onBack={() => setCurrentScreen('HOME')} />;
      case 'DNB':
        return <DotsAndBoxes onBack={() => setCurrentScreen('HOME')} />;
      case 'C4':
        return <ConnectFour onBack={() => setCurrentScreen('HOME')} />;
      case '2048':
        return <Game2048 onBack={() => setCurrentScreen('HOME')} />;
      default:
        return (
          <div className="flex flex-col items-center gap-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
             
             <div className="text-center space-y-2 mt-8">
               <h1 className="text-5xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Zen Games</h1>
               <p className="text-slate-500 dark:text-slate-400 font-medium">Choose a classic game to play</p>
             </div>

             <div className="grid grid-cols-1 gap-4 w-full px-4">
               
               {/* Tic Tac Toe Card */}
               <button 
                 onClick={() => setCurrentScreen('TTT')}
                 className="group relative flex items-center gap-6 bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-700"
               >
                 <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex flex-shrink-0 items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                   <Grid3X3 className="w-7 h-7" />
                 </div>
                 <div className="text-left">
                   <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Tic Tac Toe</h3>
                   <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Match 3 to Win</span>
                 </div>
               </button>

               {/* Dots & Boxes Card */}
               <button 
                 onClick={() => setCurrentScreen('DNB')}
                 className="group relative flex items-center gap-6 bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-700"
               >
                 <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-900/30 flex flex-shrink-0 items-center justify-center text-rose-500 dark:text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-colors duration-300">
                   <Grip className="w-7 h-7" />
                 </div>
                 <div className="text-left">
                   <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Dots & Boxes</h3>
                   <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Claim the Grid</span>
                 </div>
               </button>

               {/* Connect Four Card */}
               <button 
                 onClick={() => setCurrentScreen('C4')}
                 className="group relative flex items-center gap-6 bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-700"
               >
                 <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-900/30 flex flex-shrink-0 items-center justify-center text-amber-500 dark:text-amber-400 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                   <ArrowDownToLine className="w-7 h-7" />
                 </div>
                 <div className="text-left">
                   <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Connect Four</h3>
                   <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Connect 4 in a Row</span>
                 </div>
               </button>

               {/* 2048 Card */}
               <button 
                 onClick={() => setCurrentScreen('2048')}
                 className="group relative flex items-center gap-6 bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-700"
               >
                 <div className="w-14 h-14 rounded-2xl bg-yellow-50 dark:bg-yellow-900/30 flex flex-shrink-0 items-center justify-center text-yellow-600 dark:text-yellow-400 group-hover:bg-yellow-600 group-hover:text-white transition-colors duration-300">
                   <Layers className="w-7 h-7" />
                 </div>
                 <div className="text-left">
                   <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">2048</h3>
                   <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Join the Numbers</span>
                 </div>
               </button>

             </div>

             <div className="mt-4 text-center text-slate-400 dark:text-slate-500 text-sm">
               <p>More games coming soon...</p>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-200 dark:from-slate-900 dark:to-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-700 dark:selection:bg-indigo-900 dark:selection:text-indigo-300 transition-colors duration-500 relative">
       
       {/* Theme Toggle - Fixed Top Right */}
       <button 
         onClick={toggleTheme}
         className="absolute top-6 right-6 p-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-full shadow-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:scale-110 transition-all border border-slate-200 dark:border-slate-700 z-50"
         aria-label="Toggle Dark Mode"
       >
         {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
       </button>

       {renderScreen()}
    </div>
  );
};

export default App;