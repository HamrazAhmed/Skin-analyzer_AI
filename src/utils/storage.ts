import { SkinAnalysis, SkinJourney, RoutineStep, Ingredient, UserProfile } from '../types';

// Curated high quality SVG portraits for Day 1, Day 7, Day 14, and Today to enable rich visual before/after comparison
export const SAMPLE_PORTRAITS = {
  day1: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%"><defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%23f5ebe6"/><stop offset="1%" stop-color="%23e8d5cb"/></linearGradient><radialGradient id="face1" cx="50%" cy="45%" r="45%"><stop offset="0%" stop-color="%23fae8dc"/><stop offset="70%" stop-color="%23f2cfbb"/><stop offset="100%" stop-color="%23e5bda4"/></radialGradient><radialGradient id="shine1" cx="50%" cy="32%" r="20%"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.5"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0"/></radialGradient><radialGradient id="redness1" cx="62%" cy="52%" r="18%"><stop offset="0%" stop-color="%23f87171" stop-opacity="0.32"/><stop offset="100%" stop-color="%23f87171" stop-opacity="0"/></radialGradient></defs><rect width="400" height="400" fill="url(%23bg1)"/><ellipse cx="200" cy="210" rx="95" ry="125" fill="url(%23face1)"/><ellipse cx="200" cy="155" rx="50" ry="25" fill="url(%23shine1)"/><circle cx="240" cy="225" r="30" fill="url(%23redness1)"/><ellipse cx="165" cy="195" rx="14" ry="7" fill="%23473b35"/><ellipse cx="235" cy="195" rx="14" ry="7" fill="%23473b35"/><circle cx="165" cy="195" r="5" fill="%232b211c"/><circle cx="235" cy="195" r="5" fill="%232b211c"/><path d="M198 205 Q200 230 195 235 Q205 235 202 205" fill="%23d6a68a"/><path d="M180 265 Q200 278 220 265" stroke="%23c27b7b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M105 170 Q140 100 200 95 Q260 100 295 170 Q280 130 200 115 Q120 130 105 170 Z" fill="%234a3728"/></svg>',
  day7: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%"><defs><linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%23f5ebe6"/><stop offset="1%" stop-color="%23e8d5cb"/></linearGradient><radialGradient id="face2" cx="50%" cy="45%" r="45%"><stop offset="0%" stop-color="%23fae9de"/><stop offset="70%" stop-color="%23f4d3c1"/><stop offset="100%" stop-color="%23e7c1a9"/></radialGradient><radialGradient id="shine2" cx="50%" cy="32%" r="16%"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.35"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0"/></radialGradient><radialGradient id="redness2" cx="62%" cy="52%" r="14%"><stop offset="0%" stop-color="%23f87171" stop-opacity="0.2"/><stop offset="100%" stop-color="%23f87171" stop-opacity="0"/></radialGradient></defs><rect width="400" height="400" fill="url(%23bg2)"/><ellipse cx="200" cy="210" rx="95" ry="125" fill="url(%23face2)"/><ellipse cx="200" cy="155" rx="40" ry="20" fill="url(%23shine2)"/><circle cx="240" cy="225" r="22" fill="url(%23redness2)"/><ellipse cx="165" cy="195" rx="14" ry="7" fill="%23473b35"/><ellipse cx="235" cy="195" rx="14" ry="7" fill="%23473b35"/><circle cx="165" cy="195" r="5" fill="%232b211c"/><circle cx="235" cy="195" r="5" fill="%232b211c"/><path d="M198 205 Q200 230 195 235 Q205 235 202 205" fill="%23d6a68a"/><path d="M180 265 Q200 278 220 265" stroke="%23c27b7b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M105 170 Q140 100 200 95 Q260 100 295 170 Q280 130 200 115 Q120 130 105 170 Z" fill="%234a3728"/></svg>',
  day14: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%"><defs><linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%23f5ebe6"/><stop offset="1%" stop-color="%23e8d5cb"/></linearGradient><radialGradient id="face3" cx="50%" cy="45%" r="45%"><stop offset="0%" stop-color="%23fbebe1"/><stop offset="70%" stop-color="%23f6d7c7"/><stop offset="100%" stop-color="%23eac5ae"/></radialGradient><radialGradient id="shine3" cx="50%" cy="32%" r="14%"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.25"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0"/></radialGradient><radialGradient id="redness3" cx="62%" cy="52%" r="10%"><stop offset="0%" stop-color="%23f87171" stop-opacity="0.12"/><stop offset="100%" stop-color="%23f87171" stop-opacity="0"/></radialGradient></defs><rect width="400" height="400" fill="url(%23bg3)"/><ellipse cx="200" cy="210" rx="95" ry="125" fill="url(%23face3)"/><ellipse cx="200" cy="155" rx="35" ry="16" fill="url(%23shine3)"/><circle cx="240" cy="225" r="15" fill="url(%23redness3)"/><ellipse cx="165" cy="195" rx="14" ry="7" fill="%23473b35"/><ellipse cx="235" cy="195" rx="14" ry="7" fill="%23473b35"/><circle cx="165" cy="195" r="5" fill="%232b211c"/><circle cx="235" cy="195" r="5" fill="%232b211c"/><path d="M198 205 Q200 230 195 235 Q205 235 202 205" fill="%23d6a68a"/><path d="M180 265 Q200 278 220 265" stroke="%23c27b7b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M105 170 Q140 100 200 95 Q260 100 295 170 Q280 130 200 115 Q120 130 105 170 Z" fill="%234a3728"/></svg>',
  today: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%"><defs><linearGradient id="bg4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%23f5ebe6"/><stop offset="1%" stop-color="%23e8d5cb"/></linearGradient><radialGradient id="face4" cx="50%" cy="45%" r="45%"><stop offset="0%" stop-color="%23fceed4"/><stop offset="70%" stop-color="%23f7dbcd"/><stop offset="100%" stop-color="%23ebc8b3"/></radialGradient><radialGradient id="shine4" cx="50%" cy="32%" r="12%"><stop offset="0%" stop-color="%23ffffff" stop-opacity="0.2"/><stop offset="100%" stop-color="%23ffffff" stop-opacity="0"/></radialGradient><radialGradient id="redness4" cx="62%" cy="52%" r="8%"><stop offset="0%" stop-color="%23f87171" stop-opacity="0.08"/><stop offset="100%" stop-color="%23f87171" stop-opacity="0"/></radialGradient></defs><rect width="400" height="400" fill="url(%23bg4)"/><ellipse cx="200" cy="210" rx="95" ry="125" fill="url(%23face4)"/><ellipse cx="200" cy="155" rx="30" ry="14" fill="url(%23shine4)"/><circle cx="240" cy="225" r="10" fill="url(%23redness4)"/><ellipse cx="165" cy="195" rx="14" ry="7" fill="%23473b35"/><ellipse cx="235" cy="195" rx="14" ry="7" fill="%23473b35"/><circle cx="165" cy="195" r="5" fill="%232b211c"/><circle cx="235" cy="195" r="5" fill="%232b211c"/><path d="M198 205 Q200 230 195 235 Q205 235 202 205" fill="%23d6a68a"/><path d="M180 265 Q200 278 220 265" stroke="%23c27b7b" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M105 170 Q140 100 200 95 Q260 100 295 170 Q280 130 200 115 Q120 130 105 170 Z" fill="%234a3728"/></svg>',
};

