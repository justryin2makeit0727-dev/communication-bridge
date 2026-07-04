import React from 'react';
import { Volume2, Sliders, Cloud, Plus, Zap, LayoutGrid, CheckCircle2, WifiOff, RefreshCw, User, Gamepad2, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { CardSize, SubscriptionStatus, SyncState, UserProfile } from '../types';

interface NavbarProps {
  quickSpeechMode: boolean;
  onToggleQuickSpeech: () => void;
  cardSize: CardSize;
  onChangeCardSize: (size: CardSize) => void;
  onOpenVoiceSettings: () => void;
  onOpenSyncModal: () => void;
  onOpenCreateCard: () => void;
  syncState: SyncState;
  activeProfile?: UserProfile;
  onOpenProfileModal: () => void;
  onOpenLearningGames: () => void;
  onOpenCaregiverDashboard: () => void;
  onOpenPremiumModal: () => void;
  subscription?: SubscriptionStatus;
}

export const Navbar: React.FC<NavbarProps> = ({
  quickSpeechMode,
  onToggleQuickSpeech,
  cardSize,
  onChangeCardSize,
  onOpenVoiceSettings,
  onOpenSyncModal,
  onOpenCreateCard,
  syncState,
  activeProfile,
  onOpenProfileModal,
  onOpenLearningGames,
  onOpenCaregiverDashboard,
  onOpenPremiumModal,
  subscription,
}) => {
  const isPro = subscription?.plan === 'lifetime' || subscription?.plan === 'free-trial';

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/80 shadow-xs bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Active Profile Pill */}
        <div className="flex items-center gap-3">
          <div 
            onClick={onOpenProfileModal}
            title="Switch User Profile"
            className="cursor-pointer flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-gradient-to-tr from-indigo-50 to-purple-50 hover:bg-indigo-100/70 border border-indigo-200/80 transition-all shadow-2xs group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform">
              {activeProfile?.avatar || '🧒'}
            </div>
            <div className="hidden sm:block text-left pr-1">
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-xs sm:text-sm text-slate-800 line-clamp-1">
                  {activeProfile?.name || 'Leo (Child)'}
                </span>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.2 rounded uppercase">
                  {activeProfile?.role === 'caregiver' ? '👩‍🏫' : activeProfile?.ageGroup || 'child'}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                Tap to switch profile →
              </span>
            </div>
          </div>

          <div className="hidden md:block">
            <h1 className="text-base font-black tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-800 bg-clip-text text-transparent">
              Communication Bridge
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <span>Kids & Adults AAC</span>
              <span>•</span>
              <span>⭐ {activeProfile?.stats?.starsEarned || 0} Stars</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap justify-end">
          
          {/* Pro Communicator Unlimited ($2.99 / 7-Day Trial Badge) */}
          <button
            onClick={onOpenPremiumModal}
            title="Unlock Pro Communicator: 7-Day Free Trial & $2.99 Lifetime Deal"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-black transition-all shadow-sm ${
              isPro
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-500/20'
                : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white hover:brightness-110 shadow-orange-500/25 animate-pulse'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>{isPro ? 'Pro Active 🏆' : '7-Day Trial / $2.99'}</span>
          </button>

          {/* Gamified Learning Games Trigger */}
          <button
            onClick={onOpenLearningGames}
            title="Play gamified vocabulary learning modules & matching games"
            className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition-all shadow-xs"
          >
            <Gamepad2 className="w-4 h-4 text-orange-600" />
            <span className="hidden sm:inline">Learn Games</span>
            <span className="text-[10px] bg-amber-200 text-amber-950 px-1.5 py-0.2 rounded-full font-black">🎮</span>
          </button>

          {/* Parent / Caregiver Dashboard Trigger */}
          <button
            onClick={onOpenCaregiverDashboard}
            title="Parent & Caregiver Dashboard: analytics, logs & card assignment"
            className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs border ${
              activeProfile?.role === 'caregiver'
                ? 'bg-teal-600 text-white border-teal-700 shadow-teal-500/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-teal-600 group-hover:text-teal-800" />
            <span className="hidden lg:inline">Caregiver</span>
          </button>

          {/* Quick Speech Mode Toggle */}
          <button
            onClick={onToggleQuickSpeech}
            id="btn-quick-speech-toggle"
            title={quickSpeechMode ? "Quick Speech ON: Tapping card speaks immediately" : "Quick Speech OFF: Tapping card builds sentence"}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold transition-all shadow-xs border ${
              quickSpeechMode
                ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white border-orange-600 shadow-orange-500/20'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${quickSpeechMode ? 'fill-white animate-bounce' : 'text-orange-500'}`} />
            <span className="hidden xl:inline">Instant Speak:</span>
            <span>{quickSpeechMode ? 'ON' : 'OFF'}</span>
          </button>

          {/* Voice Modulation Trigger */}
          <button
            onClick={onOpenVoiceSettings}
            id="btn-voice-settings"
            title="Configure voice pitch, rate, and presets"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 transition-all shadow-xs"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden xl:inline">Voice</span>
          </button>

          {/* Create New Card Button */}
          <button
            onClick={onOpenCreateCard}
            id="btn-create-card"
            className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-500/25 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Card</span>
          </button>

        </div>
      </div>
    </header>
  );
};

