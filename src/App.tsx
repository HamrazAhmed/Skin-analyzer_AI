import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  SkinAnalysis,
  SkinJourney,
  RoutineStep,
  ActiveNavTab,
} from './types';
import {
  loadUserProfile,
  saveUserProfile,
  loadAnalyses,
  saveAnalyses,
  loadMorningRoutine,
  saveMorningRoutine,
  loadEveningRoutine,
  saveEveningRoutine,
  SKIN_JOURNEYS,
} from './utils/storage';
import { AndroidHeader } from './components/AndroidHeader';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { AnalyzeView } from './components/AnalyzeView';
import { RoutineCoachView } from './components/RoutineCoachView';
import { SimulationsView } from './components/SimulationsView';
import { ProgressView } from './components/ProgressView';
import { KnowledgeCoachView } from './components/KnowledgeCoachView';
import { SettingsView } from './components/SettingsView';
import { Lock } from 'lucide-react';

export const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile>(loadUserProfile);
  const [analyses, setAnalyses] = useState<SkinAnalysis[]>(loadAnalyses);
  const [morningSteps, setMorningSteps] = useState<RoutineStep[]>(loadMorningRoutine);
  const [eveningSteps, setEveningSteps] = useState<RoutineStep[]>(loadEveningRoutine);
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('home');
  const [isMobileFrame, setIsMobileFrame] = useState<boolean>(true);
  const [coachInitialQuestion, setCoachInitialQuestion] = useState<string>('');

  // App Lock PIN input state if user has lock enabled
  const [pinUnlockAttempt, setPinUnlockAttempt] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(!user.appLockPin);

  // Sync to local storage
  useEffect(() => {
    saveUserProfile(user);
  }, [user]);

  useEffect(() => {
    saveAnalyses(analyses);
  }, [analyses]);

  useEffect(() => {
    saveMorningRoutine(morningSteps);
  }, [morningSteps]);

  useEffect(() => {
    saveEveningRoutine(eveningSteps);
  }, [eveningSteps]);

  const activeJourney: SkinJourney =
    SKIN_JOURNEYS.find((j) => j.id === user.selectedJourneyId) || SKIN_JOURNEYS[0];

  const latestAnalysis = analyses[0];

  const handleSaveAnalysis = (newAnalysis: SkinAnalysis) => {
    setAnalyses((prev) => [newAnalysis, ...prev]);
    // increment XP
    setUser((prev) => ({ ...prev, xp: prev.xp + 50 }));
    setActiveTab('progress');
  };

  const handleAddNote = (analysisId: string, noteText: string) => {
    setAnalyses((prev) =>
      prev.map((a) => (a.id === analysisId ? { ...a, notes: noteText } : a))
    );
  };

  const handleDeleteAnalysis = (analysisId: string) => {
    if (analyses.length <= 1) {
      alert('You must have at least one baseline analysis in your journal.');
      return;
    }
    setAnalyses((prev) => prev.filter((a) => a.id !== analysisId));
  };

  const handleClearAllData = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleImportBackup = (backupData: { analyses: SkinAnalysis[]; user?: Partial<UserProfile> }) => {
    if (backupData.analyses && backupData.analyses.length > 0) {
      setAnalyses(backupData.analyses);
    }
    if (backupData.user) {
      setUser((prev) => ({ ...prev, ...backupData.user }));
    }
  };

  const handleEarnXp = (amount: number) => {
    setUser((prev) => ({ ...prev, xp: prev.xp + amount }));
  };

  const handleAskAi = (question: string) => {
    setCoachInitialQuestion(question);
    setActiveTab('coach');
  };

  const handleUnlockWithPin = () => {
    if (pinUnlockAttempt === user.appLockPin) {
      setIsUnlocked(true);
      setPinUnlockAttempt('');
    } else {
      alert('Incorrect security PIN. Please try again.');
      setPinUnlockAttempt('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center font-sans">
      {/* Device frame container */}
      <div
        className={`w-full transition-all duration-300 ${
          isMobileFrame
            ? 'max-w-[430px] my-0 sm:my-6 rounded-none sm:rounded-[42px] shadow-2xl border-0 sm:border-8 border-slate-800 bg-slate-900 overflow-hidden ring-1 ring-slate-700/60'
            : 'max-w-5xl my-0 sm:my-4 rounded-3xl bg-slate-900 shadow-2xl border border-slate-800'
        }`}
      >
        {/* Android Top Header */}
        <AndroidHeader
          isMobileFrame={isMobileFrame}
          onToggleFrame={() => setIsMobileFrame(!isMobileFrame)}
          user={user}
          onTogglePremium={() => setUser((prev) => ({ ...prev, isPremium: !prev.isPremium }))}
        />

        {/* PIN Lock Barrier Screen if App Lock is Active */}
        {!isUnlocked && user.appLockPin ? (
          <div className="p-8 text-center space-y-4 min-h-[500px] flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Skin Journal Locked</h3>
              <p className="text-xs text-slate-400 mt-1">
                Enter your 4-digit PIN to access private skincare photos & history.
              </p>
            </div>

            <input
              type="password"
              maxLength={4}
              placeholder="••••"
              value={pinUnlockAttempt}
              onChange={(e) => setPinUnlockAttempt(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && handleUnlockWithPin()}
              className="w-32 py-2 text-center text-2xl tracking-widest font-mono bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500 mx-auto block"
            />

            <button
              onClick={handleUnlockWithPin}
              className="px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30"
            >
              Unlock Journal
            </button>
          </div>
        ) : (
          /* Main Viewport Content */
          <main className="p-4 sm:p-5 min-h-[600px] max-h-[82vh] overflow-y-auto custom-scrollbar">
            {activeTab === 'home' && (
              <HomeView
                user={user}
                latestAnalysis={latestAnalysis}
                activeJourney={activeJourney}
                morningSteps={morningSteps}
                onNavigate={setActiveTab}
                onStartRoutine={() => setActiveTab('routine')}
              />
            )}

            {activeTab === 'analyze' && (
              <AnalyzeView
                onSaveAnalysis={handleSaveAnalysis}
                userGoals={user.goals}
                onAskAi={handleAskAi}
              />
            )}

            {activeTab === 'routine' && (
              <RoutineCoachView
                morningSteps={morningSteps}
                eveningSteps={eveningSteps}
                onUpdateMorning={setMorningSteps}
                onUpdateEvening={setEveningSteps}
                streakDays={user.streak}
              />
            )}

            {activeTab === 'simulations' && (
              <SimulationsView onEarnXp={handleEarnXp} />
            )}

            {activeTab === 'progress' && (
              <ProgressView
                analyses={analyses}
                onAddNote={handleAddNote}
                onDeleteAnalysis={handleDeleteAnalysis}
              />
            )}

            {activeTab === 'coach' && (
              <KnowledgeCoachView
                latestAnalysis={latestAnalysis}
                initialQuestion={coachInitialQuestion}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                user={user}
                onUpdateUser={setUser}
                analyses={analyses}
                onImportBackup={handleImportBackup}
                onClearAllData={handleClearAllData}
              />
            )}
          </main>
        )}

        {/* Bottom Navigation */}
        <Navigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          streakDays={user.streak}
        />
      </div>
    </div>
  );
};