export const INITIAL_USER: UserProfile = {
  name: 'Sarah Jenkins',
  email: 'sarah.j@example.com',
  avatarSeed: 'sarah',
  isPremium: true,
  xp: 420,
  streak: 18,
  goals: ['texture', 'oiliness', 'sun_protection', 'consistency'],
  selectedJourneyId: 'journey-30',
  appLockPin: null,
  isLocked: false,
};

export const INITIAL_ANALYSES: SkinAnalysis[] = [
  {
    id: 'analysis-today',
    timestamp: new Date().toISOString(),
    dateLabel: 'Today, Day 18',
    imageUri: SAMPLE_PORTRAITS.today,
    angle: 'front',
    photoQuality: {
      status: 'good',
      notes: ['Balanced ambient daylight', 'Zero camera blur detected', 'Centered face alignment'],
      blurScore: 95,
      lightingScore: 92,
      distanceScore: 94,
      angleScore: 96,
    },
    observations: [
      {
        category: 'T-Zone Shine',
        observation: 'Balanced semi-matte appearance; reduced visible shine compared to earlier checks.',
        severity_level: 'mild',
        confidence: 0.89,
        evidence_description: 'Specular reflection in forehead and nasal bridge shows steady hydration without heavy excess sebum.',
      },
      {
        category: 'Visible Redness',
        observation: 'Subtle localized tone variation around right cheek.',
        severity_level: 'mild',
        confidence: 0.84,
        evidence_description: 'Redness intensity is faint, showing notable visual fading from Day 1 initial check.',
      },
      {
        category: 'Surface Texture',
        observation: 'Even-looking skin surface with smooth visual consistency.',
        severity_level: 'not_applicable',
        confidence: 0.91,
        evidence_description: 'Fine texture distribution is uniform under diffused lighting conditions.',
      },
      {
        category: 'Pore Appearance',
        observation: 'Moderate visible pore appearance across central T-zone.',
        severity_level: 'mild',
        confidence: 0.87,
        evidence_description: 'Typical pore visibility around nose wings, cleanly clear of prominent congestion.',
      },
    ],
    goalObservations: [
      'Texture: Surface smoothness maintains an upward trend with consistent daily moisturizing.',
      'Oiliness: Shininess is currently stable within the optimal hydrated range.',
      'Sun Protection: Consistent SPF routine helps maintain uniform tone.',
    ],
    priorityAreas: [
      'Maintain daily broad-spectrum SPF 30+ coverage',
      'Keep evening gentle double cleansing routine',
      'Continue barrier-supportive ceramide hydration',
    ],
    generalRecommendations: [
      'Gentle non-stripping foaming or jelly cleanser',
      'Lightweight hydrating serum (Hyaluronic Acid or Glycerin)',
      'Ceramide-rich barrier repair moisturizer',
      'Broad-spectrum mineral or hybrid sunscreen',
    ],
    thingsToMonitor: [
      'Any sudden shifts in cheek dryness during climate or temperature changes',
      'Consistency of morning sunscreen application around hairline and neck',
    ],
    professionalCareNotice:
      'This analysis describes visible characteristics in your photo and is not a medical diagnosis. If you have persistent, painful, rapidly changing, bleeding, or concerning skin changes, consider consulting a qualified healthcare professional or dermatologist.',
    notes: 'Feeling great about routine consistency. Skin feels very supple today.',
    isNaturalCheck: true,
    saved: true,
  },
  {
    id: 'analysis-day14',
    timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
    dateLabel: 'Day 14 Progress Check',
    imageUri: SAMPLE_PORTRAITS.day14,
    angle: 'front',
    photoQuality: {
      status: 'good',
      notes: ['Good neutral lighting', 'Neutral expression', 'Face well centered'],
      blurScore: 92,
      lightingScore: 90,
      distanceScore: 91,
      angleScore: 94,
    },
    observations: [
      {
        category: 'T-Zone Shine',
        observation: 'Mild shine visible on central forehead and nose.',
        severity_level: 'mild',
        confidence: 0.86,
        evidence_description: 'Visible light reflections indicate active sebum production.',
      },
      {
        category: 'Visible Redness',
        observation: 'Slight redness across right cheek area.',
        severity_level: 'mild',
        confidence: 0.82,
        evidence_description: 'Soft pinkish undertone present under consistent illumination.',
      },
      {
        category: 'Surface Texture',
        observation: 'Noticeable smoothing compared to Day 1 photo.',
        severity_level: 'not_applicable',
        confidence: 0.88,
        evidence_description: 'Skin surface appears well-hydrated.',
      },
    ],
    goalObservations: [
      'Texture: Clear visible refinement in surface regularity.',
      'Oiliness: Moderate improvements over initial week.',
    ],
    priorityAreas: ['Gentle cleansing', 'Barrier hydration', 'Sunscreen'],
    generalRecommendations: ['Continue current moisturizer', 'Avoid over-exfoliation'],
    thingsToMonitor: ['Dry patches after long work hours'],
    professionalCareNotice:
      'This analysis describes visible characteristics in your photo and is not a medical diagnosis.',
    notes: 'Sticking to 4-step morning routine.',
    isNaturalCheck: true,
    saved: true,
  },
  {
    id: 'analysis-day7',
    timestamp: new Date(Date.now() - 11 * 86400000).toISOString(),
    dateLabel: 'Day 7 First Milestone',
    imageUri: SAMPLE_PORTRAITS.day7,
    angle: 'front',
    photoQuality: {
      status: 'acceptable',
      notes: ['Slightly warm indoor lighting', 'Steady positioning', 'Good sharpness'],
      blurScore: 88,
      lightingScore: 82,
      distanceScore: 89,
      angleScore: 90,
    },
    observations: [
      {
        category: 'T-Zone Shine',
        observation: 'Moderate shine in central T-zone area.',
        severity_level: 'moderate',
        confidence: 0.85,
        evidence_description: 'Pronounced highlights on forehead and nose bridge.',
      },
      {
        category: 'Visible Redness',
        observation: 'Moderate redness visible on mid-cheek.',
        severity_level: 'moderate',
        confidence: 0.85,
        evidence_description: 'Pinkish blush evident under warm light.',
      },
    ],
    goalObservations: ['Initial baseline observations logged for 30-day program.'],
    priorityAreas: ['Introduce gentle cleansing technique', 'Hydrate thoroughly before bed'],
    generalRecommendations: ['Avoid harsh scrubs', 'Use lukewarm water for face rinsing'],
    thingsToMonitor: ['Reaction to newly introduced SPF lotion'],
    professionalCareNotice:
      'This analysis describes visible characteristics in your photo and is not a medical diagnosis.',
    notes: 'Switched from hot water to lukewarm cleansing as recommended.',
    isNaturalCheck: true,
    saved: true,
  },
  {
    id: 'analysis-day1',
    timestamp: new Date(Date.now() - 18 * 86400000).toISOString(),
    dateLabel: 'Day 1 Baseline Check',
    imageUri: SAMPLE_PORTRAITS.day1,
    angle: 'front',
    photoQuality: {
      status: 'good',
      notes: ['Clean lens', 'Direct lighting', 'Natural baseline photo'],
      blurScore: 90,
      lightingScore: 88,
      distanceScore: 92,
      angleScore: 92,
    },
    observations: [
      {
        category: 'T-Zone Shine',
        observation: 'Prominent shine across forehead and nose.',
        severity_level: 'moderate',
        confidence: 0.88,
        evidence_description: 'Strong specular highlights across T-zone.',
      },
      {
        category: 'Visible Redness',
        observation: 'Localized redness patch on right cheek.',
        severity_level: 'moderate',
        confidence: 0.87,
        evidence_description: 'Distinct pink area visible beside nasal fold.',
      },
      {
        category: 'Surface Texture',
        observation: 'Uneven-looking visual texture on cheeks.',
        severity_level: 'mild',
        confidence: 0.83,
        evidence_description: 'Micro-shadowing from uneven surface under direct angle.',
      },
    ],
    goalObservations: ['Baseline capture created. Ready to track 30-day skincare journey.'],
    priorityAreas: ['Gentle cleansing consistency', 'Daily hydration', 'Establish baseline routine'],
    generalRecommendations: ['Start with gentle non-comedogenic essentials', 'Daily SPF 30+'],
    thingsToMonitor: ['Dryness or oil balance changes over next 2 weeks'],
    professionalCareNotice:
      'This analysis describes visible characteristics in your photo and is not a medical diagnosis.',
    notes: 'Started the 30-day skin consistency program!',
    isNaturalCheck: true,
    saved: true,
  },
];

