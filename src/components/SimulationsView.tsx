import React, { useState } from 'react';
import {
  Sparkles,
  Sun,
  Sliders,
  CheckCircle2,
  Award,
  Zap,
  RotateCcw,
  Eye,
  ShieldCheck,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';

type SimTab = 'application' | 'lighting' | 'sunscreen' | 'consistency';

type FacialZone = 'forehead' | 'leftCheek' | 'rightCheek' | 'nose' | 'chin';

export const SimulationsView: React.FC<{ onEarnXp: (amount: number) => void }> = ({ onEarnXp }) => {
  const [activeTab, setActiveTab] = useState<SimTab>('application');

  // Application model states
  const [appMode, setAppMode] = useState<'cleanse' | 'moisturize'>('cleanse');
  const [coveredZones, setCoveredZones] = useState<Record<FacialZone, boolean>>({
    forehead: false,
    leftCheek: false,
    rightCheek: false,
    nose: false,
    chin: false,
  });

  // Sunscreen simulation states (including ears and neck)
  const [spfZones, setSpfZones] = useState<Record<string, boolean>>({
    forehead: false,
    leftCheek: false,
    rightCheek: false,
    nose: false,
    chin: false,
    ears: false,
    neck: false,
  });

  // Lighting simulator state
  const [lightingPreset, setLightingPreset] = useState<'diffused' | 'harsh' | 'flash' | 'backlight'>('diffused');
  const [cameraDistance, setCameraDistance] = useState<number>(50); // 0 = too close, 50 = optimal, 100 = too far

  // Consistency Challenge state
  const [challengeLighting, setChallengeLighting] = useState<number>(30);
  const [challengeDistance, setChallengeDistance] = useState<number>(80);
  const [challengeWon, setChallengeWon] = useState(false);

  const allZonesCovered = Object.values(coveredZones).every(Boolean);
  const allSpfCovered = Object.values(spfZones).every(Boolean);

  const handleZoneTap = (zone: FacialZone) => {
    setCoveredZones((prev) => {
      const updated = { ...prev, [zone]: true };
      if (Object.values(updated).every(Boolean) && !allZonesCovered) {
        soundManager.playChime(true);
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
        onEarnXp(50);
      } else {
        soundManager.playChime(true);
      }
      return updated;
    });
  };

  const handleSpfTap = (zone: string) => {
    setSpfZones((prev) => {
      const updated = { ...prev, [zone]: true };
      if (Object.values(updated).every(Boolean) && !allSpfCovered) {
        soundManager.playChime(true);
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
        onEarnXp(75);
      } else {
        soundManager.playChime(true);
      }
      return updated;
    });
  };

  const resetZones = () => {
    setCoveredZones({
      forehead: false,
      leftCheek: false,
      rightCheek: false,
      nose: false,
      chin: false,
    });
  };

  const resetSpf = () => {
    setSpfZones({
      forehead: false,
      leftCheek: false,
      rightCheek: false,
      nose: false,
      chin: false,
      ears: false,
      neck: false,
    });
  };

  const checkConsistencyChallenge = () => {
    // Target is lighting ~ 50 (+-15), distance ~ 50 (+-15)
    if (Math.abs(challengeLighting - 50) <= 15 && Math.abs(challengeDistance - 50) <= 15) {
      setChallengeWon(true);
      soundManager.playChime(true);
      confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
      onEarnXp(100);
    } else {
      soundManager.playChime(false);
      alert('Not quite matched! Try adjusting lighting and distance closer to the centered green zone.');
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-rose-950/40 border border-purple-500/30 shadow-xl space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <Sliders className="w-3 h-3 text-purple-400" />
            Interactive Skincare Studio
          </span>
          <span className="text-[10px] text-amber-300 font-bold flex items-center gap-1">
            <Zap className="w-3 h-3" /> Earn Practice XP
          </span>
        </div>
        <h2 className="text-base font-bold text-white">Technique & Lighting Simulator</h2>
        <p className="text-xs text-slate-300">
          Practice hands-on application techniques and explore how camera conditions dramatically affect visual skin assessments.
        </p>
      </div>

      {/* Simulator Modes Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs font-bold">
        {[
          { id: 'application' as SimTab, label: 'Touch Face Model' },
          { id: 'sunscreen' as SimTab, label: 'SPF Coverage Shield' },
          { id: 'lighting' as SimTab, label: 'Lighting & Angle Studio' },
          { id: 'consistency' as SimTab, label: 'Photo Consistency Game' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-2xl whitespace-nowrap transition-all border ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20'
                : 'bg-slate-800/80 text-slate-400 border-slate-700/80 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INTERACTIVE TOUCH FACE MODEL */}
      {activeTab === 'application' && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAppMode('cleanse');
                  resetZones();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  appMode === 'cleanse' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                1. Gentle Cleansing
              </button>
              <button
                onClick={() => {
                  setAppMode('moisturize');
                  resetZones();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  appMode === 'moisturize' ? 'bg-rose-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                2. Moisturizer Application
              </button>
            </div>
            <button onClick={resetZones} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300">
            {appMode === 'cleanse'
              ? 'Tap each facial zone to practice gentle circular lathering without abrasive friction.'
              : 'Tap each zone to practice dotting and gentle upward smoothing motions.'}
          </p>

          {/* Virtual Face Diagram with Clickable Zones */}
          <div className="relative w-64 h-72 mx-auto bg-slate-900/90 rounded-3xl border border-slate-700/80 flex items-center justify-center overflow-hidden shadow-inner select-none">
            {/* SVG Base Face Contour */}
            <svg viewBox="0 0 200 240" className="w-full h-full p-4">
              {/* Head contour */}
              <ellipse cx="100" cy="120" rx="68" ry="92" fill="#2d2226" stroke="#4a373d" strokeWidth="2" />

              {/* Eyes */}
              <ellipse cx="75" cy="105" rx="10" ry="5" fill="#1e181a" />
              <ellipse cx="125" cy="105" rx="10" ry="5" fill="#1e181a" />

              {/* Nose ridge */}
              <path d="M98 112 Q100 135 96 140 Q104 140 102 112" fill="#3b2b30" />

              {/* Lips */}
              <path d="M85 165 Q100 174 115 165" stroke="#78474f" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>

            {/* Clickable Zone: Forehead */}
            <button
              onClick={() => handleZoneTap('forehead')}
              className={`absolute top-10 w-28 h-10 rounded-2xl border text-[11px] font-bold transition-all flex items-center justify-center ${
                coveredZones.forehead
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:scale-105 active:scale-95'
              }`}
            >
              {coveredZones.forehead ? '✓ Forehead' : 'Tap Forehead'}
            </button>

            {/* Clickable Zone: Left Cheek */}
            <button
              onClick={() => handleZoneTap('leftCheek')}
              className={`absolute top-28 left-6 w-16 h-16 rounded-full border text-[10px] font-bold transition-all flex items-center justify-center text-center ${
                coveredZones.leftCheek
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:scale-105 active:scale-95'
              }`}
            >
              {coveredZones.leftCheek ? '✓ Covered' : 'Left Cheek'}
            </button>

            {/* Clickable Zone: Nose / T-zone */}
            <button
              onClick={() => handleZoneTap('nose')}
              className={`absolute top-28 w-12 h-14 rounded-2xl border text-[9px] font-bold transition-all flex items-center justify-center text-center ${
                coveredZones.nose
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:scale-105 active:scale-95'
              }`}
            >
              {coveredZones.nose ? '✓ Nose' : 'T-Zone'}
            </button>

            {/* Clickable Zone: Right Cheek */}
            <button
              onClick={() => handleZoneTap('rightCheek')}
              className={`absolute top-28 right-6 w-16 h-16 rounded-full border text-[10px] font-bold transition-all flex items-center justify-center text-center ${
                coveredZones.rightCheek
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:scale-105 active:scale-95'
              }`}
            >
              {coveredZones.rightCheek ? '✓ Covered' : 'Right Cheek'}
            </button>

            {/* Clickable Zone: Chin */}
            <button
              onClick={() => handleZoneTap('chin')}
              className={`absolute bottom-6 w-20 h-9 rounded-2xl border text-[10px] font-bold transition-all flex items-center justify-center ${
                coveredZones.chin
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:scale-105 active:scale-95'
              }`}
            >
              {coveredZones.chin ? '✓ Chin' : 'Tap Chin'}
            </button>
          </div>

          {/* Completion Status */}
          {allZonesCovered ? (
            <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-center space-y-1">
              <span className="text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Flawless Application Coverage! 🎉
              </span>
              <p className="text-[11px] text-slate-300">
                You covered all 5 facial quadrants with gentle, uniform application. +50 XP awarded!
              </p>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400 font-medium">
              Tap each area above to complete full facial practice.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SPF COVERAGE SHIELD SIMULATION */}
      {activeTab === 'sunscreen' && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Sunscreen Coverage Challenge
            </h3>
            <button onClick={resetSpf} className="p-1 text-slate-400 hover:text-white">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300">
            People frequently miss vulnerable areas when applying sunscreen (ears, hairline, and neck). Tap all 7 zones to form a complete broad-spectrum UV shield!
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {Object.keys(spfZones).map((zone) => {
              const isDone = spfZones[zone];
              return (
                <button
                  key={zone}
                  onClick={() => handleSpfTap(zone)}
                  className={`p-3 rounded-2xl border text-left font-bold capitalize transition-all flex items-center justify-between ${
                    isDone
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-md'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                  }`}
                >
                  <span>{zone === 'leftCheek' ? 'Left Cheek' : zone === 'rightCheek' ? 'Right Cheek' : zone}</span>
                  {isDone ? <CheckCircle2 className="w-4 h-4 text-amber-400" /> : <div className="w-4 h-4 rounded-full border border-slate-600" />}
                </button>
              );
            })}
          </div>

          {allSpfCovered ? (
            <div className="p-3.5 rounded-2xl bg-amber-950/20 border border-amber-500/40 text-center space-y-1">
              <span className="text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                100% UV Protection Shield Active! ☀️
              </span>
              <p className="text-[11px] text-slate-300">
                Ears, neck, and perimeter covered! No UV blindspots left unprotected. +75 XP awarded!
              </p>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400">
              {Object.values(spfZones).filter(Boolean).length} / 7 zones protected.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LIGHTING & ANGLE STUDIO (SECTIONS 18, 19, 20) */}
      {activeTab === 'lighting' && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-rose-400" />
              Photography Lighting Simulator
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Observe how lighting setups artificially manipulate the appearance of texture, shine, and redness.
            </p>
          </div>

          {/* Lighting Mode Selector */}
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {(
              [
                { id: 'diffused', label: 'Diffused Daylight ✨', desc: 'Recommended neutral baseline' },
                { id: 'harsh', label: 'Harsh Overhead Light', desc: 'Exaggerates micro-shadows' },
                { id: 'flash', label: 'Direct Camera Flash', desc: 'Over-exposes & causes glare' },
                { id: 'backlight', label: 'Heavy Backlight', desc: 'Creates silhouette distortion' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                onClick={() => setLightingPreset(preset.id)}
                className={`p-2.5 rounded-2xl border text-left transition-all ${
                  lightingPreset === preset.id
                    ? 'bg-rose-500/20 border-rose-500/60 text-white shadow-md'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="font-bold text-xs">{preset.label}</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">{preset.desc}</div>
              </button>
            ))}
          </div>

          {/* Simulated Portrait with dynamic CSS filters matching lighting preset */}
          <div className="relative rounded-3xl overflow-hidden aspect-square border border-slate-700 max-w-[240px] mx-auto shadow-2xl">
            <img
              src={SAMPLE_PORTRAITS.today}
              alt="Lighting simulation"
              className="w-full h-full object-cover transition-all duration-500"
              style={{
                filter:
                  lightingPreset === 'diffused'
                    ? 'contrast(100%) brightness(100%)'
                    : lightingPreset === 'harsh'
                    ? 'contrast(160%) brightness(85%) saturate(120%)'
                    : lightingPreset === 'flash'
                    ? 'contrast(130%) brightness(140%)'
                    : 'contrast(80%) brightness(60%)',
              }}
            />
            <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-xl bg-slate-900/90 text-center text-[10px] font-bold text-slate-200">
              {lightingPreset === 'diffused'
                ? 'Balanced daylight: Realistic texture representation'
                : lightingPreset === 'harsh'
                ? 'High contrast: Pores & bumps appear deeper'
                : lightingPreset === 'flash'
                ? 'Glare: Artificial shine & bleached skin tone'
                : 'Underexposed: Obscures accurate skin tracking'}
            </div>
          </div>

          {/* Educational Explanation Box */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-700/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-white block mb-1">Skincare Photography Rule:</strong>
            Never evaluate skincare product results under changing lighting. Always take progress photos in front of a neutral daylight window at the same time of day.
          </div>
        </div>
      )}

      {/* TAB 4: PHOTO CONSISTENCY CHALLENGE (SECTION 21) */}
      {activeTab === 'consistency' && (
        <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4 max-w-md mx-auto">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-400" />
              Photo Consistency Matching Challenge
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Adjust the lighting and distance sliders until you match the ideal baseline target!
            </p>
          </div>

          {/* Sliders */}
          <div className="space-y-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
            <div>
              <div className="flex justify-between font-bold text-slate-200 mb-1">
                <span>Illumination Level:</span>
                <span className={Math.abs(challengeLighting - 50) <= 15 ? 'text-emerald-400' : 'text-slate-400'}>
                  {challengeLighting}% {Math.abs(challengeLighting - 50) <= 15 ? '(Optimal)' : ''}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={challengeLighting}
                onChange={(e) => setChallengeLighting(parseInt(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
              />
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-200 mb-1">
                <span>Camera Distance Framing:</span>
                <span className={Math.abs(challengeDistance - 50) <= 15 ? 'text-emerald-400' : 'text-slate-400'}>
                  {challengeDistance}% {Math.abs(challengeDistance - 50) <= 15 ? '(Optimal)' : ''}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={challengeDistance}
                onChange={(e) => setChallengeDistance(parseInt(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer h-2 bg-slate-700 rounded-lg"
              />
            </div>
          </div>

          <button
            onClick={checkConsistencyChallenge}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-600/30 active:scale-95 transition-all"
          >
            Check Consistency Match
          </button>

          {challengeWon && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-center space-y-1">
              <span className="text-emerald-300 font-bold text-xs">
                Perfect Consistency Match Achieved! 🏆
              </span>
              <p className="text-[11px] text-slate-300">
                You matched the target parameters. This skill ensures your future skin journal photos are accurate. +100 XP!
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
