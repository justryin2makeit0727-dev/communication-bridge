/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, Star, Trash2, Plus, Sparkles, AlertCircle, Heart, BookmarkCheck } from 'lucide-react';

import { CardCategory, CardSize, PictureCard, SavedPhrase, SubscriptionStatus, SyncState, UserProfile, VoiceSettings } from './types';
import { Navbar } from './components/Navbar';
import { SentenceBar } from './components/SentenceBar';
import { CategoryTabs } from './components/CategoryTabs';
import { CardGrid } from './components/CardGrid';
import { CreateCardModal } from './components/CreateCardModal';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { SyncModal } from './components/SyncModal';
import { PremiumModal } from './components/PremiumModal';
import { ProfileModal } from './components/ProfileModal';
import { CaregiverDashboardModal } from './components/CaregiverDashboardModal';
import { LearningGamesModal } from './components/LearningGamesModal';

import { 
  loadAllCards, saveCustomCard, deleteCustomCard, toggleFavoriteCard, 
  incrementCardUsage, loadVoiceSettings, saveVoiceSettings, 
  loadUIPreferences, saveUIPreferences, loadSavedPhrases, 
  savePhrase, deleteSavedPhrase, loadProfiles, saveProfile, 
  getActiveProfileId, setActiveProfileId, logCommunicationEvent, 
  loadSubscription, updateAchievementProgress 
} from './utils/storage';
import { speakText, playTapSound } from './utils/speech';

