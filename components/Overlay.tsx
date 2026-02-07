
import React, { useState, useEffect } from 'react';
import { AppState, GestureType } from '../types';
import { CONFESSION_MESSAGES } from '../constants';

interface Props {
  appState: AppState;
  gesture: GestureType;
  cursorPos: { x: number, y: number } | null;
  onCloseModal: () => void;
}

const Overlay: React.FC<Props> = ({ appState, gesture, cursorPos, onCloseModal }) => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // 使用浪漫鋼琴曲連結替代 YouTube 連結 (Audio 對象限制)
  const [audio] = useState(new Audio('https://www.chosic.com/wp-content/uploads/2021/04/And-So-It-Begins-Inspired-By-Romantic-Piano.mp3'));

  useEffect(() => {
    if (appState === AppState.MODAL) {
      const interval = setInterval(() => {
        setMsgIndex(prev => (prev + 1) % CONFESSION_MESSAGES.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [appState]);

  const toggleMusic = () => {
    if (isPlaying) {
      audio.pause();
    } else {
      audio.loop = true;
      audio.play().catch(e => console.error("Audio playback failed:", e));
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <>
      {/* Custom Cursor */}
      {cursorPos && (
        <div 
          className="pointer-events-none fixed z-[100] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400 blur-sm shadow-[0_0_15px_rgba(240,118,139,0.8)] transition-transform duration-75"
          style={{ left: `${cursorPos.x * 100}%`, top: `${cursorPos.y * 100}%` }}
        >
            <div className="absolute inset-0 animate-ping rounded-full bg-pink-200/50" />
        </div>
      )}

      {/* HUD Info */}
      <div className="fixed left-8 top-8 z-50 pointer-events-none">
        <h1 className="text-xl md:text-2xl font-serif italic tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#f0768b] to-purple-400 drop-shadow-sm">
          Jessica love Fu
        </h1>
        <div className="mt-2 flex items-center gap-4">
            <div className="flex items-center gap-2 bg-pink-900/20 px-3 py-1 rounded-full border border-pink-500/20 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#f0768b] animate-pulse" />
                <span className="text-[9px] text-[#f0768b] uppercase tracking-widest">{appState}</span>
            </div>
            <div className="text-[9px] text-pink-400/50 uppercase tracking-widest font-mono">
                {gesture}
            </div>
        </div>
      </div>

      {/* Confession Modal - Refactored for Readability: White background, Pink border, Black text */}
      {appState === AppState.MODAL && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm transition-all duration-700">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border-4 border-[#f0768b] bg-white p-10 md:p-14 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
            
            {/* Subtle decorative elements for the white theme */}
            <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-pink-50 blur-[40px]" />
            <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-purple-50 blur-[40px]" />
            
            <button 
              onClick={onCloseModal}
              className="absolute right-6 top-6 text-slate-400 hover:text-slate-900 transition-colors z-10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex flex-col items-center text-center space-y-8">
              <div className="text-[#f0768b] animate-pulse">
                <svg width="50" height="50" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>

              <div className="min-h-[160px] flex items-center justify-center w-full">
                  <p className="text-xl md:text-2xl font-medium leading-relaxed text-slate-900 italic tracking-wide animate-fade-in font-serif whitespace-pre-line">
                    "{CONFESSION_MESSAGES[msgIndex]}"
                  </p>
              </div>

              <div className="flex gap-4 w-full justify-center">
                  <button 
                    onClick={toggleMusic}
                    className="flex items-center gap-3 px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all active:scale-95 group"
                  >
                    <span className="text-xs font-bold text-slate-800 tracking-widest uppercase group-hover:text-slate-900">
                        {isPlaying ? 'PAUSE BGM' : 'PLAY ROMANCE'}
                    </span>
                  </button>
                  <button 
                     onClick={onCloseModal}
                     className="px-10 py-3 rounded-full bg-[#f0768b] hover:bg-[#e0667b] shadow-lg shadow-pink-500/30 transition-all active:scale-95"
                  >
                     <span className="text-xs font-bold text-white tracking-widest uppercase">CLOSE</span>
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confess Status UI (I Love You) */}
      {appState === AppState.CONFESS && (
          <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
              <span className="text-[6rem] md:text-[10rem] font-serif font-black text-[#f0768b]/40 italic lowercase select-none animate-pulse drop-shadow-[0_0_40px_rgba(240,118,139,0.9)] whitespace-nowrap tracking-tight">
                  I Love You
              </span>
          </div>
      )}

      {/* Interaction Hints */}
      <div className="fixed bottom-8 left-8 flex flex-col gap-2 text-[10px] text-[#f0768b]/60 uppercase tracking-widest font-bold">
        <div className="flex items-center gap-2">
            <span className="w-8 h-[1px] bg-[#f0768b]/40" />
            <span>👍 "Great"</span>
        </div>
        <div className="flex items-center gap-2">
            <span className="w-8 h-[1px] bg-[#f0768b]/40" />
            <span>✌️ "Ya"</span>
        </div>
        <div className="flex items-center gap-2">
            <span className="w-8 h-[1px] bg-[#f0768b]/40" />
            <span>✋ "Open Hand" </span>
        </div>
        <div className="flex items-center gap-2">
            <span className="w-8 h-[1px] bg-[#f0768b]/40" />
            <span>🤏 "Pitch"</span>
        </div>
      </div>
    </>
  );
};

export default Overlay;
