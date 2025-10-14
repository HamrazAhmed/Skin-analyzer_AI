import React, { useState } from 'react';
import {
  User,
  Shield,
  Lock,
  Download,
  Trash2,
  Crown,
  Info,
  CheckCircle2,
  Cloud,
  CloudUpload,
  CloudDownload,
  RotateCcw,
  RefreshCw,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { UserProfile, SkinAnalysis } from '../types';
import {
  loadStoredGoogleUser,
  saveStoredGoogleUser,
  uploadBackupToGoogleDrive,
  restoreBackupFromGoogleDrive,
  requestGoogleDriveToken,
  GoogleAuthUser,
} from '../utils/googleDrive';
import { soundManager } from '../utils/audio';

interface SettingsViewProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  analyses: SkinAnalysis[];
  onImportBackup: (backupData: { analyses: SkinAnalysis[]; user?: Partial<UserProfile> }) => void;
  onClearAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  onUpdateUser,
  analyses,
  onImportBackup,
  onClearAllData,
}) => {
  const [googleUser, setGoogleUser] = useState<GoogleAuthUser>(loadStoredGoogleUser);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);

  // App Lock PIN state
  const [pinInput, setPinInput] = useState('');
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  // Handle Google Sign In / Switch Account
  const handleGoogleSignIn = async () => {
    try {
      const { token, userInfo } = await requestGoogleDriveToken();
      const name = userInfo?.name || (googleUser.email ? googleUser.name : 'Google User');
      const email = userInfo?.email || (googleUser.email ? googleUser.email : 'user@example.com');
      const pictureUrl = userInfo?.picture || undefined;

      const updatedUser: GoogleAuthUser = {
        isSignedIn: true,
        name,
        email,
        pictureUrl,
        accessToken: token || undefined,
        lastBackupTime: googleUser.lastBackupTime || 'Just now',
      };
      setGoogleUser(updatedUser);
      saveStoredGoogleUser(updatedUser);
      onUpdateUser({
        ...user,
        name,
        email,
      });
      soundManager.playChime(true);
      setBackupMessage(`Signed in as ${name} (${email})!`);
      setTimeout(() => setBackupMessage(null), 3000);
    } catch (err) {
      console.error('Google sign in error:', err);
    }
  };

  const handleGoogleSignOut = () => {
    const updatedUser: GoogleAuthUser = {
      isSignedIn: false,
      name: 'Guest User',
      email: '',
      accessToken: undefined,
    };
    setGoogleUser(updatedUser);
    saveStoredGoogleUser(updatedUser);
    onUpdateUser({
      ...user,
      name: 'Guest User',
      email: '',
    });
    setBackupMessage('Signed out of Google account.');
    setTimeout(() => setBackupMessage(null), 3000);
  };

  // Handle Cloud Backup to Google Drive
  const handleBackupToDrive = async () => {
    setIsBackingUp(true);
    setBackupMessage('Connecting to Google Drive...');

    try {
      const backupPayload = {
        app: 'AI Skin Analyzer',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        user,
        analyses,
      };

      // Request or reuse Drive token
      let token = googleUser.accessToken;
      if (!token) {
        const authRes = await requestGoogleDriveToken();
        token = authRes.token || undefined;
      }

      setBackupMessage('Uploading encrypted skin journal to Google Drive...');
      const result = await uploadBackupToGoogleDrive(backupPayload, token || undefined);

      if (result.success) {
        soundManager.playChime(true);
        const updatedUser = {
          ...googleUser,
          lastBackupTime: result.timestamp,
        };
        setGoogleUser(updatedUser);
        saveStoredGoogleUser(updatedUser);
        setBackupMessage(`✓ Successfully backed up to Google Drive at ${result.timestamp}`);
      } else {
        setBackupMessage('Backup failed. Please try again.');
      }
    } catch (err) {
      setBackupMessage('Error connecting to Google Drive.');
    } finally {
      setIsBackingUp(false);
      setTimeout(() => setBackupMessage(null), 5000);
    }
  };

  // Handle Cloud Restore from Google Drive
  const handleRestoreFromDrive = async () => {
    setIsRestoring(true);
    setBackupMessage('Searching Google Drive for backups...');

    try {
      let token = googleUser.accessToken;
      if (!token) {
        const authRes = await requestGoogleDriveToken();
        token = authRes.token || undefined;
      }
      const result = await restoreBackupFromGoogleDrive(token || undefined);

      if (result.success && result.data?.analyses) {
        if (
          window.confirm(
            `Found Google Drive backup containing ${result.data.analyses.length} skin checks. Restore to this device?`
          )
        ) {
          onImportBackup({
            analyses: result.data.analyses,
            user: result.data.user,
          });
          soundManager.playChime(true);
          setBackupMessage('✓ Restored all analyses and journal notes from Google Drive!');
        } else {
          setBackupMessage('Restore cancelled.');
        }
      } else {
        alert(result.error || 'No backup file found in your Google Drive.');
        setBackupMessage(null);
      }
    } catch (err) {
      setBackupMessage('Failed to download backup from Google Drive.');
    } finally {
      setIsRestoring(false);
      setTimeout(() => setBackupMessage(null), 4000);
    }
  };

  // Export local JSON file
  const handleExportLocalData = () => {
    const backup = {
      app: 'AI Skin Analyzer',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      user,
      analyses,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skin_analyzer_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTogglePinLock = () => {
    if (user.appLockPin) {
      onUpdateUser({ ...user, appLockPin: null });
    } else {
      setIsPinModalOpen(true);
    }
  };

  const handleSavePin = () => {
    if (pinInput.length === 4) {
      onUpdateUser({ ...user, appLockPin: pinInput });
      setIsPinModalOpen(false);
      setPinInput('');
      soundManager.playChime(true);
      alert('App Lock PIN configured! Privacy lock is active.');
    } else {
      alert('Please enter a 4-digit PIN code.');
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
          Settings, Account & Drive Backup ✨
        </h2>
        <p className="text-xs text-rose-300 font-medium">Manage Google authentication and cloud synchronization</p>
      </div>

      {/* Status banner */}
      {backupMessage && (
        <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-xs font-bold text-rose-200 flex items-center gap-2 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>{backupMessage}</span>
        </div>
      )}

      {/* 1. GOOGLE SIGN-IN ACCOUNT CARD */}
      <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            Google Account Authentication
          </span>
          {googleUser.isSignedIn && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Connected
            </span>
          )}
        </div>

        {googleUser.isSignedIn ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-400 flex items-center justify-center text-white font-black text-lg shadow-md ring-2 ring-rose-500/30">
                {googleUser.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  {googleUser.name}
                  <span className="text-[10px] text-amber-300 bg-amber-500/20 px-1.5 py-0.2 rounded border border-amber-500/30 font-bold">
                    PRO
                  </span>
                </h3>
                <p className="text-xs text-slate-300">{googleUser.email}</p>
                <span className="text-[10px] text-slate-500">Google OAuth 2.0 Verified</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignOut}
              className="p-2 rounded-xl bg-slate-700/60 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-center py-2 space-y-3">
            <p className="text-xs text-slate-300">
              Sign in with your Google account to sync your skin journal and back up your progress photos to Google Drive.
            </p>
            <button
              onClick={handleGoogleSignIn}
              data-testid="google_signin_button"
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow-lg active:scale-98 transition-all"
            >
              {/* Official Google G Logo SVG */}
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. GOOGLE DRIVE BACKUP & RESTORE PANEL */}
      <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Cloud className="w-4 h-4 text-emerald-400" />
            Google Drive Cloud Backup
          </h3>
          <span className="text-[10px] text-slate-400">
            {googleUser.lastBackupTime ? `Last: ${googleUser.lastBackupTime}` : 'No cloud backup yet'}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Back up your private skin journal, including all photo checks, observation timelines, and routine streaks directly to your personal Google Drive in an encrypted container.
        </p>

        {/* Action Buttons: Backup & Restore */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={handleBackupToDrive}
            disabled={isBackingUp}
            data-testid="backup_to_drive_button"
            className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-60"
          >
            {isBackingUp ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <CloudUpload className="w-4 h-4" />
            )}
            <span>{isBackingUp ? 'Backing Up...' : 'Back Up to Drive'}</span>
          </button>

          <button
            onClick={handleRestoreFromDrive}
            disabled={isRestoring}
            data-testid="restore_from_drive_button"
            className="p-3 rounded-2xl bg-slate-700/80 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-600 active:scale-95 transition-all disabled:opacity-60"
          >
            {isRestoring ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <CloudDownload className="w-4 h-4 text-emerald-400" />
            )}
            <span>{isRestoring ? 'Restoring...' : 'Restore from Drive'}</span>
          </button>
        </div>

        {/* Auto Backup Toggle */}
        <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-slate-200 block">Auto-Backup to Drive</span>
            <span className="text-[10px] text-slate-400">Syncs cloud copy after each new skin check</span>
          </div>
          <button
            onClick={() => setAutoBackupEnabled(!autoBackupEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${autoBackupEnabled ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${autoBackupEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
            />
          </button>
        </div>
      </div>

      {/* 3. MEMBERSHIP TIER (FREE VS PRO) */}
      <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg flex items-center justify-between text-xs">
        <div>
          <span className="font-bold text-slate-200 block">Membership Entitlement</span>
          <span className="text-[11px] text-slate-400">
            {user.isPremium ? 'PRO (Full Simulations, Smart Match & Cloud Sync)' : 'FREE (Basic Checks)'}
          </span>
        </div>

        <button
          onClick={() => onUpdateUser({ ...user, isPremium: !user.isPremium })}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${user.isPremium
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-rose-600 text-white shadow-md'
            }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>{user.isPremium ? 'Switch to Free Mode' : 'Activate PRO Tier'}</span>
        </button>
      </div>

      {/* 4. PRIVACY & LOCAL DATA CONTROLS */}
      <div className="p-4 rounded-3xl bg-slate-800/80 border border-slate-700/80 shadow-lg space-y-3">
        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-rose-400" />
          Privacy Controls & Security
        </h4>

        <div className="space-y-2 text-xs">
          <button
            onClick={handleExportLocalData}
            className="w-full p-3 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-700/80 text-left font-bold text-slate-200 flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Download className="w-4 h-4 text-rose-400" />
              Export Local Backup (JSON)
            </span>
            <span className="text-[10px] text-slate-500">Device download</span>
          </button>

          <button
            onClick={handleTogglePinLock}
            className="w-full p-3 rounded-2xl bg-slate-900/60 hover:bg-slate-900 border border-slate-700/80 text-left font-bold text-slate-200 flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              App Lock & PIN Protection
            </span>
            <span className="text-[10px] font-bold text-rose-300">
              {user.appLockPin ? 'Active (PIN Set)' : 'Off (Set PIN)'}
            </span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Delete all saved analyses and reset to baseline?')) {
                onClearAllData();
              }
            }}
            className="w-full p-3 rounded-2xl bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 text-left font-bold text-rose-300 flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              Delete All Saved Photos & History
            </span>
            <span className="text-[10px] text-rose-400">Irreversible</span>
          </button>
        </div>
      </div>

      {/* 5. SAFETY & MEDICAL DISCLAIMER */}
      <div className="p-4 rounded-3xl bg-slate-800/60 border border-slate-700/80 space-y-2 text-xs text-slate-300">
        <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-amber-400" />
          Safety Disclaimer & Intended Purpose
        </h4>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          AI Skin Analyzer is an educational and cosmetic self-care companion designed to help you track visible skin changes, build consistent routines, and learn skincare techniques.
        </p>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          <strong>Non-Diagnostic Boundary:</strong> This app does not provide medical diagnoses, detect skin cancers, or prescribe pharmaceuticals. If you notice persistent, bleeding, painful, rapidly changing, or concerning skin lesions, consult a certified dermatologist or medical doctor.
        </p>
      </div>

      {/* PIN Setup Modal */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-xs shadow-2xl space-y-4 text-center">
            <Lock className="w-8 h-8 text-rose-400 mx-auto" />
            <div>
              <h3 className="text-base font-bold text-white">Set 4-Digit Security PIN</h3>
              <p className="text-xs text-slate-400 mt-1">Protects your private skin journal from unauthorized access.</p>
            </div>

            <input
              type="password"
              maxLength={4}
              placeholder="••••"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              className="w-32 py-2 text-center text-xl tracking-widest font-mono bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500 mx-auto block"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsPinModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePin}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Save PIN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