export const SKIN_JOURNEYS: SkinJourney[] = [
  {
    id: 'journey-30',
    title: '30-Day Skin Journal & Consistency',
    description: 'Track visible changes, build automatic morning & evening routines, and capture weekly milestone comparisons.',
    totalDays: 30,
    currentDay: 18,
    focusGoal: 'texture',
    streakDays: 18,
    milestonesCompleted: 3,
  },
  {
    id: 'journey-7',
    title: '7-Day Skin Check Reset',
    description: 'Master photo lighting consistency, clean lens technique, and streamline essential steps.',
    totalDays: 7,
    currentDay: 7,
    focusGoal: 'consistency',
    streakDays: 7,
    milestonesCompleted: 1,
  },
  {
    id: 'journey-14',
    title: '14-Day Routine Builder',
    description: 'Establish mindful morning and evening habits with interactive step timers.',
    totalDays: 14,
    currentDay: 5,
    focusGoal: 'oiliness',
    streakDays: 5,
    milestonesCompleted: 1,
  },
  {
    id: 'journey-60',
    title: '60-Day Deep Transformation',
    description: 'Long-term photographic journal with smart photo matching and ingredient layer optimization.',
    totalDays: 60,
    currentDay: 12,
    focusGoal: 'blemishes',
    streakDays: 12,
    milestonesCompleted: 2,
  },
];

