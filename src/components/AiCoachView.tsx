import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  Zap,
  Target,
  Clock,
  Compass,
  CheckCircle2,
  RefreshCw,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { Task, Habit, FocusSession } from '../types';

interface AiCoachViewProps {
  tasks: Task[];
  habits: Habit[];
  focusSessions: FocusSession[];
  onStartFocus: (taskId: string, taskTitle: string) => void;
}

type EnergyLevel = 'high' | 'moderate' | 'low';

export const AiCoachView: React.FC<AiCoachViewProps> = ({
  tasks,
  habits,
  focusSessions,
  onStartFocus,
}) => {
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>('moderate');
  const [isGenerating, setIsGenerating] = useState(false);

  const pendingTasks = tasks.filter((t) => !t.completed);
  const urgentTasks = pendingTasks.filter((t) => t.priority === 'urgent' || t.priority === 'high');
  const topTask = urgentTasks[0] || pendingTasks[0];

  const totalFocusMins = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const handleRefreshPlan = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 600);
  };

  const getEnergyPlan = () => {
    switch (energyLevel) {
      case 'high':
        return {
          title: 'Hyper-Focus Sprint Strategy',
          strategy: 'Capitalize on peak cognitive bandwidth. Attack complex problem-solving immediately.',
          breakdown: [
            'Block 9:00 - 11:30 for intense deep work on highest-priority task',
            'Take a 15-minute screen-free walk after sprint 2',
            'Knock out remaining habits during the afternoon recovery period',
          ],
          focusRecommended: '50 min Deep Work blocks with 10m active recovery',
        };
      case 'moderate':
        return {
          title: 'Steady Cadence Flow Plan',
          strategy: 'Balance steady output with deliberate micro-rests to prevent afternoon slump.',
          breakdown: [
            'Start with one 25-minute Pomodoro on urgent deliverables',
            'Tick off 1 quick habit to trigger dopamine momentum',
            'Schedule secondary tasks after a coffee/tea break',
          ],
          focusRecommended: 'Standard 25 min Pomodoros with 5 min breaks',
        };
      case 'low':
        return {
          title: 'Gentle Momentum Recovery Plan',
          strategy: 'Avoid overwhelm. Lower activation energy by tackling micro-tasks first.',
          breakdown: [
            'Pick ONE tiny subtask and do it for just 10 minutes',
            'Drink a glass of water and stretch for 3 minutes',
            'Defer non-essential low-priority items without guilt',
          ],
          focusRecommended: '15 min micro-sprints or restorative breaks',
        };
    }
  };

  const plan = getEnergyPlan();

  return (
    <div className="space-y-4 pb-20">
      {/* Header Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            AI Daily Standup & Coach
          </span>
          <button
            onClick={handleRefreshPlan}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
            title="Recalculate daily advice"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin text-indigo-400' : ''}`} />
          </button>
        </div>

        <h2 className="text-lg font-black text-white">Daily Workflow Optimizer</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          I analyzed your {pendingTasks.length} pending tasks, {habits.length} habits, and {totalFocusMins}m focus today. Here is your personalized daily blueprint.
        </p>

        {/* Energy Level Selector */}
        <div className="pt-2 border-t border-slate-800">
          <div className="text-[11px] font-semibold text-slate-400 mb-2">Current Energy Bandwidth:</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'high', label: '⚡ Peak (High)', color: 'border-emerald-500/50' },
                { id: 'moderate', label: '🔋 Steady (Med)', color: 'border-indigo-500/50' },
                { id: 'low', label: '🛋️ Low (Gentle)', color: 'border-amber-500/50' },
              ] as const
            ).map((e) => (
              <button
                key={e.id}
                onClick={() => setEnergyLevel(e.id)}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                  energyLevel === e.id
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Eat The Frog Top Priority Action Card */}
      {topTask ? (
        <div className="p-4 rounded-2xl bg-indigo-900/30 border border-indigo-500/40 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-300">
            <span className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-rose-400" />
              #1 "Eat The Frog" Recommendation
            </span>
            <span className="text-[10px] uppercase font-bold text-rose-400 px-2 py-0.5 rounded bg-rose-500/20">
              {topTask.priority}
            </span>
          </div>

          <h3 className="text-sm font-bold text-white">{topTask.title}</h3>
          {topTask.description && (
            <p className="text-xs text-slate-300 line-clamp-2">{topTask.description}</p>
          )}

          <div className="pt-2 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Est: {topTask.estimatedPomodoros * 25}m Focus Time
            </span>
            <button
              onClick={() => onStartFocus(topTask.id, topTask.title)}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-indigo-600/30 active:scale-95 transition-all"
            >
              Start Focus Now
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-900/20 border border-emerald-500/40 text-center py-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-white">All Pending Tasks Clear!</h4>
          <p className="text-xs text-slate-300 mt-1">
            Great time to engage in creative learning or maintain your habit streaks.
          </p>
        </div>
      )}

      {/* Structured Tactical Breakdown */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-200">
          <span className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-400" />
            {plan.title}
          </span>
        </div>

        <p className="text-xs text-slate-300 italic">{plan.strategy}</p>

        <div className="space-y-2 pt-1">
          {plan.breakdown.map((step, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
              <span className="w-5 h-5 rounded-full bg-slate-700 text-indigo-300 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-700/60 flex items-center gap-2 text-xs text-indigo-300 font-medium">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          <span>Recommended Timer Setting: <strong>{plan.focusRecommended}</strong></span>
        </div>
      </div>

      {/* Habit Streak Advice */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-2">
        <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-amber-400" />
          Habit Psychology Insight
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          "Habit Stacking": Anchor your new routines directly after an existing stable habit (e.g. <em>"After I brew morning coffee, I will immediately start my 25m focus sprint"</em>).
        </p>
      </div>
    </div>
  );
};
