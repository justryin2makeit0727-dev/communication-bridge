import { 
  PictureCard, SavedPhrase, VoiceSettings, AppStateBackup, SyncState,
  UserProfile, CommunicationLog, SubscriptionStatus, GameAchievement, CardCategory
} from '../types';
import { DEFAULT_CARDS } from '../data/defaultCards';
import { DEFAULT_VOICE_SETTINGS } from './speech';

const STORAGE_KEYS = {
  CUSTOM_CARDS: 'aac_custom_cards_v2',
  CARD_OVERRIDES: 'aac_card_overrides_v2', // stores favorites and usage count
  SAVED_PHRASES: 'aac_saved_phrases_v2',
  VOICE_SETTINGS: 'aac_voice_settings_v2',
  CARD_SIZE: 'aac_card_size_v2',
  QUICK_SPEECH: 'aac_quick_speech_v2',
  CLOUD_SYNC_ID: 'aac_cloud_sync_id_v2',
  PROFILES: 'aac_user_profiles_v1',
  ACTIVE_PROFILE_ID: 'aac_active_profile_id_v1',
  COMMUNICATION_LOGS: 'aac_comm_logs_v1',
  SUBSCRIPTION: 'aac_subscription_v1',
  GAME_ACHIEVEMENTS: 'aac_game_achievements_v1'
};


export function loadAllCards(): PictureCard[] {
  try {
    const customJson = localStorage.getItem(STORAGE_KEYS.CUSTOM_CARDS);
    const customCards: PictureCard[] = customJson ? JSON.parse(customJson) : [];

    const overridesJson = localStorage.getItem(STORAGE_KEYS.CARD_OVERRIDES);
    const overrides: Record<string, Partial<PictureCard>> = overridesJson ? JSON.parse(overridesJson) : {};

    const combined = [...DEFAULT_CARDS, ...customCards];
    return combined.map(card => ({
      ...card,
      ...(overrides[card.id] || {})
    }));
  } catch (e) {
    console.error('Failed to load cards from storage:', e);
    return DEFAULT_CARDS;
  }
}

export function saveCustomCard(card: PictureCard): PictureCard[] {
  try {
    const customJson = localStorage.getItem(STORAGE_KEYS.CUSTOM_CARDS);
    const customCards: PictureCard[] = customJson ? JSON.parse(customJson) : [];
    
    const existingIdx = customCards.findIndex(c => c.id === card.id);
    if (existingIdx >= 0) {
      customCards[existingIdx] = card;
    } else {
      customCards.push(card);
    }
    
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CARDS, JSON.stringify(customCards));
    return loadAllCards();
  } catch (e) {
    console.error('Failed to save custom card:', e);
    return loadAllCards();
  }
}

export function deleteCustomCard(cardId: PictureCard['id']): PictureCard[] {
  try {
    const customJson = localStorage.getItem(STORAGE_KEYS.CUSTOM_CARDS);
    let customCards: PictureCard[] = customJson ? JSON.parse(customJson) : [];
    customCards = customCards.filter(c => c.id !== cardId);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CARDS, JSON.stringify(customCards));
    return loadAllCards();
  } catch (e) {
    console.error('Failed to delete card:', e);
    return loadAllCards();
  }
}

export function toggleFavoriteCard(cardId: string): PictureCard[] {
  try {
    const overridesJson = localStorage.getItem(STORAGE_KEYS.CARD_OVERRIDES);
    const overrides: Record<string, Partial<PictureCard>> = overridesJson ? JSON.parse(overridesJson) : {};
    
    const currentFav = overrides[cardId]?.isFavorite ?? false;
    overrides[cardId] = { ...(overrides[cardId] || {}), isFavorite: !currentFav };
    
    localStorage.setItem(STORAGE_KEYS.CARD_OVERRIDES, JSON.stringify(overrides));
    return loadAllCards();
  } catch (e) {
    console.error('Failed to toggle favorite:', e);
    return loadAllCards();
  }
}

