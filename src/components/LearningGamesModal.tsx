import React, { useState, useEffect } from 'react';
import { X, Gamepad2, Award, Star, Trophy, Sparkles, Volume2, CheckCircle2, RotateCcw, Flame, Zap, Shield, HelpCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameAchievement, GameMode, PictureCard, UserProfile } from '../types';
import { loadAchievements, updateAchievementProgress, saveProfile } from '../utils/storage';
import { speakText, playTapSound } from '../utils/speech';

interface LearningGamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  allCards: PictureCard[];
  activeProfile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => void;
}

export const LearningGamesModal: React.FC<LearningGamesModalProps> = ({
  isOpen,
  onClose,
  allCards,
  activeProfile,
  onProfileUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'play' | 'trophies' | 'settings'>('play');
  const [gameMode, setGameMode] = useState<GameMode>('match-word');
  const [achievements, setAchievements] = useState<GameAchievement[]>([]);
  
  // Pace / Difficulty setting
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(
    activeProfile.ageGroup === 'toddler' ? 'easy' : activeProfile.ageGroup === 'child' ? 'medium' : 'hard'
  );

  // Active round state
  const [targetCard, setTargetCard] = useState<PictureCard | null>(null);
  const [options, setOptions] = useState<PictureCard[]>([]);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [streakCount, setStreakCount] = useState(0);
  const [score, setScore] = useState(activeProfile.stats.gameScore || 0);
  const [stars, setStars] = useState(activeProfile.stats.starsEarned || 0);

  // Sort game categories choices
  const [sortCategories, setSortCategories] = useState<{ id: string; name: string; icon: string }[]>([]);

  const generateNewRound = () => {
    if (allCards.length < 4) return;
    setFeedbackState('idle');

    // Pick random target card
    const validCards = allCards.filter(c => c.category !== 'favorites' && c.category !== 'custom');
    const targetIdx = Math.floor(Math.random() * validCards.length);
    const chosenTarget = validCards[targetIdx] || allCards[0];
    setTargetCard(chosenTarget);

    // Determine number of choices based on difficulty
    const choiceCount = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;

    // Pick distractors
    const otherCards = validCards.filter(c => c.id !== chosenTarget.id);
    const shuffledOthers = [...otherCards].sort(() => 0.5 - Math.random()).slice(0, choiceCount - 1);
    
    // Combine and shuffle options
    const roundOptions = [chosenTarget, ...shuffledOthers].sort(() => 0.5 - Math.random());
    setOptions(roundOptions);

    // For sorting mode, pick 3 category buckets (including correct one)
    if (gameMode === 'category-sort') {
      const allCats = [
        { id: 'daily', name: 'Daily Needs', icon: '🟢' },
        { id: 'food', name: 'Food & Drinks', icon: '🍎' },
        { id: 'emotions', name: 'Feelings & Emotions', icon: '💖' },
        { id: 'activities', name: 'Play & Activities', icon: '🎨' },
        { id: 'social', name: 'Social & School', icon: '💬' },
        { id: 'emergency', name: 'Emergency', icon: '🚨' }
      ];
      const correctCat = allCats.find(c => c.id === chosenTarget.category) || allCats[0];
      const otherCats = allCats.filter(c => c.id !== correctCat.id).sort(() => 0.5 - Math.random()).slice(0, 2);
      setSortCategories([correctCat, ...otherCats].sort(() => 0.5 - Math.random()));
    }

    // Speak prompt automatically for listen & find
    if (gameMode === 'listen-find' && chosenTarget) {
      setTimeout(() => {
        speakText(`Where is... ${chosenTarget.speechText || chosenTarget.title}?`, activeProfile.voiceSettings);
      }, 300);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setAchievements(loadAchievements());
      generateNewRound();
    }
  }, [isOpen, gameMode, difficulty]);

  if (!isOpen) return null;

  const handleCardChoice = (chosen: PictureCard) => {
    if (feedbackState !== 'idle' || !targetCard) return;

    if (chosen.id === targetCard.id) {
      // CORRECT!
      setFeedbackState('correct');
      playTapSound(780, 'sine', 0.08);
      
      const newScore = score + 20;
      const newStars = stars + 5;
      const newStreak = streakCount + 1;
      
      setScore(newScore);
      setStars(newStars);
      setStreakCount(newStreak);

      // Save to profile
      const updatedProfile: UserProfile = {
        ...activeProfile,
        stats: {
          ...activeProfile.stats,
          gameScore: newScore,
          starsEarned: newStars
        }
      };
      saveProfile(updatedProfile);
      onProfileUpdated(updatedProfile);

      // Update achievements
      const updatedAch = updateAchievementProgress('game_champ', 20);
      setAchievements(updatedAch);

      try {
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      } catch (e) {}

      // Speak success affirmation
      speakText(
        `Great job! That is ${targetCard.speechText || targetCard.title}!`,
        activeProfile.voiceSettings,
        undefined,
        () => {
          setTimeout(() => generateNewRound(), 800);
        }
      );
    } else {
      // WRONG
      setFeedbackState('wrong');
      playTapSound(320, 'sine', 0.1);
      setStreakCount(0);
      speakText("Try again!", activeProfile.voiceSettings);
      setTimeout(() => setFeedbackState('idle'), 1000);
    }
  };

  const handleCategoryChoice = (catId: string) => {
    if (feedbackState !== 'idle' || !targetCard) return;

    if (catId === targetCard.category) {
      setFeedbackState('correct');
      playTapSound(800, 'sine', 0.08);
      const newScore = score + 25;
      const newStars = stars + 5;
      setScore(newScore);
      setStars(newStars);

      const updatedProfile: UserProfile = {
        ...activeProfile,
        stats: {
          ...activeProfile.stats,
          gameScore: newScore,
          starsEarned: newStars
        }
      };
      saveProfile(updatedProfile);
      onProfileUpdated(updatedProfile);

      try {
        confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
      } catch (e) {}

      speakText(`Correct! ${targetCard.title} belongs in that category!`, activeProfile.voiceSettings);
      setTimeout(() => generateNewRound(), 1200);
    } else {
      setFeedbackState('wrong');
      playTapSound(300, 'sine', 0.1);
      speakText("Not quite, try another category!", activeProfile.voiceSettings);
      setTimeout(() => setFeedbackState('idle'), 1000);
    }
  };

  const repeatAudioPrompt = () => {
    if (!targetCard) return;
    playTapSound(550, 'sine', 0.05);
    speakText(`Where is... ${targetCard.speechText || targetCard.title}?`, activeProfile.voiceSettings);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Banner */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-md">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Gamified Vocabulary Learning</h3>
              <p className="text-xs text-amber-100">Interactive word matching, auditory comprehension & reward stars</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Score Pills */}
            <div className="hidden sm:flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-xl text-xs font-black">
              <span>⭐ {stars}</span>
              <span>•</span>
              <span>🏆 {score} pts</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 px-6 pt-3 border-b border-slate-200 flex gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('play')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'play'
                ? 'bg-white text-orange-950 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-orange-600" />
            <span>Play Game Rounds</span>
          </button>

          <button
            onClick={() => setActiveTab('trophies')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'trophies'
                ? 'bg-white text-orange-950 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Trophy Case & Badges</span>
            <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-extrabold">
              {achievements.filter(a => a.unlocked).length}/{achievements.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'settings'
                ? 'bg-white text-orange-950 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <Zap className="w-4 h-4 text-purple-600" />
            <span>Learning Pace & Age Group</span>
          </button>
        </div>

        {/* Body Area */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {/* TAB 1: PLAY GAME ROUNDS */}
          {activeTab === 'play' && targetCard && (
            <div className="flex flex-col gap-6">
              
              {/* Game Mode Selector Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-2xl border">
                <div className="flex gap-1.5 flex-wrap">
                  {[
                    { id: 'match-word', label: '1️⃣ Word Explorer', desc: 'Match word to card' },
                    { id: 'listen-find', label: '2️⃣ Listen & Find', desc: 'Audio auditory training' },
                    { id: 'category-sort', label: '3️⃣ Category Sort', desc: 'Sort cards by topic' }
                  ].map((modeItem) => (
                    <button
                      key={modeItem.id}
                      onClick={() => setGameMode(modeItem.id as GameMode)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                        gameMode === modeItem.id
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-white border text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {modeItem.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg">
                    🔥 {streakCount} Streak
                  </span>
                  <button
                    onClick={generateNewRound}
                    className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700"
                    title="Skip to next card"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* GAME PROMPT BANNER */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border-2 border-orange-200 flex flex-col items-center justify-center gap-3 text-center min-h-[140px] relative overflow-hidden">
                {gameMode === 'match-word' && (
                  <>
                    <span className="text-xs font-black uppercase tracking-widest text-orange-800 bg-orange-100 px-3 py-1 rounded-full">
                      Find the Matching Card!
                    </span>
                    <h4 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                      "{targetCard.title}"
                    </h4>
                    <button
                      onClick={() => speakText(targetCard.speechText || targetCard.title, activeProfile.voiceSettings)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-700 hover:text-orange-900 bg-white/80 px-3 py-1 rounded-full shadow-2xs"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Hear Word Aloud</span>
                    </button>
                  </>
                )}

                {gameMode === 'listen-find' && (
                  <>
                    <span className="text-xs font-black uppercase tracking-widest text-purple-800 bg-purple-100 px-3 py-1 rounded-full">
                      🎧 Auditory Ear Training
                    </span>
                    <button
                      onClick={repeatAudioPrompt}
                      className="py-4 px-8 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-lg shadow-lg flex items-center gap-3 animate-bounce"
                    >
                      <Volume2 className="w-6 h-6" />
                      <span>Tap to Hear Word Again</span>
                    </button>
                    <p className="text-xs text-slate-600 font-medium">
                      Listen closely to the speaker, then tap the picture card below!
                    </p>
                  </>
                )}

                {gameMode === 'category-sort' && (
                  <>
                    <span className="text-xs font-black uppercase tracking-widest text-teal-800 bg-teal-100 px-3 py-1 rounded-full">
                      Where Does This Belong?
                    </span>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-5xl bg-white p-3 rounded-2xl shadow-md border">{targetCard.emoji}</span>
                      <div className="text-left">
                        <h4 className="text-2xl font-black text-slate-900">{targetCard.title}</h4>
                        <p className="text-xs text-slate-500">Tap the category box below that matches this item!</p>
                      </div>
                    </div>
                  </>
                )}

                {feedbackState === 'correct' && (
                  <div className="absolute inset-0 bg-emerald-600/95 text-white flex flex-col items-center justify-center gap-2 animate-fadeIn z-10">
                    <CheckCircle2 className="w-12 h-12 text-amber-300 animate-bounce" />
                    <h5 className="text-2xl font-black">Awesome Job! +20 Points! ⭐</h5>
                    <p className="text-xs text-emerald-100">Getting next card ready...</p>
                  </div>
                )}

                {feedbackState === 'wrong' && (
                  <div className="absolute inset-0 bg-rose-600/90 text-white flex flex-col items-center justify-center gap-2 animate-fadeIn z-10">
                    <span className="text-3xl">🤔</span>
                    <h5 className="text-xl font-bold">Try Another Card!</h5>
                  </div>
                )}
              </div>

              {/* ANSWER CHOICES GRID */}
              {gameMode !== 'category-sort' ? (
                <div className={`grid gap-3.5 ${
                  difficulty === 'easy' ? 'grid-cols-2' : difficulty === 'medium' ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
                }`}>
                  {options.map((card) => (
                    <button
                      key={card.id}
                      onClick={() => handleCardChoice(card)}
                      className="p-5 rounded-3xl bg-white border-2 border-slate-200 hover:border-orange-400 hover:bg-orange-50/20 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-3 group active:scale-95"
                    >
                      <span className="text-5xl sm:text-6xl group-hover:scale-110 transition-transform">
                        {card.emoji}
                      </span>
                      <span className="font-extrabold text-sm sm:text-base text-slate-800 line-clamp-1">
                        {card.title}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                /* CATEGORY BUCKETS CHOICES */
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {sortCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryChoice(cat.id)}
                      className="p-6 rounded-3xl bg-white border-2 border-slate-200 hover:border-teal-400 hover:bg-teal-50/20 shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center text-center gap-2 group active:scale-95"
                    >
                      <span className="text-4xl group-hover:scale-110 transition-transform">{cat.icon}</span>
                      <span className="font-black text-base text-slate-900">{cat.name}</span>
                      <span className="text-[11px] font-semibold text-slate-400">Tap to sort here</span>
                    </button>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* TAB 2: TROPHY CASE & BADGES */}
          {activeTab === 'trophies' && (
            <div className="flex flex-col gap-6">
              
              <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-md border border-white/30">
                    🏆
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-200">Communicator Rank</span>
                    <h4 className="text-xl sm:text-2xl font-black">Vocabulary Explorer Level {Math.floor(score / 100) + 1}</h4>
                    <p className="text-xs text-amber-100 mt-0.5">Earn points by playing learning games and speaking daily sentences!</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black">{stars}</span>
                  <span className="text-sm font-bold block text-amber-200">Total Stars ⭐</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                  Unlockable AAC Achievements
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className={`p-4 rounded-2xl border-2 flex items-start gap-3.5 transition-all ${
                        ach.unlocked
                          ? 'bg-amber-50/50 border-amber-400 shadow-xs'
                          : 'bg-white border-slate-200 opacity-70'
                      }`}
                    >
                      <span className={`text-3xl p-2 rounded-xl shrink-0 ${
                        ach.unlocked ? 'bg-amber-100 shadow-inner' : 'bg-slate-100 grayscale'
                      }`}>
                        {ach.icon}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h5 className="font-extrabold text-sm text-slate-900">{ach.title}</h5>
                          {ach.unlocked ? (
                            <span className="bg-emerald-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                              Unlocked 🎉
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-400 font-mono">
                              {ach.progress}/{ach.maxProgress}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{ach.description}</p>
                        
                        {!ach.unlocked && (
                          <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                            <div
                              className="h-full bg-amber-500 transition-all"
                              style={{ width: `${Math.min(100, (ach.progress / ach.maxProgress) * 100)}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: LEARNING PACE & AGE GROUP */}
          {activeTab === 'settings' && (
            <div className="flex flex-col gap-6">
              
              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-200">
                <h4 className="font-extrabold text-sm text-slate-800 mb-1">Select Learning Pace / Difficulty</h4>
                <p className="text-xs text-slate-500 mb-4">Controls the number of picture card options displayed during games.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'easy', label: '🍼 Toddler Pace (2 Cards)', desc: 'Large cards, relaxed pace, instant visual affirmation' },
                    { id: 'medium', label: '🧒 Child Pace (3 Cards)', desc: 'Balanced variety with audio prompt reinforcement' },
                    { id: 'hard', label: '👧 Youth / Adult (4 Cards)', desc: 'Standard vocabulary challenge for rapid recall' }
                  ].map((diffItem) => (
                    <button
                      key={diffItem.id}
                      onClick={() => setDifficulty(diffItem.id as 'easy' | 'medium' | 'hard')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        difficulty === diffItem.id
                          ? 'bg-orange-50 border-orange-600 ring-2 ring-orange-500/20 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-extrabold text-xs sm:text-sm text-slate-900">{diffItem.label}</div>
                      <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">{diffItem.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-3xl bg-indigo-50 border border-indigo-200 flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-sm text-indigo-950">Active Student: {activeProfile.avatar} {activeProfile.name}</h5>
                  <p className="text-xs text-indigo-700">All points and badges earned are saved to this profile's record.</p>
                </div>
                <span className="bg-indigo-600 text-white font-bold text-xs px-3 py-1 rounded-xl uppercase">
                  {activeProfile.ageGroup}
                </span>
              </div>

            </div>
          )}

        </div>

        {/* Footer Close */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-sm bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xs"
          >
            Close Games
          </button>
        </div>

      </div>
    </div>
  );
};
