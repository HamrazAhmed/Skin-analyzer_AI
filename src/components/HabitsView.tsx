import React, { useState } from 'react';
import {
  Flame,
  Plus,
  Check,
  Calendar,
  Sparkles,
  Award,
  Zap,
  Footprints,
  BookOpen,
  Heart,
  Droplet,
  Dumbbell,
  Coffee,
  Trash2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Habit, CategoryType } from '../types';
import { getTodayString, getPastDays } from '../utils/storage';
import { soundManager } from '../utils/audio';

interface HabitsViewProps {
  habits: Habit[];
  onToggleHabitToday: (id: string) => void;
  onAddHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak' | 'completedDates'>) => void;
  onDeleteHabit: (id: string) => void;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Zap,
  Footprints,
  BookOpen,
  Heart,
  Droplet,
  Dumbbell,
  Coffee,
  Sparkles,
};

const COLOR_OPTIONS = [
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Pink', value: '#ec4899' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Purple', value: '#a855f7' },
];

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  onToggleHabitToday,
  onAddHabit,
  onDeleteHabit,
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('health');
  const [newTargetDays, setNewTargetDays] = useState(7);
  const [newColor, setNewColor] = useState('#10b981');
  const [newIcon, setNewIcon] = useState('Zap');

  const todayStr = getTodayString();
  const past7Days = getPastDays(7);

  // Calculate day completion summary
  const completedTodayCount = habits.filter((h) => h.completedDates.includes(todayStr)).length;
  const completionPercentage = habits.length > 0 ? Math.round((completedTodayCount / habits.length) * 100) : 0;

  const handleToggle = (habitId: string, isCompletedAlready: boolean) => {
    onToggleHabitToday(habitId);
    if (!isCompletedAlready) {
      soundManager.playChime(true);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#6366f1', '#10b981', '#f59e0b', '#ec4899'],
        });
      } catch (e) {
        console.warn('Confetti error:', e);
      }
    } else {
      soundManager.playChime(false);
    }
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddHabit({
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      targetDaysPerWeek: newTargetDays,
      color: newColor,
      iconName: newIcon,
    });

    soundManager.playChime(true);
    setNewTitle('');
    setNewDesc('');
    setIsAddModalOpen(false);
  };

  const getDayShortName = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString([], { weekday: 'narrow' });
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Today's Streak & Momentum Banner */}
      <div className="relative overflow-hidden p-5 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 border border-indigo-500/30 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              Daily Routine Pulse
            </span>
            <h2 className="text-xl font-black text-white mt-2 tracking-tight">
              {completionPercentage === 100 ? 'All Habits Crushed! 🎉' : `${completionPercentage}% Completed Today`}
            </h2>
            <p className="text-xs text-slate-300 mt-1 font-medium">
              {completedTodayCount} of {habits.length} habits logged for today ({todayStr})
            </p>
          </div>

          {/* Circular progress badge */}
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-emerald-400 transition-all duration-700 stroke-current"
                strokeDasharray={`${completionPercentage}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-xs font-black text-white">{completionPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Motivational subtext */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400/20" />
            <span>Consistency builds compounding momentum.</span>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            data-testid="add_habit_button"
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-indigo-600/30 active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Habit
          </button>
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-3">
        {habits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayStr);
          const IconComponent = ICON_MAP[habit.iconName] || Zap;

          return (
            <div
              key={habit.id}
              data-testid={`habit_card_${habit.id}`}
              className={`p-4 rounded-2xl border transition-all duration-200 ${
                isDoneToday
                  ? 'bg-slate-800/80 border-emerald-500/40 shadow-lg'
                  : 'bg-slate-800/60 border-slate-700/80 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                {/* Left: Icon & Title */}
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md"
                    style={{ backgroundColor: `${habit.color}25`, color: habit.color }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-100">{habit.title}</h4>
                      {/* Streak pill */}
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {habit.streak}d streak
                      </span>
                    </div>
                    {habit.description && (
                      <p className="text-xs text-slate-400 mt-0.5">{habit.description}</p>
                    )}
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Target: {habit.targetDaysPerWeek} days/week • Best: {habit.bestStreak}d
                    </span>
                  </div>
                </div>

                {/* Right: Today check button & actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(habit.id, isDoneToday)}
                    data-testid={`toggle_habit_${habit.id}`}
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200 active:scale-90 shadow-md ${
                      isDoneToday
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-emerald-500/30'
                        : 'bg-slate-700/80 hover:bg-slate-700 text-slate-300 border border-slate-600'
                    }`}
                    title={isDoneToday ? 'Completed today! Tap to undo' : 'Tap to mark done for today'}
                  >
                    <Check className={`w-5 h-5 ${isDoneToday ? 'stroke-[3]' : 'stroke-2'}`} />
                  </button>

                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 7-Day History Heat Dots */}
              <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  7-Day Consistency:
                </span>
                <div className="flex items-center gap-2">
                  {past7Days.map((dateStr) => {
                    const isCompleted = habit.completedDates.includes(dateStr);
                    const isToday = dateStr === todayStr;

                    return (
                      <div key={dateStr} className="flex flex-col items-center gap-1">
                        <span className={`text-[9px] font-bold ${isToday ? 'text-indigo-400' : 'text-slate-500'}`}>
                          {getDayShortName(dateStr)}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                            isCompleted
                              ? 'shadow-sm'
                              : isToday
                              ? 'border-2 border-dashed border-slate-600 bg-slate-800/40'
                              : 'bg-slate-800/80 border border-slate-700/60'
                          }`}
                          style={{
                            backgroundColor: isCompleted ? habit.color : undefined,
                            color: isCompleted ? '#ffffff' : '#64748b',
                          }}
                        >
                          {isCompleted ? (
                            <Check className="w-3 h-3 stroke-[3]" />
                          ) : (
                            <span className="w-1 h-1 rounded-full bg-slate-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Habit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                Build a New Habit
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateHabit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Habit Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 20 mins every morning"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Why this habit matters</label>
                <input
                  type="text"
                  placeholder="e.g. Expand knowledge & mental stamina"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Days / Week</label>
                  <select
                    value={newTargetDays}
                    onChange={(e) => setNewTargetDays(parseInt(e.target.value) || 7)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={7}>7 Days (Every Day)</option>
                    <option value={5}>5 Days (Weekdays)</option>
                    <option value={4}>4 Days / Week</option>
                    <option value={3}>3 Days / Week</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CategoryType)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="health">Health & Body</option>
                    <option value="work">Work & Focus</option>
                    <option value="study">Study & Mind</option>
                    <option value="personal">Personal Routine</option>
                    <option value="creative">Creative Flow</option>
                  </select>
                </div>
              </div>

              {/* Color picker */}
              <div>
                <label className="block text-slate-300 font-semibold mb-2">Accent Color</label>
                <div className="flex items-center gap-3">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setNewColor(c.value)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        newColor === c.value ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-80'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>
              </div>

              {/* Icon selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-2">Icon</label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {Object.keys(ICON_MAP).map((iconKey) => {
                    const Comp = ICON_MAP[iconKey];
                    return (
                      <button
                        key={iconKey}
                        type="button"
                        onClick={() => setNewIcon(iconKey)}
                        className={`p-2.5 rounded-xl border transition-all ${
                          newIcon === iconKey
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        <Comp className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 active:scale-95 transition-all"
                >
                  Create Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
