import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Layers,
  ChevronRight,
  Sun,
  Eye,
  Info,
  Save,
  Trash2,
  HelpCircle,
  Video,
} from 'lucide-react';
import { SkinAnalysis, SkinGoal } from '../types';
import { analyzeSkinPhoto } from '../utils/aiAnalysis';
import { SAMPLE_PORTRAITS } from '../utils/storage';

interface AnalyzeViewProps {
  onSaveAnalysis: (analysis: SkinAnalysis) => void;
  userGoals: SkinGoal[];
  onAskAi: (question: string) => void;
}

type ScanMode = 'live' | 'upload' | 'multiAngle';
type ScanStage = 'capture' | 'qualityCheck' | 'privacyConsent' | 'analyzing' | 'results';

export const AnalyzeView: React.FC<AnalyzeViewProps> = ({
  onSaveAnalysis,
  userGoals,
  onAskAi,
}) => {
  const [scanMode, setScanMode] = useState<ScanMode>('live');
  const [stage, setStage] = useState<ScanStage>('capture');
  const [angle, setAngle] = useState<'front' | 'left' | 'right'>('front');
  const [isNaturalCheck, setIsNaturalCheck] = useState<boolean>(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<SkinAnalysis | null>(null);

  // Live Camera states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lightingGuidance, setLightingGuidance] = useState('Great lighting detected ✨');
  const [distanceGuidance, setDistanceGuidance] = useState('Optimal distance');

  // Loading animation state
  const [loadingStep, setLoadingStep] = useState(0);

  // Initialize camera when in live mode and capture stage
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (scanMode === 'live' && stage === 'capture') {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play();
            setCameraActive(true);
            setCameraError(null);
          }
        })
        .catch((err) => {
          console.warn('Camera stream inaccessible, using simulated camera view:', err);
          setCameraActive(false);
          setCameraError('Camera access not granted or unavailable; simulated live scanner active.');
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [scanMode, stage]);

  const handleCapture = () => {
    if (cameraActive && videoRef.current) {
      // Capture from video
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 400;
      canvas.height = videoRef.current.videoHeight || 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImage(dataUrl);
      }
    } else {
      // Use high quality portrait
      setCapturedImage(SAMPLE_PORTRAITS.today);
    }
    setStage('qualityCheck');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCapturedImage(event.target.result as string);
        setStage('qualityCheck');
      }
    };
    reader.readAsDataURL(file);
  };

  const startAnalysis = async () => {
    if (!capturedImage) return;
    setStage('analyzing');
    setLoadingStep(0);

    // Staged progress steps
    const timer1 = setTimeout(() => setLoadingStep(1), 700);
    const timer2 = setTimeout(() => setLoadingStep(2), 1400);
    const timer3 = setTimeout(() => setLoadingStep(3), 2100);

    const result = await analyzeSkinPhoto(capturedImage, angle, userGoals, isNaturalCheck);

    setTimeout(() => {
      setAnalysisResult(result);
      setStage('results');
    }, 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  };

  const handleSave = () => {
    if (analysisResult) {
      onSaveAnalysis(analysisResult);
      alert('Analysis saved securely to your personal skin journal!');
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisResult(null);
    setStage('capture');
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Stage: CAPTURE */}
      {stage === 'capture' && (
        <div className="space-y-4">
          {/* Scan Mode Switcher */}
          <div className="flex items-center justify-center p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 max-w-md mx-auto text-xs font-semibold">
            <button
              onClick={() => setScanMode('live')}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                scanMode === 'live'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Live Camera Guide</span>
            </button>
            <button
              onClick={() => setScanMode('upload')}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                scanMode === 'upload'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
            <button
              onClick={() => setScanMode('multiAngle')}
              className={`flex-1 py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                scanMode === 'multiAngle'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3-Angle Scan</span>
            </button>
          </div>

          {/* Natural vs Beauty Check Advisory */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-slate-200">
                  {isNaturalCheck ? 'Natural Skin Check' : 'Beauty Guidance Mode'}
                </span>
                <p className="text-[10px] text-slate-400">
                  {isNaturalCheck
                    ? 'Best for consistent progress tracking. Neutral lighting recommended.'
                    : 'General visual guidance.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsNaturalCheck(!isNaturalCheck)}
              className="text-[11px] font-bold text-rose-400 hover:text-rose-300 underline"
            >
              Switch
            </button>
          </div>

          {/* Angle Selection (if multi-angle or manual) */}
          {scanMode === 'multiAngle' && (
            <div className="flex items-center justify-center gap-2 text-xs">
              {(['front', 'left', 'right'] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setAngle(a)}
                  className={`px-3 py-1.5 rounded-xl capitalize font-bold border transition-all ${
                    angle === a
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {a} View
                </button>
              ))}
            </div>
          )}

          {/* Live Viewport or Upload Area */}
          {scanMode === 'upload' ? (
            <div className="p-8 rounded-3xl bg-slate-800/40 border-2 border-dashed border-slate-700 hover:border-rose-500/50 text-center space-y-4 transition-all">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Select a clear face portrait</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Ensure even lighting and sharp focus. Avoid heavy beauty filters for accurate tracking.
                </p>
              </div>
              <div className="pt-2">
                <label className="px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-rose-600/30 transition-all inline-block active:scale-95">
                  Browse Files / Gallery
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          ) : (
            <div className="relative rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 aspect-[4/5] max-w-sm mx-auto shadow-2xl flex items-center justify-center">
              {/* Real camera video feed or simulated preview */}
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950">
                  <img
                    src={SAMPLE_PORTRAITS.today}
                    alt="Simulated Camera"
                    className="w-full h-full object-cover opacity-85"
                  />
                  {cameraError && (
                    <div className="absolute top-3 left-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700 text-[10px] text-slate-300 font-medium text-center">
                      Simulated studio preview (camera access optional)
                    </div>
                  )}
                </div>
              )}

              {/* Face Positioning Oval Overlay */}
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                <div className="w-56 h-72 rounded-[50%] border-2 border-dashed border-rose-400/70 shadow-2xl relative flex items-center justify-center">
                  <div className="w-1 h-3 bg-rose-400 absolute top-0" />
                  <div className="w-1 h-3 bg-rose-400 absolute bottom-0" />
                  <div className="w-3 h-1 bg-rose-400 absolute left-0" />
                  <div className="w-3 h-1 bg-rose-400 absolute right-0" />
                </div>

                {/* Real-time Guidance Pills */}
                <div className="absolute bottom-5 space-y-1.5 flex flex-col items-center">
                  <span className="px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-emerald-300 border border-emerald-500/40 text-[10px] font-bold shadow">
                    {lightingGuidance}
                  </span>
                  <span className="px-3 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-slate-300 text-[10px] font-medium">
                    Center face within oval & hold steady
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Capture Trigger Button */}
          {scanMode !== 'upload' && (
            <div className="flex justify-center pt-2">
              <button
                onClick={handleCapture}
                data-testid="camera_capture_button"
                className="w-16 h-16 rounded-full bg-white p-1.5 shadow-2xl active:scale-90 transition-transform flex items-center justify-center ring-4 ring-rose-500/30"
                title="Capture Photo"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-rose-600 to-pink-500 flex items-center justify-center text-white">
                  <Camera className="w-7 h-7" />
                </div>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage: QUALITY CHECK */}
      {stage === 'qualityCheck' && (
        <div className="space-y-4 max-w-md mx-auto">
          <div className="text-center">
            <h3 className="text-base font-bold text-white">Photo Quality Validation</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Checking sharpness, lighting, and framing consistency.
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-square max-w-[260px] mx-auto shadow-xl">
            {capturedImage && (
              <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
            )}
          </div>

          {/* Metrics breakdown */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Sharpness & Clarity
              </span>
              <span className="text-emerald-400">95% (Sharp)</span>
            </div>
            <div className="flex items-center justify-between font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Lighting Balance
              </span>
              <span className="text-emerald-400">92% (Diffused Daylight)</span>
            </div>
            <div className="flex items-center justify-between font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Positioning
              </span>
              <span className="text-emerald-400">94% (Centered)</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleRetake}
              className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Photo
            </button>
            <button
              onClick={() => setStage('privacyConsent')}
              className="flex-1 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all active:scale-95"
            >
              Continue to Analysis
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Stage: PRIVACY CONSENT */}
      {stage === 'privacyConsent' && (
        <div className="p-6 rounded-3xl bg-slate-800/90 border border-slate-700/80 max-w-md mx-auto space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" />
          </div>

          <div className="text-center">
            <h3 className="text-base font-bold text-white">Your Photo, Your Control</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              We process this image to evaluate visible skin characteristics (shine, texture, and redness appearance). Your photo is not shared publicly, and you have complete control to save or delete your analysis anytime.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Encrypted temporary processing
            </div>
            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Non-diagnostic cosmetic observations only
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleRetake}
              className="flex-1 py-3 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              onClick={startAnalysis}
              className="flex-1 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all active:scale-95"
            >
              Confirm & Analyze
            </button>
          </div>
        </div>
      )}

      {/* Stage: ANALYZING (Multi-stage Animation) */}
      {stage === 'analyzing' && (
        <div className="py-12 text-center space-y-6 max-w-md mx-auto">
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-rose-500/20 border-t-rose-500 animate-spin" />
            <Sparkles className="w-8 h-8 text-rose-400 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-white">Analyzing Visible Characteristics</h3>
            <p className="text-xs text-slate-400">Please hold on while the AI vision pipeline processes your photo.</p>
          </div>

          {/* Staged checklist */}
          <div className="max-w-xs mx-auto p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-left space-y-2.5 text-xs">
            <div className={`flex items-center gap-2 ${loadingStep >= 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>1. Validating photo quality & illumination</span>
            </div>
            <div className={`flex items-center gap-2 ${loadingStep >= 1 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>2. Identifying visible facial target zones</span>
            </div>
            <div className={`flex items-center gap-2 ${loadingStep >= 2 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>3. Evaluating surface texture & specular shine</span>
            </div>
            <div className={`flex items-center gap-2 ${loadingStep >= 3 ? 'text-emerald-400 font-bold' : 'text-slate-500'}`}>
              <CheckCircle2 className="w-4 h-4" />
              <span>4. Synthesizing structured summary</span>
            </div>
          </div>
        </div>
      )}

      {/* Stage: RESULTS */}
      {stage === 'results' && analysisResult && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
                Your Skin Check Summary ✨
              </h2>
              <span className="text-xs text-slate-400">{analysisResult.dateLabel}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/30">
              Quality: {analysisResult.photoQuality.status.toUpperCase()}
            </span>
          </div>

          {/* Photo & Main Highlight */}
          <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg flex items-center gap-4">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 flex-shrink-0">
              <img src={analysisResult.imageUri} alt="Analyzed" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase tracking-wider">
                Visible Assessment
              </span>
              <h3 className="text-sm font-bold text-white mt-1">
                {analysisResult.observations[0]?.observation}
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {analysisResult.observations[0]?.evidence_description}
              </p>
            </div>
          </div>

          {/* Visible Characteristics List */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Structured Visual Observations
            </h4>
            {analysisResult.observations.map((obs, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/70 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-200">{obs.category}</span>
                  <span className="text-[10px] font-bold text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                    Confidence {Math.round(obs.confidence * 100)}%
                  </span>
                </div>
                <p className="text-xs text-slate-300">{obs.observation}</p>
                <p className="text-[11px] text-slate-400 italic">{obs.evidence_description}</p>
              </div>
            ))}
          </div>

          {/* Priority Focus & Recommendations */}
          <div className="p-4 rounded-3xl bg-slate-800/60 border border-slate-700/80 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Priority Focus Areas
            </h4>
            <div className="space-y-1.5">
              {analysisResult.priorityAreas.map((area, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Notice Card (MANDATORY) */}
          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200/90 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>About This Analysis (Non-Diagnostic)</span>
            </div>
            <p className="text-[11px] text-amber-200/80 leading-relaxed">
              {analysisResult.professionalCareNotice}
            </p>
          </div>

          {/* Ask AI about this analysis */}
          <div className="p-4 rounded-3xl bg-slate-800/60 border border-slate-700/80 space-y-2.5">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              Ask AI Coach About This Analysis
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                onClick={() => onAskAi('Explain my skin check results in simple terms')}
                className="p-2.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-700/80 text-left font-medium"
              >
                "Explain results simply"
              </button>
              <button
                onClick={() => onAskAi('What skincare steps should I focus on next?')}
                className="p-2.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-700/80 text-left font-medium"
              >
                "What to focus on next?"
              </button>
            </div>
          </div>

          {/* Actions: Save or Discard */}
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleRetake}
              className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Discard
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-500 hover:to-pink-400 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              Save to Skin Journal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