export const MORNING_ROUTINE: RoutineStep[] = [
  {
    id: 'm-1',
    title: '1. Gentle Cleansing',
    category: 'cleanse',
    instruction: 'Wash with lukewarm water and a gentle hydrating cleanser for 45-60 seconds in soft circular motions.',
    tip: 'Avoid hot water which strips natural barrier lipids. Pat gently dry with a clean towel.',
    durationSeconds: 60,
    completed: true,
    skipped: false,
  },
  {
    id: 'm-2',
    title: '2. Hydration & Essence',
    category: 'hydrate',
    instruction: 'Apply hydrating toner or Hyaluronic Acid serum onto slightly damp skin to lock in moisture.',
    tip: 'Applying humectants to damp skin boosts moisture retention and plumping effect.',
    durationSeconds: 30,
    completed: true,
    skipped: false,
  },
  {
    id: 'm-3',
    title: '3. Barrier Moisturizer',
    category: 'moisturize',
    instruction: 'Dispense a nickel-sized amount of moisturizer and gently smooth upwards from neck to forehead.',
    tip: 'Moisturizers with ceramides seal hydration into the stratum corneum.',
    durationSeconds: 45,
    completed: false,
    skipped: false,
  },
  {
    id: 'm-4',
    title: '4. Sun Protection (SPF 30+)',
    category: 'spf',
    instruction: 'Generously apply 2 finger-lengths of broad-spectrum sunscreen to face, ears, and neck.',
    tip: 'Apply 15 minutes before stepping outside. Never skip around hairline or eye perimeter.',
    durationSeconds: 60,
    completed: false,
    skipped: false,
  },
];

