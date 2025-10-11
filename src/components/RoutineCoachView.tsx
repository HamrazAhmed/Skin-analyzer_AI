import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Layers,
  AlertTriangle,
  Flame,
  Clock,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { RoutineStep } from '../types';
import { soundManager } from '../utils/audio';

interface RoutineCoachViewProps {
  morningSteps: RoutineStep[];
  eveningSteps: RoutineStep[];
  onUpdateMorning: (steps: RoutineStep[]) => void;
  onUpdateEvening: (steps: RoutineStep[]) => void;
  streakDays: number;
}

export const RoutineCoachView: React.FC<RoutineCoachViewProps> = ({
  morningSteps,
  eveningSteps,
  onUpdateMorning,
  onUpdateEvening,
  streakDays,
}) => {
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'evening'>('morning');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const currentSteps = timeOfDay === 'morning' ? morningSteps : eveningSteps;
  const currentStep = currentSteps[activeStepIndex] || currentSteps[0];

  useEffect(() => {
    if (currentStep) {
      setTimerSeconds(currentStep.durationSeconds || 45);
      setIsTimerRunning(false);
    }
  }, [activeStepIndex, timeOfDay]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            soundManager.playChime(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const handleToggleStep = (index: number) => {
    const updated = [...currentSteps];
    updated[index] = {
      ...updated[index],
      completed: !updated[index].completed,
    };
    if (timeOfDay === 'morning') {
      onUpdateMorning(updated);
    } else {
      onUpdateEvening(updated);
    }
    soundManager.playChime(!currentSteps[index].completed);
  };

  const handleNextStep = () => {
    // mark current step completed
    const updated = [...currentSteps];
    updated[activeStepIndex] = { ...updated[activeStepIndex], completed: true };
    if (timeOfDay === 'morning') {
      onUpdateMorning(updated);
    } else {
      onUpdateEvening(updated);
    }
    soundManager.playChime(true);

    if (activeStepIndex < currentSteps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const completedCount = currentSteps.filter((s) => s.completed).length;

  return (
    <div className="space-y-4 pb-20">
      {/* Header & Routine Mode Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
            Routine Coach ✨
          </h2>
          <p className="text-xs text-rose-300 font-medium">Step-by-step guided application & timing</p>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold">
          <Flame className="w-3.5 h-3.5 fill-current" />
          <span>{streakDays}d Streak</span>
        </div>
      </div>

      {/* Morning vs Evening Switcher */}
      <div className="flex items-center justify-center p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 max-w-xs mx-auto text-xs font-bold">
        <button
          onClick={() => {
            setTimeOfDay('morning');
            setActiveStepIndex(0);
          }}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            timeOfDay === 'morning'
              ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>Morning Routine</span>
        </button>
        <button
          onClick={() => {
            setTimeOfDay('evening');
            setActiveStepIndex(0);
          }}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            timeOfDay === 'evening'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Evening Reset</span>
        </button>
      </div>

      {/* Active Step Interactive Coach Card */}
      {currentStep && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold uppercase tracking-wider text-[10px]">
              Step {activeStepIndex + 1} of {currentSteps.length}
            </span>
            <span className="text-slate-400 font-medium">
              {completedCount}/{currentSteps.length} Finished
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white">{currentStep.title}</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{currentStep.instruction}</p>
          </div>

          {/* Educational Tip Box */}
          <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-700/60 text-xs text-rose-200/90 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-rose-300 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Technique Coach Tip</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">{currentStep.tip}</p>
          </div>

          {/* Interactive Countdown Timer */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-700/60">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`p-3 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 ${
                  isTimerRunning
                    ? 'bg-amber-600 text-white'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isTimerRunning ? 'Pause' : 'Start Timer'}</span>
              </button>
              <button
                onClick={() => setTimerSeconds(currentStep.durationSeconds || 45)}
                className="p-2.5 rounded-2xl bg-slate-700/80 text-slate-300 hover:text-white"
                title="Reset step timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-white font-mono">{timerSeconds}s</span>
              <span className="block text-[10px] text-slate-400 font-medium">Recommended duration</span>
            </div>
          </div>

          {/* Next / Complete button */}
          <button
            onClick={handleNextStep}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20 active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Step Complete & Continue</span>
          </button>
        </div>
      )}

      {/* Routine Steps Checklist */}
      <div className="p-4 rounded-3xl bg-slate-800/60 border border-slate-700/70 space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Full Routine Sequence
        </h4>

        <div className="space-y-2">
          {currentSteps.map((step, idx) => (
            <div
              key={step.id}
              onClick={() => setActiveStepIndex(idx)}
              className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                activeStepIndex === idx
                  ? 'bg-slate-700/80 border-rose-500/50 shadow-md'
                  : 'bg-slate-850/50 border-slate-700/60 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleStep(idx);
                  }}
                  className="text-slate-400 hover:text-emerald-400"
                >
                  {step.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-500" />
                  )}
                </button>
                <div>
                  <h5 className={`text-xs font-bold ${step.completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                    {step.title}
                  </h5>
                  <span className="text-[10px] text-slate-400">{step.durationSeconds}s technique</span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-500" />
            </div>
          ))}
        </div>
      </div>

      {/* Product Layering & Conflict Rules */}
      <div className="p-4 rounded-3xl bg-slate-800/60 border border-slate-700/70 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-200">
          <span className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-rose-400" />
            Layering Order & Conflict Guide
          </span>
          <span className="text-[10px] text-rose-300 font-semibold">Thin → Thick</span>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] leading-relaxed">
            <strong className="text-white block mb-0.5">Rule of Thumb:</strong>
            Water-based toners and lightweight serums penetrate first; lock in with emollient creams, finished with SPF in the morning.
          </div>

          <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-[11px] text-amber-200/90 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Active Layering Caution:</strong> Avoid combining strong exfoliants (AHA/BHA) with Retinoids in the exact same evening routine to prevent barrier sensitization.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
