export interface EraPreset {
  id: string;
  name: string;
  yearRange: string;
  location: string;
  category: "Ancient" | "Medieval" | "Renaissance" | "Industrial & 20th Century" | "Sci-Fi & Future" | "Custom";
  tagline: string;
  description: string;
  defaultRole: string;
  availableRoles: string[];
  defaultPrompt: string;
  costumeDetails: string;
  historicalFact: string;
  colorTheme: {
    accent: string;
    badgeBg: string;
    border: string;
  };
  sampleThumbnail?: string;
}

export interface BiometricAnalysis {
  detectedExpression: string;
  estimatedEraVibe: string;
  biometricNotes: string[];
  humorousChrononautRank: string;
  passportNotes: string;
  temporalAnomalyWarning: string;
  bestEraMatches: {
    eraId: string;
    eraName: string;
    matchPercentage: number;
    reason: string;
    suggestedRole?: string;
  }[];
}

export interface TimeTravelItem {
  id: string;
  timestamp: number;
  originalImage: string;
  transformedImage: string;
  eraId: string;
  eraName: string;
  yearRange: string;
  location: string;
  role: string;
  prompt: string;
  stylePreset: string;
  historicalFact: string;
  activeFilter?: string;
  editHistory?: {
    prompt: string;
    imageUrl: string;
    timestamp: number;
  }[];
}

export interface PhotoStripTemplate {
  id: string;
  name: string;
  background: string;
  textColor: string;
  borderColor: string;
  fontFamily: string;
  frameStyle: "classic" | "vintage-film" | "cyber" | "polaroid" | "victorian";
}

export type AppView = "booth" | "result" | "strip-builder" | "gallery";
