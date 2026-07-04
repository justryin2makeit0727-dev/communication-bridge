import React from 'react';
import { Star, Volume2, Trash2, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { PictureCard, CardSize } from '../types';

interface CardGridProps {
  cards: PictureCard[];
  onCardClick: (card: PictureCard) => void;
  onSpeakCard: (card: PictureCard, e: React.MouseEvent) => void;
  onToggleFav: (cardId: string, e: React.MouseEvent) => void;
  onDeleteCustom: (cardId: string, e: React.MouseEvent) => void;
  cardSize: CardSize;
  quickSpeechMode: boolean;
  onOpenCreateCard: () => void;
}

export const CardGrid: React.FC<CardGridProps> = ({
  cards,
  onCardClick,
  onSpeakCard,
  onToggleFav,
  onDeleteCustom,
  cardSize,
  quickSpeechMode,
  onOpenCreateCard,
}) => {
  // Grid layout classes based on user accessibility size preference
  const gridClassMap = {
    small: 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3',
    medium: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4',
    large: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6',
  }[cardSize];

  // Color theme backgrounds and border highlights
  const colorMap: Record<string, { bg: string; border: string; badgeText: string }> = {
    emerald: { bg: 'bg-gradient-to-br from-emerald-50/90 to-teal-50/50 hover:from-emerald-100/90', border: 'border-emerald-200/80 hover:border-emerald-400', badgeText: 'text-emerald-700 bg-emerald-100/80' },
    rose: { bg: 'bg-gradient-to-br from-rose-50/90 to-pink-50/50 hover:from-rose-100/90', border: 'border-rose-200/80 hover:border-rose-400', badgeText: 'text-rose-700 bg-rose-100/80' },
    violet: { bg: 'bg-gradient-to-br from-violet-50/90 to-purple-50/50 hover:from-violet-100/90', border: 'border-violet-200/80 hover:border-violet-400', badgeText: 'text-violet-700 bg-violet-100/80' },
    amber: { bg: 'bg-gradient-to-br from-amber-50/90 to-orange-50/50 hover:from-amber-100/90', border: 'border-amber-200/80 hover:border-amber-400', badgeText: 'text-amber-800 bg-amber-100/80' },
    indigo: { bg: 'bg-gradient-to-br from-indigo-50/90 to-blue-50/50 hover:from-indigo-100/90', border: 'border-indigo-200/80 hover:border-indigo-400', badgeText: 'text-indigo-700 bg-indigo-100/80' },
    pink: { bg: 'bg-gradient-to-br from-pink-50/90 to-rose-50/50 hover:from-pink-100/90', border: 'border-pink-200/80 hover:border-pink-400', badgeText: 'text-pink-700 bg-pink-100/80' },
    orange: { bg: 'bg-gradient-to-br from-orange-50/90 to-amber-50/50 hover:from-orange-100/90', border: 'border-orange-200/80 hover:border-orange-400', badgeText: 'text-orange-800 bg-orange-100/80' },
    cyan: { bg: 'bg-gradient-to-br from-cyan-50/90 to-teal-50/50 hover:from-cyan-100/90', border: 'border-cyan-200/80 hover:border-cyan-400', badgeText: 'text-cyan-800 bg-cyan-100/80' },
    slate: { bg: 'bg-gradient-to-br from-slate-50/90 to-gray-50/50 hover:from-slate-100/90', border: 'border-slate-200/80 hover:border-slate-400', badgeText: 'text-slate-700 bg-slate-100/80' },
  };

  if (cards.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200 p-8 sm:p-12 text-center my-8 shadow-sm">
        <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2">No communication cards found</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          There are no cards matching your current filter or category. You can create custom picture cards anytime!
        </p>
        <button
          onClick={onOpenCreateCard}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20 hover:from-indigo-700 hover:to-purple-700 transition-all"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Create New Card</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`grid ${gridClassMap} pb-12`}>
      {cards.map((card) => {
        const style = colorMap[card.color] || colorMap.indigo;
        const isFav = card.isFavorite || false;

        return (
          <div
            key={card.id}
            onClick={() => onCardClick(card)}
            id={`card-${card.id}`}
            title={`Tap to ${quickSpeechMode ? 'speak immediately' : 'add to sentence'}: "${card.speechText || card.title}"`}
            className={`group relative flex flex-col items-center justify-between p-3 sm:p-4 rounded-3xl border-2 transition-all duration-200 cursor-pointer select-none shadow-xs hover:shadow-lg hover:-translate-y-1 active:scale-95 ${style.bg} ${style.border}`}
          >
            {/* Top Row: Favorite button & Quick Speak button */}
            <div className="w-full flex items-center justify-between z-10">
              <button
                onClick={(e) => onToggleFav(card.id, e)}
                title={isFav ? "Remove from favorites" : "Add to favorites ⭐"}
                className={`p-1.5 rounded-xl transition-all ${
                  isFav
                    ? 'text-amber-500 bg-amber-50 shadow-xs opacity-100 scale-110'
                    : 'text-slate-300 hover:text-amber-500 hover:bg-white/80 opacity-0 group-hover:opacity-100'
                }`}
              >
                <Star className={`w-4 h-4 ${isFav ? 'fill-amber-500' : ''}`} />
              </button>

              <div className="flex items-center gap-1">
                {card.isCustom && (
                  <button
                    onClick={(e) => onDeleteCustom(card.id, e)}
                    title="Delete custom card"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={(e) => onSpeakCard(card, e)}
                  title="Speak phrase immediately 🔊"
                  className="p-1.5 rounded-xl text-indigo-600 bg-white/80 hover:bg-white hover:text-indigo-700 shadow-2xs opacity-0 group-hover:opacity-100 sm:opacity-100 transition-all"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center Picture Icon / Emoji */}
            <div className={`my-2 sm:my-3 flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${
              cardSize === 'small' ? 'text-3xl sm:text-4xl' :
              cardSize === 'large' ? 'text-6xl sm:text-7xl py-2' :
              'text-4xl sm:text-5xl py-1'
            }`}>
              {card.emoji}
            </div>

            {/* Card Title & Speech text snippet */}
            <div className="w-full text-center">
              <h4 className={`font-extrabold tracking-tight text-slate-800 capitalize leading-tight ${
                cardSize === 'small' ? 'text-xs sm:text-sm' :
                cardSize === 'large' ? 'text-lg sm:text-xl' :
                'text-sm sm:text-base'
              }`}>
                {card.title}
              </h4>

              {card.speechText && card.speechText.toLowerCase() !== card.title.toLowerCase() && cardSize !== 'small' && (
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate mt-0.5">
                  "{card.speechText}"
                </p>
              )}
            </div>

            {/* Quick Speech indicator badge on hover */}
            <div className="absolute inset-x-0 bottom-1 flex justify-center opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/80 text-white backdrop-blur-xs">
                {quickSpeechMode ? '🔊 Speak Now' : '➕ Add Word'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
