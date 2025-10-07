import React from 'react';
import { Home, Camera, Sparkles, Sliders, History, Brain, Settings } from 'lucide-react';
import { ActiveNavTab } from '../types';

interface NavigationProps {
  activeTab: ActiveNavTab;
  onTabChange: (tab: ActiveNavTab) => void;
  streakDays: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [
    { id: 'home' as ActiveNavTab, label: 'Home', icon: Home },
    { id: 'analyze' as ActiveNavTab, label: 'Check Skin', icon: Camera, isCenter: true },
    { id: 'routine' as ActiveNavTab, label: 'Routine', icon: Sparkles },
    { id: 'simulations' as ActiveNavTab, label: 'Simulations', icon: Sliders },
    { id: 'progress' as ActiveNavTab, label: 'Timeline', icon: History },
    { id: 'coach' as ActiveNavTab, label: 'AI Coach', icon: Brain },
    { id: 'settings' as ActiveNavTab, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="sticky bottom-0 z-30 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/80 px-2 pt-2 pb-2.5 shadow-2xl">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          if (tab.isCenter) {
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                data-testid={`nav_tab_${tab.id}`}
                className="relative -top-3 flex flex-col items-center group"
                title="Capture & Analyze Skin"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 via-pink-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-rose-600/30 group-active:scale-95 transition-transform ring-4 ring-slate-900">
                  <Icon className="w-6 h-6 stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-bold text-rose-300 mt-1">Check</span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              data-testid={`nav_tab_${tab.id}`}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive ? 'text-rose-400 font-bold' : 'text-slate-400 hover:text-slate-200 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive ? 'bg-rose-500/15 text-rose-400 shadow-sm' : 'hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'scale-110 text-rose-400' : 'text-slate-400'}`} />
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight ${isActive ? 'text-rose-300 font-semibold' : 'text-slate-400'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Android gesture navigation pill */}
      <div className="w-24 h-1 bg-slate-700/60 rounded-full mx-auto mt-2" />
    </nav>
  );
};
