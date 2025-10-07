export type SkinGoal =
  | 'blemishes'
  | 'texture'
  | 'oiliness'
  | 'dryness'
  | 'uneven_tone'
  | 'consistency'
  | 'sun_protection';

export type QualityStatus = 'good' | 'acceptable' | 'poor';

export interface PhotoQuality {
  status: QualityStatus;
  notes: string[];
  blurScore: number; // 0 - 100 (100 = razor sharp)
  lightingScore: number; // 0 - 100 (100 = balanced diffused light)
  distanceScore: number; // 0 - 100 (100 = optimal framing)
  angleScore: number; // 0 - 100 (100 = neutral eye level)
}

export type SeverityLevel = 'mild' | 'moderate' | 'prominent' | 'not_applicable';

export interface Observation {
  category: string;
  observation: string;
  severity_level: SeverityLevel;
  confidence: number; // e.g. 0.85
  evidence_description: string;
}

export interface SkinAnalysis {
  id: string;
  timestamp: string; // ISO-8601
  dateLabel: string; // e.g. "Oct 8, 2026"
  imageUri: string;
  angle: 'front' | 'left' | 'right';
  photoQuality: PhotoQuality;
  observations: Observation[];
  goalObservations: string[];
  priorityAreas: string[];
  generalRecommendations: string[];
  thingsToMonitor: string[];
  professionalCareNotice: string;
  notes?: string;
  isNaturalCheck: boolean;
  saved: boolean;
}

export interface SkinJourney {
  id: string;
  title: string;
  description: string;
  totalDays: number;
  currentDay: number;
  focusGoal: SkinGoal;
  streakDays: number;
  milestonesCompleted: number;
}

export interface RoutineStep {
  id: string;
  title: string;
  category: 'cleanse' | 'hydrate' | 'treatment' | 'moisturize' | 'spf';
  instruction: string;
  tip: string;
  durationSeconds: number;
  completed: boolean;
  skipped: boolean;
}

export interface SimulationTask {
  id: string;
  title: string;
  type: 'cleansing' | 'moisturizer' | 'sunscreen' | 'lighting' | 'consistency';
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Mastery';
  xpReward: number;
  completed: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  category: 'Humectant' | 'Emollient' | 'Occlusive' | 'Exfoliant' | 'Antioxidant' | 'Sunscreen' | 'Cleansing';
  generalFunction: string;
  commonBenefits: string[];
  safetyConsiderations: string;
  bestPairedWith: string;
  cautionWith: string;
}

export type ActiveNavTab = 'home' | 'analyze' | 'routine' | 'simulations' | 'progress' | 'coach' | 'settings';

export interface UserProfile {
  name: string;
  email: string;
  avatarSeed: string;
  isPremium: boolean;
  xp: number;
  streak: number;
  goals: SkinGoal[];
  selectedJourneyId: string;
  appLockPin: string | null;
  isLocked: boolean;
}