export const EVENING_ROUTINE: RoutineStep[] = [
  {
    id: 'e-1',
    title: '1. Double Cleanse / Melt Makeup & SPF',
    category: 'cleanse',
    instruction: 'Use an oil cleanser or micellar water to dissolve sunscreen and environmental debris, followed by water cleanser.',
    tip: 'Dissolves stubborn SPF filters without friction or tugging on skin.',
    durationSeconds: 60,
    completed: false,
    skipped: false,
  },
  {
    id: 'e-2',
    title: '2. Targeted Skincare / Gentle Care',
    category: 'treatment',
    instruction: 'Apply your chosen evening active serum (e.g. Niacinamide, peptide, or gentle barrier soothing ampoule).',
    tip: 'Introduce new actives one at a time to monitor skin comfort.',
    durationSeconds: 45,
    completed: false,
    skipped: false,
  },
  {
    id: 'e-3',
    title: '3. Restorative Night Moisturizer',
    category: 'moisturize',
    instruction: 'Lock in restorative hydration with a rich ceramide cream or nourishing sleeping cream.',
    tip: 'Supports overnight natural epidermal recovery while you sleep.',
    durationSeconds: 45,
    completed: false,
    skipped: false,
  },
];

export const INGREDIENT_LIBRARY: Ingredient[] = [
  {
    id: 'ing-1',
    name: 'Hyaluronic Acid',
    category: 'Humectant',
    generalFunction: 'Attracts and binds water molecules up to 1,000x its weight in the superficial skin layers.',
    commonBenefits: ['Immediate plumped appearance', 'Deep hydration', 'Softens fine surface dryness lines'],
    safetyConsiderations: 'Highly gentle and universally tolerated. Apply to damp skin in dry environments.',
    bestPairedWith: 'Ceramides, Squalane, Glycerin',
    cautionWith: 'High-strength acids if formulation is pH-dependent',
  },
  {
    id: 'ing-2',
    name: 'Ceramides (NP, AP, EOP)',
    category: 'Emollient',
    generalFunction: 'Essential lipids naturally constituting ~50% of the epidermal skin barrier matrix.',
    commonBenefits: ['Restores compromised barrier', 'Reduces trans-epidermal water loss', 'Calms visible irritation'],
    safetyConsiderations: 'Bio-identical lipid matrix. Exceptionally safe and calming for all skin types.',
    bestPairedWith: 'Cholesterol, Fatty Acids, Hyaluronic Acid',
    cautionWith: 'None — highly compatible with all active steps',
  },
  {
    id: 'ing-3',
    name: 'Niacinamide (Vitamin B3)',
    category: 'Antioxidant',
    generalFunction: 'Multi-functional water-soluble vitamin supporting lipid production and tone uniformity.',
    commonBenefits: ['Balances visible sebum appearance', 'Minimizes pore appearance', 'Soothes visible redness'],
    safetyConsiderations: 'Concentrations of 2-5% are optimal. High concentrations (10%+) may cause temporary flushing.',
    bestPairedWith: 'Zinc, Hyaluronic Acid, Centella Asiatica',
    cautionWith: 'Avoid layering simultaneously with pure L-Ascorbic Acid if skin is sensitive',
  },
  {
    id: 'ing-4',
    name: 'Squalane',
    category: 'Emollient',
    generalFunction: 'Lightweight hydrogenated lipid mimicking human sebum without pore-clogging tendency.',
    commonBenefits: ['Non-greasy nourishment', 'Softens dry skin texture', 'Protects against moisture loss'],
    safetyConsiderations: 'Extremely stable, non-comedogenic, and suitable even for oily or blemish-prone skin.',
    bestPairedWith: 'Retinoids, Hyaluronic Acid, Botanical oils',
    cautionWith: 'None',
  },
  {
    id: 'ing-5',
    name: 'Zinc Oxide & Titanium Dioxide',
    category: 'Sunscreen',
    generalFunction: 'Mineral UV filters providing broad-spectrum physical protection against UVA & UVB rays.',
    commonBenefits: ['Reflects and absorbs UV radiation', 'Calming on red or sensitive skin', 'Photostable'],
    safetyConsiderations: 'Non-irritating physical filter. Ensure adequate cleansing in the evening to prevent residue.',
    bestPairedWith: 'Antioxidants (Vitamin E), Iron Oxides',
    cautionWith: 'Ensure uniform application across all exposed facial zones',
  },
  {
    id: 'ing-6',
    name: 'Centella Asiatica (Cica / Madecassoside)',
    category: 'Antioxidant',
    generalFunction: 'Traditional medicinal herb renowned for calming visible inflammation and barrier repair.',
    commonBenefits: ['Accelerates recovery', 'Soothes red or sensitized areas', 'Strengthens micro-circulation'],
    safetyConsiderations: 'Very mild and comforting. Ideal after environmental stress or sun exposure.',
    bestPairedWith: 'Ceramides, Panthenol, Hyaluronic Acid',
    cautionWith: 'None',
  },
  {
    id: 'ing-7',
    name: 'Salicylic Acid (BHA)',
    category: 'Exfoliant',
    generalFunction: 'Oil-soluble beta hydroxy acid that penetrates pores to dissolve sebum build-up.',
    commonBenefits: ['Clears congested pores', 'Smoothes blemish-prone areas', 'Reduces blackhead visibility'],
    safetyConsiderations: 'Can cause dryness if overused. Limit to 2-3 times per week. Always use SPF.',
    bestPairedWith: 'Hydrating toners, Niacinamide, Gentle cleansers',
    cautionWith: 'Avoid combining in same routine with Retinol or strong AHAs (Glycolic Acid)',
  },
];