export default function App() {
  // Main state
  const [allCards, setAllCards] = useState<PictureCard[]>([]);
  const [sentence, setSentence] = useState<PictureCard[]>([]);
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>([]);
  const [activeCategory, setActiveCategory] = useState<CardCategory | 'all'>('daily');
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI Preferences
  const [cardSize, setCardSize] = useState<CardSize>('medium');
  const [quickSpeechMode, setQuickSpeechMode] = useState(false);
  const [cloudSyncId, setCloudSyncId] = useState('');
  const [syncState, setSyncState] = useState<SyncState>('offline-ready');

  // Voice Settings
  const [voiceSettings, setVoiceSettingsState] = useState<VoiceSettings>(loadVoiceSettings());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highlightedWordIdx, setHighlightedWordIdx] = useState<number | null>(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [showSavedPhrasesDrawer, setShowSavedPhrasesDrawer] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCaregiverModalOpen, setIsCaregiverModalOpen] = useState(false);
  const [isLearningGamesOpen, setIsLearningGamesOpen] = useState(false);

  // Profiles, Subscription & Achievements state
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfileId, setActiveProfileIdState] = useState<string>('');
  const [subscription, setSubscription] = useState<SubscriptionStatus>({ plan: 'free', isUnlocked: false });

  // Load initial data on mount
  useEffect(() => {
    setAllCards(loadAllCards());
    setSavedPhrases(loadSavedPhrases());
    const prefs = loadUIPreferences();
    setCardSize(prefs.cardSize);
    setQuickSpeechMode(prefs.quickSpeech);
    setCloudSyncId(prefs.cloudSyncId);
    if (prefs.cloudSyncId) {
      setSyncState('synced');
    }
    const loadedProfiles = loadProfiles();
    setProfiles(loadedProfiles);
    const activeId = getActiveProfileId();
    setActiveProfileIdState(activeId);
    setSubscription(loadSubscription());
  }, []);

  const activeProfile = useMemo(() => {
    return profiles.find(p => p.id === activeProfileId) || profiles[0];
  }, [profiles, activeProfileId]);

  // When active profile switches, apply their preferred voice settings
  useEffect(() => {
    if (activeProfile?.voiceSettings) {
      setVoiceSettingsState(activeProfile.voiceSettings);
    }
  }, [activeProfileId]);

  // Save UI prefs whenever they change
  useEffect(() => {
    saveUIPreferences(cardSize, quickSpeechMode, cloudSyncId);
  }, [cardSize, quickSpeechMode, cloudSyncId]);

  // Update voice settings & save
  const handleUpdateVoiceSettings = (newSettings: VoiceSettings) => {
    setVoiceSettingsState(newSettings);
    saveVoiceSettings(newSettings);
  };

  // Trigger audio feedback if enabled
  const triggerAudioFeedback = (freq = 520) => {
    if (voiceSettings.soundFeedback) {
      playTapSound(freq, 'sine', 0.05);
    }
  };

  // Card click handler (depends on quick speech toggle)
  const handleCardClick = (card: PictureCard) => {
    triggerAudioFeedback(580);
    // Increment usage count
    setAllCards(incrementCardUsage(card.id));

    if (activeProfile) {
      logCommunicationEvent(activeProfile.id, activeProfile.name, card.speechText || card.title, 1, 'card-tap', card.category);
      updateAchievementProgress('first_word', 1);
      updateAchievementProgress('vocab_master', 1);
      const updatedProfile: UserProfile = {
        ...activeProfile,
        stats: {
          ...activeProfile.stats,
          wordsSpoken: (activeProfile.stats.wordsSpoken || 0) + 1
        }
      };
      saveProfile(updatedProfile);
      setProfiles(prev => prev.map(p => p.id === updatedProfile.id ? updatedProfile : p));
    }

    if (quickSpeechMode) {
      // Speak immediately
      speakText(
        card.speechText || card.title,
        voiceSettings,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    } else {
      // Add to sentence builder
      setSentence(prev => [...prev, card]);
    }
  };

  // Speak single card specifically (e.g. via volume button on card)
  const handleSpeakSingleCard = (card: PictureCard, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerAudioFeedback(640);
    setAllCards(incrementCardUsage(card.id));
    if (activeProfile) {
      logCommunicationEvent(activeProfile.id, activeProfile.name, card.speechText || card.title, 1, 'card-tap', card.category);
      updateAchievementProgress('first_word', 1);
    }
    speakText(
      card.speechText || card.title,
      voiceSettings,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  // Speak entire constructed sentence
  const handleSpeakSentence = () => {
    if (sentence.length === 0) return;
    triggerAudioFeedback(680);
    const textToSpeak = sentence.map(c => c.speechText || c.title).join(' ');
    
    if (activeProfile) {
      logCommunicationEvent(activeProfile.id, activeProfile.name, textToSpeak, sentence.length, 'sentence-speak');
      updateAchievementProgress('sentence_builder', 1);
      const updatedProfile: UserProfile = {
        ...activeProfile,
        stats: {
          ...activeProfile.stats,
          wordsSpoken: (activeProfile.stats.wordsSpoken || 0) + sentence.length
        }
      };
      saveProfile(updatedProfile);
      setProfiles(prev => prev.map(p => p.id === updatedProfile.id ? updatedProfile : p));
    }

    // Confetti celebration for successful communication attempt!
    try {
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
    } catch (e) {}

    speakText(
      textToSpeak,
      voiceSettings,
      () => {
        setIsSpeaking(true);
        setHighlightedWordIdx(0);
      },
      () => {
        setIsSpeaking(false);
        setHighlightedWordIdx(null);
      },
      (charIndex) => {
        // Approximate word highlighting index in sentence array
        let charCount = 0;
        for (let i = 0; i < sentence.length; i++) {
          const wordLen = (sentence[i].speechText || sentence[i].title).length + 1; // +1 for space
          if (charIndex >= charCount && charIndex < charCount + wordLen) {
            setHighlightedWordIdx(i);
            break;
          }
          charCount += wordLen;
        }
      }
    );
  };

  // Toggle favorite
  const handleToggleFav = (cardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerAudioFeedback(720);
    setAllCards(toggleFavoriteCard(cardId));
  };

  // Delete custom card
  const handleDeleteCustom = (cardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this custom card?')) {
      triggerAudioFeedback(300);
      setAllCards(deleteCustomCard(cardId));
      // Remove from sentence if present
      setSentence(prev => prev.filter(c => c.id !== cardId));
    }
  };

  // Save custom card
  const handleSaveNewCard = (newCard: PictureCard) => {
    triggerAudioFeedback(800);
    setAllCards(saveCustomCard(newCard));
    try {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}
  };

  // Save current sentence to favorite phrases
  const handleSavePhrase = () => {
    if (sentence.length === 0) return;
    triggerAudioFeedback(750);
    const title = sentence.map(c => c.title).join(' ');
    const updated = savePhrase(title, sentence);
    setSavedPhrases(updated);
    setShowSavedPhrasesDrawer(true);
  };

  // Speak a saved phrase directly
  const handleSpeakSavedPhrase = (phrase: SavedPhrase) => {
    triggerAudioFeedback(660);
    setSentence(phrase.cards);
    const text = phrase.cards.map(c => c.speechText || c.title).join(' ');
    speakText(text, voiceSettings, () => setIsSpeaking(true), () => setIsSpeaking(false));
  };

  // Delete saved phrase
  const handleDeletePhrase = (phraseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = deleteSavedPhrase(phraseId);
    setSavedPhrases(updated);
  };

  // Filter cards by category & search query
  const filteredCards = useMemo(() => {
    const profileCustom = activeProfile?.customCards || [];
    const combinedMap = new Map<string, PictureCard>();
    allCards.forEach(c => combinedMap.set(c.id, c));
    profileCustom.forEach(c => combinedMap.set(c.id, c));
    let list = Array.from(combinedMap.values());

    // Category filter
    if (activeCategory === 'favorites') {
      list = list.filter(c => c.isFavorite || (c.usageCount && c.usageCount > 3));
    } else if (activeCategory === 'custom') {
      list = list.filter(c => c.isCustom || c.id.startsWith('custom-') || c.id.startsWith('ai-') || profileCustom.some(pc => pc.id === c.id));
    } else if (activeCategory !== 'all') {
      list = list.filter(c => c.category === activeCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(c => 
        c.title.toLowerCase().includes(q) || 
        c.speechText.toLowerCase().includes(q) ||
        c.emoji.includes(q)
      );
    }

    // Sort: favorites first, then by usage count descending
    return [...list].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return (b.usageCount || 0) - (a.usageCount || 0);
    });
  }, [allCards, activeCategory, searchQuery]);

  // Compute card counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allCards.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
      if (c.isFavorite || (c.usageCount && c.usageCount > 3)) {
        counts['favorites'] = (counts['favorites'] || 0) + 1;
      }
      if (c.isCustom || c.id.startsWith('custom-') || c.id.startsWith('ai-')) {
        counts['custom'] = (counts['custom'] || 0) + 1;
      }
    });
    return counts;
  }, [allCards]);

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        quickSpeechMode={quickSpeechMode}
        onToggleQuickSpeech={() => {
          triggerAudioFeedback(500);
          setQuickSpeechMode(!quickSpeechMode);
        }}
        cardSize={cardSize}
        onChangeCardSize={(size) => {
          triggerAudioFeedback(550);
          setCardSize(size);
        }}
        onOpenVoiceSettings={() => setIsVoiceModalOpen(true)}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        onOpenCreateCard={() => setIsCreateModalOpen(true)}
        syncState={syncState}
        activeProfile={activeProfile}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenLearningGames={() => setIsLearningGamesOpen(true)}
        onOpenCaregiverDashboard={() => setIsCaregiverModalOpen(true)}
        onOpenPremiumModal={() => setIsPremiumModalOpen(true)}
        subscription={subscription}
      />

      {/* Sticky Sentence Builder Bar */}
      <SentenceBar
        sentence={sentence}
        onSpeakSentence={handleSpeakSentence}
        onClear={() => {
          triggerAudioFeedback(400);
          setSentence([]);
        }}
        onBackspace={() => {
          triggerAudioFeedback(450);
          setSentence(prev => prev.slice(0, -1));
        }}
        onRemoveWord={(idx) => {
          triggerAudioFeedback(450);
          setSentence(prev => prev.filter((_, i) => i !== idx));
        }}
        onSavePhrase={handleSavePhrase}
        isSpeaking={isSpeaking}
        highlightedWordIdx={highlightedWordIdx}
        onAddCard={(card) => {
          triggerAudioFeedback(600);
          setSentence(prev => [...prev, card]);
        }}
        recentCategory={activeCategory !== 'all' ? activeCategory : 'daily'}
      />

      {/* Saved Phrases Drawer Bar (shows when phrases exist) */}
      {savedPhrases.length > 0 && (
        <div className="bg-amber-50/80 border-b border-amber-200/60 px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <BookmarkCheck className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-bold text-amber-900">Favorite Sentences:</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            {savedPhrases.map((phrase) => (
              <div
                key={phrase.id}
                onClick={() => handleSpeakSavedPhrase(phrase)}
                title="Tap to speak this favorite phrase"
                className="group shrink-0 cursor-pointer flex items-center gap-2 bg-white hover:bg-amber-100 text-amber-950 px-3 py-1 rounded-full border border-amber-200/80 shadow-2xs text-xs font-semibold transition-all active:scale-95"
              >
                <span>⭐</span>
                <span>{phrase.title}</span>
                <button
                  onClick={(e) => handleDeletePhrase(phrase.id, e)}
                  title="Remove saved phrase"
                  className="text-slate-400 hover:text-rose-600 ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-4">
        
        {/* Category Pills & Search Bar */}
        <CategoryTabs
          activeCategory={activeCategory}
          onSelectCategory={(cat) => {
            triggerAudioFeedback(520);
            setActiveCategory(cat);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          categoryCounts={categoryCounts}
        />

        {/* Section Title Banner */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl">
              {activeCategory === 'daily' ? '🟢' :
               activeCategory === 'emotions' ? '💖' :
               activeCategory === 'activities' ? '🎨' :
               activeCategory === 'food' ? '🍎' :
               activeCategory === 'social' ? '💬' :
               activeCategory === 'emergency' ? '🚨' :
               activeCategory === 'favorites' ? '⭐' :
               activeCategory === 'custom' ? '✨' : '🗂️'}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold capitalize text-slate-800">
              {activeCategory === 'all' ? 'All Communication Cards' : `${activeCategory} Cards`}
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
            {filteredCards.length} {filteredCards.length === 1 ? 'card' : 'cards'} available
          </span>
        </div>

        {/* Responsive Card Grid */}
        <CardGrid
          cards={filteredCards}
          onCardClick={handleCardClick}
          onSpeakCard={handleSpeakSingleCard}
          onToggleFav={handleToggleFav}
          onDeleteCustom={handleDeleteCustom}
          cardSize={cardSize}
          quickSpeechMode={quickSpeechMode}
          onOpenCreateCard={() => setIsCreateModalOpen(true)}
        />

      </main>

      {/* Footer Accessibility & Tips */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white/70 backdrop-blur-md py-6 px-4 sm:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Offline-First AAC Architecture Enabled</span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline">Voice Engine: {voiceSettings.preset}</span>
          </div>
          <div className="flex items-center gap-4 font-semibold text-slate-600">
            <button
              onClick={() => setIsVoiceModalOpen(true)}
              className="hover:text-indigo-600 transition-colors"
            >
              Configure Voice
            </button>
            <span>•</span>
            <button
              onClick={() => setIsSyncModalOpen(true)}
              className="hover:text-indigo-600 transition-colors"
            >
              Backup & Sync
            </button>
            <span>•</span>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="hover:text-indigo-600 transition-colors"
            >
              + Create Card
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <CreateCardModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveCard={handleSaveNewCard}
        defaultCategory={activeCategory !== 'all' ? activeCategory : 'custom'}
      />

      <VoiceSettingsModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        settings={voiceSettings}
        onUpdateSettings={handleUpdateVoiceSettings}
      />

      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        syncState={syncState}
        onUpdateSyncState={setSyncState}
        onBackupRestored={() => setAllCards(loadAllCards())}
        cloudSyncId={cloudSyncId}
        onUpdateCloudSyncId={setCloudSyncId}
      />

      <PremiumModal
        isOpen={isPremiumModalOpen}
        onClose={() => setIsPremiumModalOpen(false)}
        subscription={subscription}
        onUpdateSubscription={setSubscription}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={(id) => {
          setActiveProfileId(id);
          setActiveProfileIdState(id);
        }}
        onProfilesUpdated={setProfiles}
        onOpenVoiceSettings={() => setIsVoiceModalOpen(true)}
      />

      <CaregiverDashboardModal
        isOpen={isCaregiverModalOpen}
        onClose={() => setIsCaregiverModalOpen(false)}
        profiles={profiles}
        onProfilesUpdated={setProfiles}
        allCards={allCards}
        onOpenCreateCard={() => setIsCreateModalOpen(true)}
        onOpenProfileManager={() => {
          setIsCaregiverModalOpen(false);
          setIsProfileModalOpen(true);
        }}
      />

      {activeProfile && (
        <LearningGamesModal
          isOpen={isLearningGamesOpen}
          onClose={() => setIsLearningGamesOpen(false)}
          allCards={allCards}
          activeProfile={activeProfile}
          onProfileUpdated={(updated) => {
            const newList = saveProfile(updated);
            setProfiles(newList);
          }}
        />
      )}

    </div>
  );
}