export function incrementCardUsage(cardId: string): PictureCard[] {
  try {
    const overridesJson = localStorage.getItem(STORAGE_KEYS.CARD_OVERRIDES);
    const overrides: Record<string, Partial<PictureCard>> = overridesJson ? JSON.parse(overridesJson) : {};
    
    const currentCount = overrides[cardId]?.usageCount ?? 0;
    overrides[cardId] = { ...(overrides[cardId] || {}), usageCount: currentCount + 1 };
    
    localStorage.setItem(STORAGE_KEYS.CARD_OVERRIDES, JSON.stringify(overrides));
    return loadAllCards();
  } catch (e) {
    return loadAllCards();
  }
}

export function loadSavedPhrases(): SavedPhrase[] {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.SAVED_PHRASES);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
}

export function savePhrase(title: string, cards: PictureCard[]): SavedPhrase[] {
  try {
    const phrases = loadSavedPhrases();
    const newPhrase: SavedPhrase = {
      id: `phrase-${Date.now()}`,
      title: title || cards.map(c => c.title).join(' '),
      cards,
      createdAt: Date.now()
    };
    const updated = [newPhrase, ...phrases];
    localStorage.setItem(STORAGE_KEYS.SAVED_PHRASES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return loadSavedPhrases();
  }
}

export function deleteSavedPhrase(phraseId: string): SavedPhrase[] {
  try {
    const phrases = loadSavedPhrases().filter(p => p.id !== phraseId);
    localStorage.setItem(STORAGE_KEYS.SAVED_PHRASES, JSON.stringify(phrases));
    return phrases;
  } catch (e) {
    return loadSavedPhrases();
  }
}

export function loadVoiceSettings(): VoiceSettings {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.VOICE_SETTINGS);
    return json ? { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(json) } : DEFAULT_VOICE_SETTINGS;
  } catch (e) {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.VOICE_SETTINGS, JSON.stringify(settings));
  } catch (e) {}
}

export function loadUIPreferences() {
  const cardSize = (localStorage.getItem(STORAGE_KEYS.CARD_SIZE) || 'medium') as 'small' | 'medium' | 'large';
  const quickSpeech = localStorage.getItem(STORAGE_KEYS.QUICK_SPEECH) === 'true';
  const cloudSyncId = localStorage.getItem(STORAGE_KEYS.CLOUD_SYNC_ID) || '';
  return { cardSize, quickSpeech, cloudSyncId };
}

export function saveUIPreferences(cardSize: string, quickSpeech: boolean, cloudSyncId?: string) {
  try {
    localStorage.setItem(STORAGE_KEYS.CARD_SIZE, cardSize);
    localStorage.setItem(STORAGE_KEYS.QUICK_SPEECH, String(quickSpeech));
    if (cloudSyncId !== undefined) {
      localStorage.setItem(STORAGE_KEYS.CLOUD_SYNC_ID, cloudSyncId);
    }
  } catch (e) {}
}

export function createBackupJson(): string {
  const backup: AppStateBackup = {
    version: 2,
    cards: loadAllCards().filter(c => c.isCustom || c.isFavorite || (c.usageCount && c.usageCount > 0)),
    savedPhrases: loadSavedPhrases(),
    voiceSettings: loadVoiceSettings(),
    timestamp: new Date().toISOString()
  };
  return JSON.stringify(backup, null, 2);
}

export function restoreBackupJson(jsonString: string): boolean {
  try {
    const data: AppStateBackup = JSON.parse(jsonString);
    if (!data || !data.version) return false;

    if (data.cards && Array.isArray(data.cards)) {
      const customOnly = data.cards.filter(c => c.isCustom || c.id.startsWith('custom-') || c.id.startsWith('ai-'));
      localStorage.setItem(STORAGE_KEYS.CUSTOM_CARDS, JSON.stringify(customOnly));
      
      const overrides: Record<string, Partial<PictureCard>> = {};
      data.cards.forEach(c => {
        if (c.isFavorite || (c.usageCount && c.usageCount > 0)) {
          overrides[c.id] = { isFavorite: c.isFavorite, usageCount: c.usageCount };
        }
      });
      localStorage.setItem(STORAGE_KEYS.CARD_OVERRIDES, JSON.stringify(overrides));
    }

    if (data.savedPhrases && Array.isArray(data.savedPhrases)) {
      localStorage.setItem(STORAGE_KEYS.SAVED_PHRASES, JSON.stringify(data.savedPhrases));
    }

    if (data.voiceSettings) {
      saveVoiceSettings({ ...DEFAULT_VOICE_SETTINGS, ...data.voiceSettings });
    }

    return true;
  } catch (e) {
    console.error('Failed to restore backup:', e);
    return false;
  }
}

