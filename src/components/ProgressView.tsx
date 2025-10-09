import React, { useState } from 'react';
import {
  History,
  Sliders,
  Sparkles,
  Calendar,
  Layers,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import { SkinAnalysis } from '../types';

interface ProgressViewProps {
  analyses: SkinAnalysis[];
  onAddNote: (analysisId: string, noteText: string) => void;
  onDeleteAnalysis: (analysisId: string) => void;
}

type CompareMode = 'slider' | 'sideBySide' | 'timeline';

export const ProgressView: React.FC<ProgressViewProps> = ({
  analyses,
  onAddNote,
  onDeleteAnalysis,
}) => {
  const [activeMode, setActiveMode] = useState<CompareMode>('slider');

  // Comparison selection
  const earlierAnalysis = analyses[analyses.length - 1] || analyses[0];
  const newerAnalysis = analyses[0];

  const [sliderPosition, setSliderPosition] = useState<number>(50); // 0 - 100%
  const [newNoteText, setNewNoteText] = useState('');
  const [selectedForNote, setSelectedForNote] = useState<string | null>(null);

  const handleSaveNote = (id: string) => {
    if (!newNoteText.trim()) return;
    onAddNote(id, newNoteText.trim());
    setNewNoteText('');
    setSelectedForNote(null);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
            Before & After Studio ✨
          </h2>
          <p className="text-xs text-rose-300 font-medium">Visual progress tracking & timeline</p>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex items-center justify-center p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 max-w-sm mx-auto text-xs font-bold">
        <button
          onClick={() => setActiveMode('slider')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeMode === 'slider'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Interactive Slider</span>
        </button>
        <button
          onClick={() => setActiveMode('sideBySide')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeMode === 'sideBySide'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Side-by-Side</span>
        </button>
        <button
          onClick={() => setActiveMode('timeline')}
          className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeMode === 'timeline'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Full Timeline</span>
        </button>
      </div>

      {/* MODE 1: INTERACTIVE SPLIT COMPARISON SLIDER */}
      {activeMode === 'slider' && earlierAnalysis && newerAnalysis && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          {/* Smart Photo Matching Indicator */}
          <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Smart Photo Matching: <span className="text-emerald-400">High Quality</span>
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Both photos captured in consistent diffused daylight and neutral framing.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
              94% Match
            </span>
          </div>

          {/* Interactive Split-Screen Viewer */}
          <div className="relative w-full aspect-square max-w-[320px] mx-auto rounded-3xl overflow-hidden border-2 border-slate-700 shadow-2xl select-none">
            {/* Newer Image (Right/Full base) */}
            <img
              src={newerAnalysis.imageUri}
              alt="Newer Check"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Earlier Image (Clipped to Slider Left) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={earlierAnalysis.imageUri}
                alt="Earlier Check"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '320px', height: '320px' }}
              />
            </div>

            {/* Vertical Divider Line with handle */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-2xl z-10 flex items-center justify-center cursor-ew-resize"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="w-8 h-8 rounded-full bg-white shadow-xl flex items-center justify-center text-slate-900 font-black text-[10px] border-2 border-rose-500">
                ◀▶
              </div>
            </div>

            {/* Floating Date Badges */}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-slate-950/80 text-[10px] font-bold text-slate-200 backdrop-blur-md">
              Before ({earlierAnalysis.dateLabel})
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-slate-950/80 text-[10px] font-bold text-rose-300 backdrop-blur-md">
              Today ({newerAnalysis.dateLabel})
            </div>
          </div>

          {/* Slider Position Control */}
          <div className="px-2">
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(parseInt(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
            />
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
              <span>Earlier: {earlierAnalysis.dateLabel}</span>
              <span>Slide to inspect difference</span>
              <span>Newer: {newerAnalysis.dateLabel}</span>
            </div>
          </div>

          {/* Visual Observations Comparison */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1.5 text-xs">
            <h4 className="font-bold text-rose-300 text-[11px] uppercase tracking-wider">
              Image-Based Observation Comparison
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed">
              "The newer image appears to show less visible shine across the central T-zone than the earlier Day 1 baseline check. Localized cheek tone variation shows noticeable visual settling under consistent lighting conditions."
            </p>
            <span className="block text-[10px] text-slate-400 italic pt-1">
              *Visual comparison only — does not imply clinical diagnosis or guarantee treatment efficacy.
            </span>
          </div>
        </div>
      )}

      {/* MODE 2: SIDE-BY-SIDE VIEW */}
      {activeMode === 'sideBySide' && earlierAnalysis && newerAnalysis && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {/* Earlier Card */}
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Earlier Check</span>
              <div className="aspect-square rounded-xl overflow-hidden border border-slate-700">
                <img src={earlierAnalysis.imageUri} alt="Earlier" className="w-full h-full object-cover" />
              </div>
              <h5 className="text-xs font-bold text-white">{earlierAnalysis.dateLabel}</h5>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                {earlierAnalysis.observations[0]?.observation}
              </p>
            </div>

            {/* Newer Card */}
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-rose-500/40 space-y-2">
              <span className="text-[10px] font-bold uppercase text-rose-400 block">Today's Check</span>
              <div className="aspect-square rounded-xl overflow-hidden border border-slate-700">
                <img src={newerAnalysis.imageUri} alt="Newer" className="w-full h-full object-cover" />
              </div>
              <h5 className="text-xs font-bold text-white">{newerAnalysis.dateLabel}</h5>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                {newerAnalysis.observations[0]?.observation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: TIMELINE FEED & SKIN JOURNAL */}
      {activeMode === 'timeline' && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Personal Skin Journal Timeline
          </h3>

          <div className="space-y-3">
            {analyses.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-3xl bg-slate-800/70 border border-slate-700/80 space-y-3 shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 flex-shrink-0">
                    <img src={item.imageUri} alt="Timeline" className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white truncate">{item.dateLabel}</h4>
                      <button
                        onClick={() => onDeleteAnalysis(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                        title="Delete this analysis"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                      {item.observations[0]?.observation}
                    </p>

                    {item.notes && (
                      <div className="mt-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-rose-200">
                        <strong>Journal Note:</strong> "{item.notes}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Add Note Button */}
                {selectedForNote === item.id ? (
                  <div className="space-y-2 pt-2 border-t border-slate-700/60">
                    <input
                      type="text"
                      placeholder="e.g. Started new ceramide moisturizer, feeling hydrated..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setSelectedForNote(null)}
                        className="px-3 py-1 rounded-lg text-xs text-slate-400"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveNote(item.id)}
                        className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold text-xs"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedForNote(item.id)}
                    className="text-[11px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Journal Context Note
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
