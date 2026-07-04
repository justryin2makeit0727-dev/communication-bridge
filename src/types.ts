export type CardCategory = 
  | 'daily' 
  | 'emotions' 
  | 'activities' 
  | 'food' 
  | 'social' 
  | 'emergency' 
  | 'favorites' 
  | 'custom';

export type TailwindColor = 
  | 'indigo' 
  | 'emerald' 
  | 'rose' 
  | 'amber' 
  | 'cyan' 
  | 'violet' 
  | 'orange' 
  | 'pink' 
  | 'slate';

export interface PictureCard {
  id: string;
  title: string;
  speechText: string;
  emoji: string;
  category: CardCategory;
  color: TailwindColor;
  isCustom?: boolean;
  isFavorite?: boolean;
  usageCount?: number;
}

export interface CategoryInfo {
  id: CardCategory;
  name: string;
  iconName: string; // Lucide icon identifier
  color: TailwindColor;
  description: string;
  badge: string;
}

export type VoicePreset = 
  | 'Warm Adult' 
  | 'Enthusiastic Child' 
  | 'Calm & Slow' 
  | 'Clear Storyteller' 
  | 'Tech Robot' 
  | 'High Pitch' 
  | 'Custom';

export interface VoiceSettings {
  pitch: number;      // 0.5 to 2.0
  rate: number;       // 0.5 to 1.5
  volume: number;     // 0.1 to 1.0
  voiceURI: string;   // Browser voice URI
  preset: VoicePreset;
  soundFeedback: boolean; // Subtle audio click on card tap
}

export type CardSize = 'small' | 'medium' | 'large';

export type SyncState = 'offline-ready' | 'syncing' | 'synced' | 'error';

export interface SavedPhrase {
  id: string;
  title: string;
  cards: PictureCard[];
  createdAt: number;
}

export interface AppStateBackup {
  version: number;
  cards: PictureCard[];
  savedPhrases: SavedPhrase[];
  voiceSettings: VoiceSettings;
  timestamp: string;
}

export type AgeGroup = 'toddler' | 'child' | 'teen' | 'adult';
export type ProfileRole = 'user' | 'caregiver';

export interface UserProfile {
  id: string;
  name: string;
  avatar: string; // emoji or avatar identifier
  ageGroup: AgeGroup;
  role: ProfileRole;
  voiceSettings: VoiceSettings;
  customCards: PictureCard[];
  assignedCategories: CardCategory[];
  stats: {
    wordsSpoken: number;
    gameScore: number;
    streakDays: number;
    lastActive: number;
    starsEarned: number;
  };
  isDefault?: boolean;
}

export interface CommunicationLog {
  id: string;
  profileId: string;
  profileName: string;
  text: string;
  timestamp: number;
  cardCount: number;
  category?: string;
  type: 'card-tap' | 'sentence-speak' | 'game-success';
}

export type GameMode = 'match-word' | 'listen-find' | 'category-sort';

export interface GameAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}

export interface SubscriptionStatus {
  plan: 'free' | 'free-trial' | 'lifetime';
  trialStartedAt?: number;
  trialEndsAt?: number;
  isUnlocked: boolean;
}