// === USER PROFILES STORAGE ===

const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: 'profile-default-child',
    name: 'Leo (Child Profile)',
    avatar: '🧒',
    ageGroup: 'child',
    role: 'user',
    voiceSettings: { ...DEFAULT_VOICE_SETTINGS, pitch: 1.3, rate: 1.0, preset: 'Enthusiastic Child' },
    customCards: [],
    assignedCategories: ['daily', 'food', 'emotions', 'activities', 'social', 'emergency', 'favorites'],
    stats: { wordsSpoken: 42, gameScore: 350, streakDays: 3, lastActive: Date.now(), starsEarned: 15 },
    isDefault: true
  },
  {
    id: 'profile-default-caregiver',
    name: 'Sarah (Caregiver/Teacher)',
    avatar: '👩‍🏫',
    ageGroup: 'adult',
    role: 'caregiver',
    voiceSettings: { ...DEFAULT_VOICE_SETTINGS, pitch: 1.0, rate: 0.95, preset: 'Warm Adult' },
    customCards: [],
    assignedCategories: ['daily', 'food', 'emotions', 'activities', 'social', 'emergency', 'favorites'],
    stats: { wordsSpoken: 120, gameScore: 800, streakDays: 5, lastActive: Date.now() - 3600000, starsEarned: 40 },
    isDefault: true
  }
];

export function loadProfiles(): UserProfile[] {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.PROFILES);
    if (!json) return DEFAULT_PROFILES;
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PROFILES;
  } catch (e) {
    return DEFAULT_PROFILES;
  }
}

export function saveProfile(profile: UserProfile): UserProfile[] {
  try {
    const profiles = loadProfiles();
    const idx = profiles.findIndex(p => p.id === profile.id);
    if (idx >= 0) {
      profiles[idx] = { ...profile, stats: { ...profile.stats, lastActive: Date.now() } };
    } else {
      profiles.push({ ...profile, stats: { ...profile.stats, lastActive: Date.now() } });
    }
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    return profiles;
  } catch (e) {
    return loadProfiles();
  }
}

export function deleteProfile(profileId: string): UserProfile[] {
  try {
    let profiles = loadProfiles().filter(p => p.id !== profileId);
    if (profiles.length === 0) profiles = DEFAULT_PROFILES;
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    return profiles;
  } catch (e) {
    return loadProfiles();
  }
}

export function getActiveProfileId(): string {
  try {
    const id = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    const profiles = loadProfiles();
    if (id && profiles.some(p => p.id === id)) return id;
    return profiles[0].id;
  } catch (e) {
    return DEFAULT_PROFILES[0].id;
  }
}

export function setActiveProfileId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, id);
  } catch (e) {}
}

// === COMMUNICATION LOGS STORAGE ===

export function loadCommunicationLogs(): CommunicationLog[] {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.COMMUNICATION_LOGS);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
}

export function logCommunicationEvent(
  profileId: string, 
  profileName: string, 
  text: string, 
  cardCount: number, 
  type: 'card-tap' | 'sentence-speak' | 'game-success',
  category?: string
): CommunicationLog[] {
  try {
    const logs = loadCommunicationLogs();
    const newLog: CommunicationLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      profileId,
      profileName,
      text,
      timestamp: Date.now(),
      cardCount,
      category,
      type
    };
    const updated = [newLog, ...logs].slice(0, 500); // keep max 500 logs
    localStorage.setItem(STORAGE_KEYS.COMMUNICATION_LOGS, JSON.stringify(updated));

    // Update profile stats
    const profiles = loadProfiles();
    const profileIdx = profiles.findIndex(p => p.id === profileId);
    if (profileIdx >= 0) {
      profiles[profileIdx].stats.wordsSpoken += cardCount;
      profiles[profileIdx].stats.lastActive = Date.now();
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    }

    return updated;
  } catch (e) {
    return loadCommunicationLogs();
  }
}

