import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Sparkles, Shield, Crown } from 'lucide-react';
import { UserProfile } from '../types';

interface AndroidHeaderProps {
  isMobileFrame: boolean;
  onToggleFrame: () => void;
  user: UserProfile;
  onTogglePremium: () => void;
}

export const AndroidHeader: React.FC<AndroidHeaderProps> = ({
  isMobileFrame,
  onToggleFrame,
  user,
  onTogglePremium,
}) => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-rose-950/40">
      {/* Android Status Bar */}
      <div className="flex items-center justify-between px-5 pt-2 pb-1 text-xs font-semibold text-slate-400 select-none">
        <span className="tracking-tight text-slate-200">{time || '09:41'}</span>

        {/* Center pill punch-hole in mobile frame */}
        {isMobileFrame && (
          <div className="w-4 h-4 rounded-full bg-slate-950 border border-slate-800 shadow-inner flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          </div>
        )}

        <div className="flex items-center space-x-2 text-[10px]">
          <span className="text-rose-400 font-bold tracking-widest">5G</span>
          <div className="flex items-end space-x-0.5 h-2.5">
            <div className="w-0.5 h-1 bg-slate-400 rounded-sm" />
            <div className="w-0.5 h-1.5 bg-slate-400 rounded-sm" />
            <div className="w-0.5 h-2 bg-slate-400 rounded-sm" />
            <div className="w-0.5 h-2.5 bg-slate-200 rounded-sm" />
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-[10px] text-slate-300">98%</span>
            <div className="w-4 h-2.5 rounded-[3px] border border-slate-400 p-[1px] flex items-center">
              <div className="w-full h-full bg-rose-400 rounded-[1.5px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="flex items-center justify-between px-5 py-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-300 flex items-center justify-center shadow-lg shadow-rose-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-slate-100 tracking-tight">AI Skin Analyzer</h1>
              <button
                onClick={onTogglePremium}
                className={`px-1.5 py-0.5 text-[9px] uppercase font-black tracking-wider rounded-md flex items-center gap-1 transition-all ${
                  user.isPremium
                    ? 'bg-gradient-to-r from-amber-500/20 to-rose-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
                title="Toggle Premium membership state"
              >
                <Crown className="w-2.5 h-2.5" />
                {user.isPremium ? 'PRO' : 'FREE'}
              </button>
            </div>
            <p className="text-[11px] text-rose-300/80 font-medium">Personal Skincare Companion</p>
          </div>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center space-x-2">
          {/* Streak pill */}
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-950/40 border border-rose-800/40 text-[11px] text-rose-300 font-bold">
            <span>🔥 {user.streak}d Streak</span>
          </div>

          {/* Frame Toggle */}
          <button
            onClick={onToggleFrame}
            data-testid="toggle_frame_button"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-all text-xs flex items-center gap-1.5 border border-slate-700/60"
            title={isMobileFrame ? 'Expand to Fullscreen Web' : 'Switch to Android Mobile Device'}
          >
            {isMobileFrame ? (
              <>
                <Monitor className="w-4 h-4 text-rose-400" />
                <span className="hidden sm:inline text-[11px]">Wide</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4 text-rose-400" />
                <span className="hidden sm:inline text-[11px]">Phone</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
