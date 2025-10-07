import React from 'react';
import {
  Camera,
  Sparkles,
  Calendar,
  Flame,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sliders,
  History,
  Brain,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { SkinAnalysis, SkinJourney, RoutineStep, UserProfile, ActiveNavTab } from '../types';

interface HomeViewProps {
  user: UserProfile;
  latestAnalysis: SkinAnalysis;
  activeJourney: SkinJourney;
  morningSteps: RoutineStep[];
  onNavigate: (tab: ActiveNavTab) => void;
  onStartRoutine: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  latestAnalysis,
  activeJourney,
  morningSteps,
  onNavigate,
  onStartRoutine,
}) => {
  const completedStepsCount = morningSteps.filter((s) => s.completed).length;
  const routineProgressPercent = Math.round((completedStepsCount / morningSteps.length) * 100);

  return (
    <div className="space-y-4 pb-20">
      {/* Personalized Greeting Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-1.5">
            Good morning, {user.name.split(' ')[0]} ✨
          </h2>
          <p className="text-xs text-rose-300 font-medium mt-0.5">
            Your skin journey is on <span className="font-bold text-white">Day {activeJourney.currentDay}</span> of {activeJourney.totalDays}.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold" title="Google Drive Cloud Sync Active">
            <span>☁️ Drive Synced</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-bold">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>{user.streak}d Streak</span>
          </div>
        </div>
      </div>

      {/* Daily AI Skin Brief */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-950/40 via-slate-900 to-amber-950/30 border border-rose-500/30 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-rose-400" />
            Daily Skin Brief
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Updated 08:30 AM</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-medium">
          "Your recent photos demonstrate high lighting consistency. T-zone shine is well-balanced within the hydrated barrier range. Keep up your morning SPF habit."
        </p>
        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-rose-300">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Non-diagnostic wellness guidance
          </span>
          <button
            onClick={() => onNavigate('coach')}
            className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
          >
            Ask AI Coach <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Primary Card: Today's Skin Check */}
      <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-300 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-rose-400" />
            Today's Skin Check
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] border border-emerald-500/30">
            {latestAnalysis.photoQuality.status === 'good' ? 'Photo Quality: High' : 'Acceptable'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 flex-shrink-0 relative shadow-inner">
            <img
              src={latestAnalysis.imageUri}
              alt="Latest Skin Check"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-slate-900/80 text-[8px] text-slate-300 font-bold">
              {latestAnalysis.angle.toUpperCase()}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-white truncate">
              {latestAnalysis.observations[0]?.observation || 'Steady skin hydration logged'}
            </h4>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              Goal: {latestAnalysis.goalObservations[0] || 'Tracking daily texture and barrier consistency.'}
            </p>
            <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                {latestAnalysis.dateLabel}
              </span>
              <span>•</span>
              <span className="text-rose-300 font-semibold">Day {activeJourney.currentDay} check-in</span>
            </div>
          </div>
        </div>

        {/* Primary CTA */}
        <button
          onClick={() => onNavigate('analyze')}
          data-testid="home_check_skin_cta"
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 active:scale-98 transition-all"
        >
          <Camera className="w-4 h-4" />
          <span>Check My Skin (Live & Upload)</span>
        </button>
      </div>

      {/* Today's Routine Coach Preview */}
      <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Morning Routine Coach
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {completedStepsCount} of {morningSteps.length} steps completed ({routineProgressPercent}%)
            </span>
          </div>
          <button
            onClick={onStartRoutine}
            className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-rose-300 hover:text-white text-xs font-bold transition-all"
          >
            Start Routine
          </button>
        </div>

        {/* Steps mini list */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {morningSteps.map((step) => (
            <div
              key={step.id}
              className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all ${
                step.completed
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                  : 'bg-slate-900/60 border-slate-700/80 text-slate-300'
              }`}
            >
              {step.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-500 flex-shrink-0" />
              )}
              <span className="truncate font-medium">{step.title.split('. ')[1] || step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => onNavigate('simulations')}
          className="p-3.5 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 text-left transition-all group shadow-sm"
        >
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
            <Sliders className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-white">Interactive Simulations</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Practice face techniques & lighting</p>
        </button>

        <button
          onClick={() => onNavigate('progress')}
          className="p-3.5 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 text-left transition-all group shadow-sm"
        >
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
            <History className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-white">Before & After Studio</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Interactive slider comparison</p>
        </button>
      </div>

      {/* Journey Progress Card */}
      <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-200">{activeJourney.title}</span>
          <span className="text-rose-400 font-bold">
            Day {activeJourney.currentDay} / {activeJourney.totalDays}
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${(activeJourney.currentDay / activeJourney.totalDays) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>🔥 {activeJourney.streakDays}d Streak consistency</span>
          <span>🏆 {activeJourney.milestonesCompleted} milestones unlocked</span>
        </div>
      </div>
    </div>
  );
};
