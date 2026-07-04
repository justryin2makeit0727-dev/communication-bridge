import React, { useState } from 'react';
import { X, Sparkles, Plus, Check, Wand2 } from 'lucide-react';
import { CardCategory, PictureCard, TailwindColor } from '../types';
import { CATEGORIES } from '../data/categories';

interface CreateCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveCard: (card: PictureCard) => void;
  defaultCategory?: CardCategory;
}

const COMMON_EMOJIS = ['😊', '💧', '🍎', '🤝', '🚽', '🛏️', '🎮', '🎧', '📺', '🚗', '🏫', '🐶', '🍕', '💖', '⭐', '🚨', '🩹', '🧃', '🧸', '🌳', '📱', '🎂', '🎉', '📚'];
const COLORS: TailwindColor[] = ['emerald', 'rose', 'violet', 'amber', 'indigo', 'pink', 'orange', 'cyan'];

export const CreateCardModal: React.FC<CreateCardModalProps> = ({
  isOpen,
  onClose,
  onSaveCard,
  defaultCategory = 'custom',
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  
  // AI state
  const [aiPrompt, setAiPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  // Manual state
  const [title, setTitle] = useState('');
  const [speechText, setSpeechText] = useState('');
  const [emoji, setEmoji] = useState('💬');
  const [category, setCategory] = useState<CardCategory>(defaultCategory === 'all' ? 'custom' : defaultCategory);
  const [color, setColor] = useState<TailwindColor>('cyan');

  if (!isOpen) return null;

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setGenerating(true);
    setAiError('');
    try {
      const res = await fetch('/api/gemini/generate-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await res.json();
      if (data.card) {
        setTitle(data.card.title || aiPrompt);
        setSpeechText(data.card.speechText || aiPrompt);
        setEmoji(data.card.emoji || '⭐');
        setCategory((data.card.category as CardCategory) || 'custom');
        setColor((data.card.color as TailwindColor) || 'cyan');
        setActiveTab('manual'); // Switch to manual so user can review and save!
      } else {
        setAiError(data.error || 'Could not generate card.');
      }
    } catch (err: any) {
      setAiError('Network error while generating card.');
    } finally {
      setGenerating(false);
    }
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newCard: PictureCard = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      speechText: speechText.trim() || title.trim(),
      emoji: emoji || '💬',
      category,
      color,
      isCustom: true,
      isFavorite: false,
      usageCount: 0
    };
    onSaveCard(newCard);
    onClose();
    // Reset
    setTitle('');
    setSpeechText('');
    setAiPrompt('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold">
              +
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg leading-tight">Create Picture Card</h3>
              <p className="text-xs text-slate-300">Add custom words and icons for communication</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-slate-50 p-1">
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'ai'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>✨ AI Quick Creator</span>
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'manual'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>🛠️ Manual Customizer</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          
          {activeTab === 'ai' ? (
            <form onSubmit={handleAiGenerate} className="flex flex-col gap-4">
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 text-xs sm:text-sm text-indigo-900">
                <p className="font-bold flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  How AI Card Generator works:
                </p>
                <p className="text-slate-600">
                  Simply describe what you want (e.g. <em>"Grandma's house"</em>, <em>"I feel dizzy"</em>, <em>"Play iPad"</em>). Gemini will automatically pick the best emoji, title, category, and speech phrase for you!
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  What should this communication card say?
                </label>
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., 'Go to the park', 'Need a quiet break', 'I love ice cream'..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-medium outline-hidden"
                  autoFocus
                />
              </div>

              {aiError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-200">
                  ⚠️ {aiError}
                </p>
              )}

              <button
                type="submit"
                disabled={!aiPrompt.trim() || generating}
                className="w-full py-3.5 rounded-2xl font-bold text-sm sm:text-base bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Sparkles className={`w-5 h-5 ${generating ? 'animate-spin' : ''}`} />
                <span>{generating ? 'Gemini is generating card...' : 'Generate Card with AI ✨'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleManualSave} className="flex flex-col gap-4">
              
              {/* Title & Emoji Row */}
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Emoji Icon
                  </label>
                  <input
                    type="text"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    maxLength={4}
                    className="w-full text-center text-3xl py-2 rounded-2xl border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Card Title (Button Label)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!speechText) setSpeechText(e.target.value);
                    }}
                    placeholder="e.g. Listen to Music"
                    required
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-medium outline-hidden"
                  />
                </div>
              </div>

              {/* Emoji Quick Picker */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Quick Emoji Suggestions:
                </label>
                <div className="flex items-center gap-1.5 flex-wrap bg-slate-50 p-2 rounded-2xl border border-slate-200/60 max-h-24 overflow-y-auto">
                  {COMMON_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setEmoji(em)}
                      className={`text-xl p-1.5 rounded-xl transition-transform hover:scale-125 ${emoji === em ? 'bg-white shadow-sm ring-2 ring-indigo-500' : ''}`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spoken Phrase */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Spoken Phrase (Text-to-Speech)
                </label>
                <input
                  type="text"
                  value={speechText}
                  onChange={(e) => setSpeechText(e.target.value)}
                  placeholder="e.g. I want to listen to music please"
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-medium outline-hidden"
                />
              </div>

              {/* Category & Color Selection */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Category Section
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CardCategory)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-slate-300 bg-white text-sm font-semibold outline-hidden"
                  >
                    {CATEGORIES.filter(c => c.id !== 'favorites').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Color Theme Accent
                  </label>
                  <div className="flex items-center gap-1.5 mt-2">
                    {COLORS.map((col) => {
                      const bgClassMap: Record<string, string> = {
                        emerald: 'bg-emerald-500', rose: 'bg-rose-500', violet: 'bg-violet-500',
                        amber: 'bg-amber-500', indigo: 'bg-indigo-500', pink: 'bg-pink-500',
                        orange: 'bg-orange-500', cyan: 'bg-cyan-500'
                      };
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setColor(col)}
                          className={`w-6 h-6 rounded-full transition-all ${bgClassMap[col] || 'bg-indigo-500'} ${color === col ? 'ring-3 ring-offset-2 ring-slate-800 scale-110' : 'opacity-70 hover:opacity-100'}`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Preview Box */}
              <div className="mt-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{emoji || '💬'}</span>
                  <div>
                    <p className="font-bold text-sm text-slate-800 capitalize">{title || 'Card Title'}</p>
                    <p className="text-xs text-slate-500">"{speechText || title || 'Spoken phrase...'}"</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                  {category}
                </span>
              </div>

              <button
                type="submit"
                disabled={!title.trim()}
                className="w-full py-3.5 rounded-2xl font-bold text-sm sm:text-base bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Plus className="w-5 h-5 stroke-[3]" />
                <span>Save Picture Card</span>
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