export function clearCommunicationLogs(): CommunicationLog[] {
  try {
    localStorage.removeItem(STORAGE_KEYS.COMMUNICATION_LOGS);
    return [];
  } catch (e) {
    return [];
  }
}

// === SUBSCRIPTION & TRIAL STORAGE ===

const DEFAULT_SUBSCRIPTION: SubscriptionStatus = {
  plan: 'free',
  isUnlocked: false
};

export function loadSubscription(): SubscriptionStatus {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTION);
    if (!json) return DEFAULT_SUBSCRIPTION;
    const sub: SubscriptionStatus = JSON.parse(json);
    
    // Check if free trial has expired
    if (sub.plan === 'free-trial' && sub.trialEndsAt && Date.now() > sub.trialEndsAt) {
      const expiredSub: SubscriptionStatus = { ...sub, plan: 'free', isUnlocked: false };
      localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(expiredSub));
      return expiredSub;
    }
    return sub;
  } catch (e) {
    return DEFAULT_SUBSCRIPTION;
  }
}

export function startFreeTrial(): SubscriptionStatus {
  const sub: SubscriptionStatus = {
    plan: 'free-trial',
    trialStartedAt: Date.now(),
    trialEndsAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
    isUnlocked: true
  };
  try {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(sub));
  } catch (e) {}
  return sub;
}

export function upgradeToLifetime(): SubscriptionStatus {
  const sub: SubscriptionStatus = {
    plan: 'lifetime',
    isUnlocked: true
  };
  try {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(sub));
  } catch (e) {}
  return sub;
}

export function extendFreeTrialByOneMonth(): SubscriptionStatus {
  const current = loadSubscription();
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  
  const baseEnd = (current.plan === 'free-trial' && current.trialEndsAt && current.trialEndsAt > now)
    ? current.trialEndsAt
    : now;

  const sub: SubscriptionStatus = {
    plan: 'free-trial',
    trialStartedAt: current.trialStartedAt || now,
    trialEndsAt: baseEnd + thirtyDaysMs,
    isUnlocked: true
  };
  try {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(sub));
  } catch (e) {}
  return sub;
}

// === GAME ACHIEVEMENTS STORAGE ===

const DEFAULT_ACHIEVEMENTS: GameAchievement[] = [
  { id: 'first_word', title: 'First Steps', description: 'Speak your first word card', icon: '🌟', unlocked: false, progress: 0, maxProgress: 1 },
  { id: 'sentence_builder', title: 'Sentence Builder', description: 'Construct and speak 10 full sentences', icon: '💬', unlocked: false, progress: 0, maxProgress: 10 },
  { id: 'vocab_master', title: 'Vocabulary Explorer', description: 'Use 25 different communication cards', icon: '📚', unlocked: false, progress: 0, maxProgress: 25 },
  { id: 'game_champ', title: 'Game Champion', description: 'Score 500 points in learning games', icon: '🏆', unlocked: false, progress: 0, maxProgress: 500 },
  { id: 'streak_3', title: '3-Day Streak', description: 'Use Communication Bridge 3 days in a row', icon: '🔥', unlocked: false, progress: 0, maxProgress: 3 },
  { id: 'custom_creator', title: 'Custom Creator', description: 'Create your first custom AI card', icon: '🎨', unlocked: false, progress: 0, maxProgress: 1 }
];

export function loadAchievements(): GameAchievement[] {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.GAME_ACHIEVEMENTS);
    return json ? JSON.parse(json) : DEFAULT_ACHIEVEMENTS;
  } catch (e) {
    return DEFAULT_ACHIEVEMENTS;
  }
}

export function updateAchievementProgress(id: string, amountToAdd: number): GameAchievement[] {
  try {
    const list = loadAchievements();
    const idx = list.findIndex(a => a.id === id);
    if (idx >= 0 && !list[idx].unlocked) {
      list[idx].progress = Math.min(list[idx].maxProgress, list[idx].progress + amountToAdd);
      if (list[idx].progress >= list[idx].maxProgress) {
        list[idx].unlocked = true;
      }
      localStorage.setItem(STORAGE_KEYS.GAME_ACHIEVEMENTS, JSON.stringify(list));
    }
    return list;
  } catch (e) {
    return loadAchievements();
  }
}

