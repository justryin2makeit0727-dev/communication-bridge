import React, { useState } from 'react';
import { X, Sparkles, Check, Shield, Zap, Award, Star, Clock, Gift, HeartHandshake, Mail, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SubscriptionStatus } from '../types';
import { startFreeTrial, upgradeToLifetime, extendFreeTrialByOneMonth } from '../utils/storage';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionStatus;
  onUpdateSubscription: (sub: SubscriptionStatus) => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onUpdateSubscription,
}) => {
  const [isProcessing, setIsProcessing] = useState<'trial' | 'lifetime' | 'owner' | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showOwnerAssistance, setShowOwnerAssistance] = useState(false);

  if (!isOpen) return null;

  const handleStartTrial = () => {
    setIsProcessing('trial');
    setTimeout(() => {
      const updated = startFreeTrial();
      onUpdateSubscription(updated);
      setIsProcessing(null);
      setSuccessMessage('🎉 7-Day Free Trial Activated! Enjoy Unlimited Pro Features.');
      try {
        confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      } catch (e) {}
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 2200);
    }, 1000);
  };

  const handleBuyLifetime = () => {
    setIsProcessing('lifetime');
    setTimeout(() => {
      const updated = upgradeToLifetime();
      onUpdateSubscription(updated);
      setIsProcessing(null);
      setSuccessMessage('🏆 Welcome to Lifetime Pro! Thank you for supporting accessible communication.');
      try {
        confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
      } catch (e) {}
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 2500);
    }, 1200);
  };

  const handleOwnerExtension = () => {
    setIsProcessing('owner');
    setTimeout(() => {
      const updated = extendFreeTrialByOneMonth();
      onUpdateSubscription(updated);
      setIsProcessing(null);
      setSuccessMessage('💖 Owner Assistance Activated! You have been granted an additional 30-day free trial.');
      try {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      } catch (e) {}
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    }, 800);
  };

  const isTrialActive = subscription.plan === 'free-trial';
  const isLifetimeActive = subscription.plan === 'lifetime';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh] relative">
        
        {/* Top Gradient Banner */}
        <div className="px-6 py-6 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-700 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-0 left-1/3 w-32 h-32 rounded-full bg-pink-500/20 blur-xl" />
          
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-lg border border-white/30">
                <Sparkles className="w-7 h-7 animate-pulse" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider mb-1">
                  <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                  <span>Communication Bridge Pro</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                  Unlock Full Communication Freedom
                </h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-indigo-100 mt-2 relative z-10 max-w-lg">
            Experience unrestricted gamified learning, multi-device caregiver sync, custom AI card creation, and unlimited child and adult profiles.
          </p>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {/* Active Plan Notification */}
          {(isTrialActive || isLifetimeActive) && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-amber-300 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm">
                    {isLifetimeActive ? '🏆 Lifetime Pro Access Active!' : '⏳ 7-Day Free Trial Active!'}
                  </h4>
                  <p className="text-xs text-emerald-100">
                    {isLifetimeActive
                      ? 'You have permanent access to all current and future premium features.'
                      : `Your trial unlocks all pro tools. Expires in ${Math.ceil(((subscription.trialEndsAt || 0) - Date.now()) / (86400000))} days.`}
                  </p>
                </div>
              </div>
              <span className="bg-white text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase">
                Active Plan
              </span>
            </div>
          )}

          {/* Success Banner */}
          {successMessage && (
            <div className="p-4 rounded-2xl bg-violet-600 text-white font-bold text-center text-sm shadow-lg animate-bounce">
              {successMessage}
            </div>
          )}

          {/* Feature Grid */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <span>Included in Pro Unlimited</span>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">All Access</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Unlimited AI Custom Cards', desc: 'Generate picture cards from any text with intelligent speech audio', icon: '✨', color: 'bg-indigo-50 border-indigo-200' },
                { title: 'Gamified Vocabulary Games', desc: 'Interactive word matching, auditory listening, and category games', icon: '🎮', color: 'bg-amber-50 border-amber-200' },
                { title: 'Parent / Caregiver Dashboard', desc: 'Manage profiles, assign custom cards, and view communication progress logs', icon: '👨‍👩‍👧', color: 'bg-emerald-50 border-emerald-200' },
                { title: 'Unlimited User Profiles', desc: 'Create personalized voice presets and custom decks for every child or student', icon: '🧒', color: 'bg-purple-50 border-purple-200' },
                { title: 'Multi-Device Room Sync', desc: 'Synchronize cards and speech phrases between tablets, iPads, and computers', icon: '📱', color: 'bg-cyan-50 border-cyan-200' },
                { title: 'Offline-First Cloud Backup', desc: '100% offline accessible with automatic cloud sync & JSON restore protection', icon: '🛡️', color: 'bg-rose-50 border-rose-200' },
              ].map((item, idx) => (
                <div key={idx} className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all ${item.color}`}>
                  <span className="text-2xl mt-0.5">{item.icon}</span>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900">{item.title}</h4>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Options Cards */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Choose Your Access Plan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Option 1: 7-Day Free Trial */}
              <div className={`p-5 rounded-3xl border-2 flex flex-col justify-between relative transition-all ${
                isTrialActive
                  ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 bg-white hover:border-indigo-400'
              }`}>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      <Clock className="w-3.5 h-3.5" />
                      <span>7-Day Free Trial</span>
                    </span>
                    {isTrialActive && <Check className="w-5 h-5 text-emerald-600 font-bold" />}
                  </div>
                  <div className="mt-3">
                    <span className="text-3xl font-black text-slate-900">$0.00</span>
                    <span className="text-xs text-slate-500 ml-1">/ for 7 days</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Test out all gamified modules, caregiver tools, and custom AI cards with zero commitment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartTrial}
                  disabled={isTrialActive || isLifetimeActive || isProcessing !== null}
                  className={`mt-6 w-full py-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition-all ${
                    isTrialActive
                      ? 'bg-emerald-600 text-white cursor-default'
                      : isLifetimeActive
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95'
                  }`}
                >
                  <Gift className="w-4 h-4 text-amber-300" />
                  <span>
                    {isProcessing === 'trial' ? 'Activating Trial...' :
                     isTrialActive ? 'Trial Currently Active' :
                     isLifetimeActive ? 'Included in Lifetime' : 'Start 7-Day Free Trial'}
                  </span>
                </button>
              </div>

              {/* Option 2: $2.99 Lifetime Deal (Best Value) */}
              <div className={`p-5 rounded-3xl border-2 flex flex-col justify-between relative transition-all shadow-lg ${
                isLifetimeActive
                  ? 'border-emerald-500 bg-emerald-50/50 ring-4 ring-emerald-500/20'
                  : 'border-indigo-600 bg-gradient-to-b from-indigo-50/60 via-purple-50/30 to-white ring-2 ring-indigo-500/10'
              }`}>
                <div className="absolute -top-3 right-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-md tracking-wider flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-white" />
                  <span>Best Deal • Save 90%</span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                      <Award className="w-3.5 h-3.5" />
                      <span>Lifetime Access</span>
                    </span>
                    {isLifetimeActive && <Check className="w-5 h-5 text-emerald-600 font-bold" />}
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-black text-indigo-950">$2.99</span>
                    <span className="text-xs text-slate-400 line-through font-semibold">$29.99</span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">One-time</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium">
                    Pay once, own forever. Unlimited access for your entire family or classroom on all devices.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleBuyLifetime}
                  disabled={isLifetimeActive || isProcessing !== null}
                  className={`mt-6 w-full py-4 rounded-2xl font-black text-sm shadow-md flex items-center justify-center gap-2 transition-all ${
                    isLifetimeActive
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-700 hover:to-purple-800 text-white shadow-indigo-500/25 active:scale-95'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>
                    {isProcessing === 'lifetime' ? 'Unlocking Lifetime...' :
                     isLifetimeActive ? '🏆 Lifetime Access Owned' : 'Unlock Lifetime for $2.99'}
                  </span>
                </button>
              </div>

            </div>
          </div>

          {/* Owner Financial Assistance Card */}
          <div className="p-4.5 rounded-3xl bg-gradient-to-r from-rose-50 via-pink-50 to-orange-50 border-2 border-rose-200/80 shadow-xs">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-500 text-white flex items-center justify-center text-lg shrink-0 shadow-sm shadow-rose-500/20">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs sm:text-sm text-rose-950">
                    Cannot Afford a Plan? We're Here to Help!
                  </h4>
                  <span className="text-[10px] font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full uppercase">
                    Owner Assistance
                  </span>
                </div>
                <p className="text-xs text-rose-800/90 mt-1 leading-relaxed font-medium">
                  Communication Bridge is designed to be user-friendly for young children and adults alike. If you or your family cannot afford the plan, please reach out directly to me (the owner) at{' '}
                  <a href="mailto:justryin2makeit0727@gmail.com?subject=Communication%20Bridge%20Assistance" className="font-bold underline text-rose-950 hover:text-rose-700">
                    justryin2makeit0727@gmail.com
                  </a>
                  . As the creator, I am able to offer an additional month free if you need it so nobody is ever left without a voice!
                </p>

                <div className="mt-3 pt-3 border-t border-rose-200/60 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                  <span className="text-[11px] font-semibold text-rose-800">
                    Need an immediate 30-day extension for your communicator?
                  </span>
                  <button
                    type="button"
                    onClick={handleOwnerExtension}
                    disabled={isProcessing !== null}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5 text-amber-200" />
                    <span>{isProcessing === 'owner' ? 'Granting Extension...' : 'Claim 1-Month Free Extension'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Guarantee & Accessibility Trust Footer */}
          <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center gap-4 text-center">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>100% Offline AAC Protected</span>
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
              <HeartHandshake className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Built for Speech & Accessibility</span>
            </div>
          </div>

        </div>

        {/* Footer Close */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-sm bg-slate-800 text-white hover:bg-slate-900 transition-all shadow-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
