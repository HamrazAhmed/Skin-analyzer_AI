import { SkinAnalysis, PhotoQuality, Observation, SkinGoal } from '../types';

export const analyzeSkinPhoto = async (
  imageDataUrl: string,
  angle: 'front' | 'left' | 'right' = 'front',
  userGoals: SkinGoal[] = ['texture', 'oiliness', 'sun_protection'],
  isNaturalCheck: boolean = true
): Promise<SkinAnalysis> => {
  // Simulate structured analysis pipeline with realistic evaluation
  // Quality Check -> Feature extraction -> Non-diagnostic structured JSON synthesis
  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Compute mock image quality heuristics
  const photoQuality: PhotoQuality = {
    status: 'good',
    notes: [
      'Balanced ambient illumination detected',
      'No motion blur; sharp edge contrast',
      'Subject facial area properly centered',
    ],
    blurScore: Math.floor(88 + Math.random() * 10),
    lightingScore: Math.floor(85 + Math.random() * 12),
    distanceScore: Math.floor(90 + Math.random() * 8),
    angleScore: Math.floor(92 + Math.random() * 6),
  };

  const observations: Observation[] = [
    {
      category: 'T-Zone Shine & Oiliness',
      observation: 'Moderate visible light reflection observed across forehead and nasal ridge.',
      severity_level: 'mild',
      confidence: 0.88,
      evidence_description: 'Specular sheen shows active hydration with slight excess sebum around central T-zone.',
    },
    {
      category: 'Visible Redness',
      observation: 'Subtle localized pinkish undertones near mid-cheek area.',
      severity_level: 'mild',
      confidence: 0.82,
      evidence_description: 'Faint tone variation visible under standard lighting; surface appears calm.',
    },
    {
      category: 'Surface Texture',
      observation: 'Generally smooth visual surface with minor micro-texture around nasal wings.',
      severity_level: 'mild',
      confidence: 0.9,
      evidence_description: 'Uniform light diffusion across cheekbones indicates consistent epidermal hydration.',
    },
    {
      category: 'Pore Appearance',
      observation: 'Pores visibly clear and characteristic of normal skin surface structure.',
      severity_level: 'not_applicable',
      confidence: 0.86,
      evidence_description: 'No prominent congestion or dark follicular plugs observed.',
    },
  ];

  const goalObservations: string[] = userGoals.map((goal) => {
    switch (goal) {
      case 'texture':
        return 'Texture Goal: Surface regularity remains high; continue gentle non-physical exfoliation.';
      case 'oiliness':
        return 'Oiliness Goal: Mild shine detected; Niacinamide or light gel hydrator recommended.';
      case 'sun_protection':
        return 'SPF Goal: Skin tone uniformity supports consistent daily UV defense.';
      case 'blemishes':
        return 'Blemishes Goal: No prominent active blemish clusters visible in analyzed zone.';
      case 'dryness':
        return 'Dryness Goal: Skin appears plump and well-moisturized with zero visible flaking.';
      case 'uneven_tone':
        return 'Tone Goal: Overall tone appears balanced and healthy with subtle natural variation.';
      default:
        return 'Consistency Goal: Regular check-in logged to progress timeline.';
    }
  });

  const priorityAreas = [
    'Apply broad-spectrum SPF 30+ generously every morning',
    'Maintain barrier-supporting ceramide moisturizing',
    'Cleanse thoroughly in evening to remove sunscreen and environmental particles',
  ];

  const generalRecommendations = [
    'Use gentle non-stripping cleanser twice daily',
    'Incorporate humectants (Glycerin, Hyaluronic Acid) on damp skin',
    'Follow with lightweight emollient cream to lock in moisture',
    'Avoid touching face throughout the day to prevent friction',
  ];

  const thingsToMonitor = [
    'Visible shine shifts during warmer weather or after workouts',
    'Any dryness or sensitivity when introducing new skincare products',
  ];

  const professionalCareNotice =
    'This analysis describes visible characteristics in your photo and is not a medical diagnosis. If you have persistent, painful, rapidly changing, bleeding, or concerning skin changes, consider consulting a qualified healthcare professional or dermatologist.';

  return {
    id: `analysis-${Date.now()}`,
    timestamp: now.toISOString(),
    dateLabel,
    imageUri: imageDataUrl,
    angle,
    photoQuality,
    observations,
    goalObservations,
    priorityAreas,
    generalRecommendations,
    thingsToMonitor,
    professionalCareNotice,
    notes: 'Captured via AI Skin Analyzer',
    isNaturalCheck,
    saved: true,
  };
};
