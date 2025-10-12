import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Headphones,
  Volume2,
  VolumeX,
  Volume1,
  Sparkles,
  CheckCircle,
  Coffee,
  Zap,
  Target,
  ListTodo,
} from 'lucide-react';
import { Task, FocusSession } from '../types';
import { soundManager } from '../utils/audio';

interface FocusViewProps {
  tasks: Task[];
  selectedTaskId?: string;
  onSelectTask: (taskId?: string) => void;
  onSessionComplete: (session: Omit<FocusSession, 'id'>) => void;
  todayFocusMinutes: number;
}

type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak' | 'deepWork';

const MODE_DURATIONS: Record<TimerMode, number> = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
  deepWork: 50 * 60,
};

export const FocusView: React.FC<FocusViewProps> = ({
  tasks,
  selectedTaskId,
  onSelectTask,
  onSessionComplete,
  todayFocusMinutes,
}) => {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(MODE_DURATIONS.pomodoro);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Ambience audio state
  const [ambienceType, setAmbienceType] = useState<'none' | 'rain' | 'whitenoise' | 'binaural'>('none');
  const [ambienceVolume, setAmbienceVolume] = useState<number>(0.25);

  const totalDuration = MODE_DURATIONS[mode];
  const progressPercent = Math.min(100, Math.max(0, ((totalDuration - timeLeft) / totalDuration) * 100));

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, selectedTaskId]);

  const handleComplete = () => {
    setIsRunning(false);
    soundManager.playChime(true);

    const minutesCompleted = Math.round(MODE_DURATIONS[mode] / 60);
    const activeTask = tasks.find((t) => t.id === selectedTaskId);

    onSessionComplete({
      taskId: selectedTaskId,
      taskTitle: activeTask?.title,
      durationMinutes: minutesCompleted,
      type: mode === 'deepWork' ? 'custom' : mode,
      timestamp: new Date().toISOString(),
    });

    // Auto reset to default
    setTimeLeft(MODE_DURATIONS[mode]);
  };

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(MODE_DURATIONS[newMode]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(MODE_DURATIONS[mode]);
  };

  const toggleAmbience = (type: 'rain' | 'whitenoise' | 'binaural') => {
    if (ambienceType === type) {
      soundManager.stopAmbience();
      setAmbienceType('none');
    } else {
      soundManager.startAmbience(type, ambienceVolume);
      setAmbienceType(type);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setAmbienceVolume(newVol);
    soundManager.setVolume(newVol);
  };

  // Format MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const currentLinkedTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-4 pb-20">
      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-center gap-1.5 p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 max-w-md mx-auto text-xs font-semibold">
        {(
          [
            { id: 'pomodoro', label: 'Focus 25m', icon: Zap },
            { id: 'deepWork', label: 'Deep 50m', icon: Target },
            { id: 'shortBreak', label: 'Short 5m', icon: Coffee },
            { id: 'longBreak', label: 'Long 15m', icon: Sparkles },
          ] as const
        ).map((m) => {
          const Icon = m.icon;
          const isSelected = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => handleModeChange(m.id)}
              className={`flex-1 py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Focus Ring Display */}
      <div className="relative p-8 rounded-3xl bg-slate-800/50 border border-slate-700/80 shadow-2xl flex flex-col items-center justify-center max-w-md mx-auto overflow-hidden">
        {/* Ambient glow behind ring */}
        <div
          className={`absolute w-64 h-64 rounded-full blur-3xl transition-opacity duration-1000 -z-0 ${
            isRunning ? 'bg-indigo-600/20 opacity-100' : 'bg-slate-700/10 opacity-40'
          }`}
        />

        {/* Circular Progress Ring */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Background track */}
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-slate-800"
              strokeWidth="6"
              fill="none"
            />
            {/* Animated progress track */}
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke={mode.includes('Break') ? '#10b981' : '#6366f1'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="276.46"
              strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
              fill="none"
              className="transition-all duration-500"
            />
          </svg>

          {/* Center Timer Text & Info */}
          <div className="absolute flex flex-col items-center text-center">
            <span className="text-4xl sm:text-5xl font-black tracking-tight text-white font-mono drop-shadow-md">
              {formattedTime}
            </span>
            <span className="text-xs uppercase font-bold tracking-widest text-indigo-400 mt-2">
              {mode === 'pomodoro'
                ? 'Deep Sprint'
                : mode === 'deepWork'
                ? 'Hyperflow Block'
                : 'Rest & Recharge'}
            </span>
            <span className="text-[11px] text-slate-400 mt-1">
              {isRunning ? 'Session Active' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center gap-4 mt-6 z-10">
          <button
            onClick={handleReset}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all active:scale-95 border border-slate-700"
            title="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsRunning(!isRunning)}
            data-testid="timer_toggle_button"
            className={`px-8 py-4 rounded-2xl font-black text-sm tracking-wide shadow-xl flex items-center gap-2 transition-all active:scale-95 ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>Start Focus</span>
              </>
            )}
          </button>

          <button
            onClick={handleComplete}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all active:scale-95 border border-slate-700"
            title="Finish early / Skip"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Today's total logged minutes */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 w-full flex items-center justify-around text-xs text-slate-400">
          <div>
            <span>Today's Focus: </span>
            <strong className="text-white font-bold">{todayFocusMinutes} min</strong>
          </div>
          <div>
            <span>Cycles: </span>
            <strong className="text-indigo-400 font-bold">{Math.floor(todayFocusMinutes / 25)} 🍅</strong>
          </div>
        </div>
      </div>

      {/* Linked Task Selector */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 max-w-md mx-auto space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5">
            <ListTodo className="w-4 h-4 text-indigo-400" />
            Link Session to Task
          </span>
          {selectedTaskId && (
            <button
              onClick={() => onSelectTask(undefined)}
              className="text-[11px] text-slate-400 hover:text-slate-200"
            >
              Clear link
            </button>
          )}
        </div>

        <select
          value={selectedTaskId || ''}
          onChange={(e) => onSelectTask(e.target.value || undefined)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">No task linked (Freestyle focus)</option>
          {tasks
            .filter((t) => !t.completed)
            .map((task) => (
              <option key={task.id} value={task.id}>
                [{task.priority.toUpperCase()}] {task.title}
              </option>
            ))}
        </select>

        {currentLinkedTask && (
          <p className="text-[11px] text-indigo-300 font-medium bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
            Targeting: <span className="font-bold text-white">{currentLinkedTask.title}</span>
          </p>
        )}
      </div>

      {/* Soundscape Ambience Generator */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 max-w-md mx-auto space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5">
            <Headphones className="w-4 h-4 text-emerald-400" />
            Focus Soundscape (Web Audio Synth)
          </span>
          <span className="text-[10px] text-slate-400 font-normal">Self-contained audio</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'binaural', label: 'Alpha 40Hz', desc: 'Binaural Focus' },
              { id: 'rain', label: 'Gentle Rain', desc: 'Soft Raindrops' },
              { id: 'whitenoise', label: 'Pink Noise', desc: 'Deep Calm' },
            ] as const
          ).map((sound) => {
            const isActive = ambienceType === sound.id;
            return (
              <button
                key={sound.id}
                onClick={() => toggleAmbience(sound.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
                }`}
              >
                <div className="font-bold text-xs flex items-center justify-between">
                  <span>{sound.label}</span>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{sound.desc}</div>
              </button>
            );
          })}
        </div>

        {ambienceType !== 'none' && (
          <div className="flex items-center gap-3 pt-2 border-t border-slate-700/60">
            <Volume1 className="w-4 h-4 text-slate-400" />
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              value={ambienceVolume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 accent-emerald-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
            />
            <button
              onClick={() => {
                soundManager.stopAmbience();
                setAmbienceType('none');
              }}
              className="text-[11px] font-semibold text-rose-400 hover:text-rose-300"
            >
              Turn Off
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
