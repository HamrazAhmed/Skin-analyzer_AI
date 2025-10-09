import React, { useState } from 'react';
import {
  BarChart2,
  Award,
  Zap,
  TrendingUp,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Flame,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Task, Habit, FocusSession } from '../types';
import { getPastDays, getTodayString } from '../utils/storage';

interface StatsViewProps {
  tasks: Task[];
  habits: Habit[];
  focusSessions: FocusSession[];
  onResetData: () => void;
  onImportData: (data: { tasks: Task[]; habits: Habit[]; focusSessions: FocusSession[] }) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  tasks,
  habits,
  focusSessions,
  onResetData,
  onImportData,
}) => {
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const past7Days = getPastDays(7);
  const todayStr = getTodayString();

  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  // Flow score calculation (0 - 100)
  const habitConsistencyAvg =
    habits.length > 0
      ? Math.round(
          (habits.reduce((acc, h) => acc + (h.completedDates.length > 0 ? 1 : 0), 0) / habits.length) * 100
        )
      : 50;

  const flowScore = Math.min(100, Math.round(taskCompletionRate * 0.4 + habitConsistencyAvg * 0.4 + Math.min(20, totalFocusMinutes / 5)));

  // Daily focus minutes chart data
  const dailyFocusData = past7Days.map((dateStr) => {
    const mins = focusSessions
      .filter((s) => s.timestamp.startsWith(dateStr))
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const dayLabel = new Date(dateStr + 'T00:00:00').toLocaleDateString([], { weekday: 'short' });
    return { dateStr, dayLabel, mins };
  });

  const maxDailyMins = Math.max(30, ...dailyFocusData.map((d) => d.mins));

  // Export JSON
  const handleExport = () => {
    const fullBackup = {
      app: 'TaskPulse',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      tasks,
      habits,
      focusSessions,
    };
    const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskpulse_backup_${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.tasks && json.habits) {
          onImportData({
            tasks: json.tasks,
            habits: json.habits,
            focusSessions: json.focusSessions || [],
          });
          setImportStatus('Backup loaded successfully!');
          setTimeout(() => setImportStatus(null), 3000);
        } else {
          setImportStatus('Invalid backup file structure.');
        }
      } catch (err) {
        setImportStatus('Failed reading JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const achievements = [
    {
      id: 'ach-1',
      title: 'First Step Master',
      desc: 'Completed at least one task',
      unlocked: completedTasks > 0,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      id: 'ach-2',
      title: 'Streak Titan',
      desc: 'Achieved a 3+ day habit streak',
      unlocked: habits.some((h) => h.streak >= 3),
      icon: Flame,
      color: 'text-amber-400',
    },
    {
      id: 'ach-3',
      title: 'Hyperfocus Zone',
      desc: 'Completed 50+ minutes of deep focus',
      unlocked: totalFocusMinutes >= 50,
      icon: Clock,
      color: 'text-indigo-400',
    },
    {
      id: 'ach-4',
      title: 'Perfectionist Flow',
      desc: 'Attained an 80+ Flow Score',
      unlocked: flowScore >= 80,
      icon: Sparkles,
      color: 'text-purple-400',
    },
  ];

  return (
    <div className="space-y-4 pb-20">
      {/* Productivity Flow Score Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 shadow-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
            <Zap className="w-3 h-3 text-indigo-400" />
            Productivity Velocity
          </span>
          <h2 className="text-2xl font-black text-white mt-1">
            Flow Score: {flowScore} <span className="text-sm font-semibold text-indigo-400">/ 100</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xs">
            Based on completed tasks ({taskCompletionRate}%), active streaks, and deep focus time.
          </p>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="w-8 h-8 text-indigo-400" />
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-center">
          <div className="text-slate-400 text-[10px] font-bold uppercase">Tasks Done</div>
          <div className="text-lg font-black text-white mt-1">
            {completedTasks}/{totalTasks}
          </div>
          <div className="text-[10px] text-emerald-400 font-semibold">{taskCompletionRate}% rate</div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-center">
          <div className="text-slate-400 text-[10px] font-bold uppercase">Top Streak</div>
          <div className="text-lg font-black text-amber-400 mt-1 flex items-center justify-center gap-1">
            <Flame className="w-4 h-4 fill-amber-400" />
            {Math.max(0, ...habits.map((h) => h.streak))}d
          </div>
          <div className="text-[10px] text-slate-400 font-semibold">{habits.length} routines</div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-center">
          <div className="text-slate-400 text-[10px] font-bold uppercase">Deep Focus</div>
          <div className="text-lg font-black text-indigo-300 mt-1">
            {totalFocusMinutes} <span className="text-xs font-normal">min</span>
          </div>
          <div className="text-[10px] text-indigo-400 font-semibold">
            {focusSessions.length} sessions
          </div>
        </div>
      </div>

      {/* Weekly Focus Time Velocity Chart */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-200">
          <span className="flex items-center gap-1.5">
            <BarChart2 className="w-4 h-4 text-indigo-400" />
            7-Day Focus Time (Minutes)
          </span>
          <span className="text-[10px] text-slate-400 font-normal">Past week activity</span>
        </div>

        {/* Bar chart */}
        <div className="flex items-end justify-between gap-2 h-32 pt-4 px-2 border-b border-slate-700/60">
          {dailyFocusData.map((d) => {
            const heightPercent = Math.max(8, (d.mins / maxDailyMins) * 100);
            const isToday = d.dateStr === todayStr;

            return (
              <div key={d.dateStr} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[9px] font-semibold text-slate-400">{d.mins > 0 ? `${d.mins}m` : ''}</span>
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    isToday
                      ? 'bg-gradient-to-t from-indigo-600 to-emerald-400 shadow-md shadow-indigo-500/20'
                      : d.mins > 0
                      ? 'bg-indigo-600/70'
                      : 'bg-slate-800'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span className={`text-[10px] font-bold ${isToday ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {d.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements & Milestones */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-200">
          <span className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-400" />
            Productivity Badges
          </span>
          <span className="text-[10px] text-slate-400 font-normal">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {achievements.map((ach) => {
            const Icon = ach.icon;
            return (
              <div
                key={ach.id}
                className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all ${
                  ach.unlocked
                    ? 'bg-slate-800/90 border-slate-600/80 text-white shadow-sm'
                    : 'bg-slate-900/40 border-slate-800/80 text-slate-500 opacity-60'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    ach.unlocked ? 'bg-slate-700/80 ' + ach.color : 'bg-slate-800 text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h5 className="font-bold text-[11px] leading-tight">{ach.title}</h5>
                  <p className="text-[9px] text-slate-400 leading-tight mt-0.5">{ach.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Management & Export / Import */}
      <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-3">
        <h4 className="text-xs font-bold text-slate-300">Data Management & Persistence</h4>

        {importStatus && (
          <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-medium border border-indigo-500/40">
            {importStatus}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={handleExport}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 flex items-center gap-1.5 font-semibold transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup (JSON)
          </button>

          <label className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 flex items-center gap-1.5 font-semibold cursor-pointer transition-all active:scale-95">
            <Upload className="w-3.5 h-3.5" />
            Import Backup
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={onResetData}
            className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 text-[11px] font-semibold ml-auto transition-all"
            title="Reset to default sample data"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Data
          </button>
        </div>
      </div>
    </div>
  );
};