const KEYS = {
  USER: 'aura_skin_user_v1',
  ANALYSES: 'aura_skin_analyses_v1',
  JOURNEYS: 'aura_skin_journeys_v1',
  MORNING_ROUTINE: 'aura_skin_morning_routine_v1',
  EVENING_ROUTINE: 'aura_skin_evening_routine_v1',
};

export const loadUserProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(KEYS.USER);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading user profile:', e);
  }
  return INITIAL_USER;
};

export const saveUserProfile = (profile: UserProfile) => {
  try {
    localStorage.setItem(KEYS.USER, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving user profile:', e);
  }
};

export const loadAnalyses = (): SkinAnalysis[] => {
  try {
    const data = localStorage.getItem(KEYS.ANALYSES);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading analyses:', e);
  }
  return INITIAL_ANALYSES;
};

export const saveAnalyses = (analyses: SkinAnalysis[]) => {
  try {
    localStorage.setItem(KEYS.ANALYSES, JSON.stringify(analyses));
  } catch (e) {
    console.error('Error saving analyses:', e);
  }
};

export const loadMorningRoutine = (): RoutineStep[] => {
  try {
    const data = localStorage.getItem(KEYS.MORNING_ROUTINE);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading morning routine:', e);
  }
  return MORNING_ROUTINE;
};

export const saveMorningRoutine = (steps: RoutineStep[]) => {
  try {
    localStorage.setItem(KEYS.MORNING_ROUTINE, JSON.stringify(steps));
  } catch (e) {
    console.error('Error saving morning routine:', e);
  }
};

export const loadEveningRoutine = (): RoutineStep[] => {
  try {
    const data = localStorage.getItem(KEYS.EVENING_ROUTINE);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading evening routine:', e);
  }
  return EVENING_ROUTINE;
};

export const saveEveningRoutine = (steps: RoutineStep[]) => {
  try {
    localStorage.setItem(KEYS.EVENING_ROUTINE, JSON.stringify(steps));
  } catch (e) {
    console.error('Error saving evening routine:', e);
  }
};
