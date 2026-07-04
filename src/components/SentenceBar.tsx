import React, { useState } from 'react';
import { Volume2, Trash2, Delete, Copy, Star, Sparkles, Check, Play } from 'lucide-react';
import { PictureCard } from '../types';

interface SentenceBarProps {
  sentence: PictureCard[];
  onSpeakSentence: () => void;
  onClear: () => void;
  onBackspace: () => void;
  onRemoveWord: (index: number) => void;
  onSavePhrase: () => void;
  isSpeaking: boolean;
  highlightedWordIdx: number | null;
  onAddCard: (card: PictureCard) => void;
  recentCategory: string;
}

export const SentenceBar: React.FC<SentenceBarProps> = ({
  sentence,
  onSpeakSentence,
  onClear,
  onBackspace,
  onRemoveWord,
  onSavePhrase,
  isSpeaking,
  highlightedWordIdx,
  onAddCard,
  recentCategory
}) => {
  const [copied, setCopied] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<PictureCard[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fullText = sentence.map(c => c.speechText || c.title).join(' ');

  const handleCopy = () => {
    if (!fullText) return;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePredictNext = async () => {
    if (sentence.length === 0 && !recentCategory) return;
    setPredicting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/gemini/predict-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentWords: sentence.map(c => c.title),
          recentCategory
        })
      });
      const data = await res.json();
      if (data.suggestions && Array.isArray(data.suggestions)) {
        setAiSuggestions(data.suggestions);
      }
    } catch (err: any) {
      console.error('Prediction failed:', err);
      setErrorMsg('Could not fetch suggestions right now.');
    } finally {
      setPredicting(false);
    }
  };

  return (
    <section className="bg-white/90 backdrop-blur-xl border-b border-indigo-100 shadow-lg p-3 sm:p-4 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col gap-3">
        
        {/* Top Header Label & Controls */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
              Sentence Builder
            </span>
            {sentence.length > 0 && (
              <span className="text-xs text-slate-500 font-medium">
                {sentence.length} {sentence.length === 1 ? 'card' : 'cards'} selected
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* AI Smart Suggest Button */}
            <button
              onClick={handlePredictNext}
              disabled={predicting}
              id="btn-ai-predict"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 transition-all shadow-xs disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${predicting ? 'animate-spin' : ''}`} />
              <span>{predicting ? 'AI Thinking...' : '✨ AI Predict Next'}</span>
            </button>

            {sentence.length > 0 && (
              <>
                <button
                  onClick={onSavePhrase}
                  id="btn-save-phrase"
                  title="Save phrase to Favorites ⭐"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 flex items-center gap-1 transition-all"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span className="hidden sm:inline">Save Phrase</span>
                </button>
                <button
                  onClick={handleCopy}
                  title="Copy full sentence text"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 flex items-center gap-1 transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={onBackspace}
                  title="Remove last card"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 flex items-center gap-1 transition-all"
                >
                  <Delete className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Backspace</span>
                </button>
                <button
                  onClick={onClear}
                  title="Clear sentence"
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 flex items-center gap-1 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* AI Suggestions Row (if any) */}
        {aiSuggestions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto py-1 animate-fadeIn">
            <span className="text-xs font-bold text-violet-700 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI Suggestions:
            </span>
            {aiSuggestions.map((sug) => (
              <button
                key={sug.id}
                onClick={() => {
                  onAddCard(sug);
                  setAiSuggestions([]);
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-800 border border-violet-200 text-xs font-semibold transition-all shrink-0 shadow-2xs active:scale-95"
              >
                <span className="text-base">{sug.emoji}</span>
                <span>{sug.title}</span>
              </button>
            ))}
            <button
              onClick={() => setAiSuggestions([])}
              className="text-xs text-slate-400 hover:text-slate-600 ml-1 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* The Constructed Sentence Display & Speak Button */}
        <div className="flex items-center gap-3">
          
          {/* Card Strip / Empty State */}
          <div className="flex-1 min-h-[72px] sm:min-h-[84px] bg-slate-50/90 rounded-2xl border-2 border-dashed border-slate-200 p-2 sm:p-3 flex items-center gap-2 sm:gap-3 overflow-x-auto shadow-inner">
            {sentence.length === 0 ? (
              <div className="w-full text-center py-2">
                <p className="text-sm text-slate-400 font-medium flex items-center justify-center gap-2">
                  <span>👈 Tap picture cards below to build your sentence, or toggle Instant Speak mode</span>
                </p>
              </div>
            ) : (
              sentence.map((card, idx) => {
                const isHighlighted = isSpeaking && highlightedWordIdx === idx;
                return (
                  <div
                    key={`${card.id}-${idx}`}
                    onClick={() => onRemoveWord(idx)}
                    title="Tap to remove this word"
                    className={`group cursor-pointer shrink-0 flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border transition-all duration-200 select-none shadow-sm ${
                      isHighlighted
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-600 scale-105 shadow-md shadow-indigo-500/30 animate-pulse'
                        : 'bg-white text-slate-800 border-slate-200/80 hover:border-rose-300 hover:bg-rose-50/50'
                    }`}
                  >
                    <span className="text-xl sm:text-2xl">{card.emoji}</span>
                    <span className="text-sm sm:text-base font-bold capitalize">{card.title}</span>
                    <span className="opacity-0 group-hover:opacity-100 text-rose-500 text-xs ml-1 font-bold transition-opacity">
                      ✕
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* SPEAK SENTENCE BUTTON */}
          <button
            onClick={onSpeakSentence}
            disabled={sentence.length === 0 || isSpeaking}
            id="btn-speak-sentence"
            className={`shrink-0 h-16 sm:h-20 px-5 sm:px-8 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-lg transition-all duration-300 ${
              sentence.length === 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : isSpeaking
                ? 'bg-amber-500 text-white animate-pulse shadow-amber-500/30'
                : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-teal-700 shadow-emerald-500/30 active:scale-95'
            }`}
          >
            <Volume2 className={`w-6 h-6 sm:w-7 sm:h-7 ${isSpeaking ? 'animate-bounce' : ''}`} />
            <span className="hidden xs:inline">{isSpeaking ? 'Speaking...' : 'Speak'}</span>
          </button>

        </div>
      </div>
    </section>
  );
};
