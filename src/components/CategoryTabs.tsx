import React from 'react';
import * as LucideIcons from 'lucide-react';
import { CardCategory, CategoryInfo } from '../types';
import { CATEGORIES } from '../data/categories';

interface CategoryTabsProps {
  activeCategory: CardCategory | 'all';
  onSelectCategory: (cat: CardCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryCounts: Record<string, number>;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  categoryCounts,
}) => {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 my-4 sm:my-6">
      
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <LucideIcons.Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cards (e.g. 'water', 'happy', 'help')..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium placeholder:text-slate-400 transition-all outline-hidden"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* All Cards toggle */}
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 border shadow-xs ${
            activeCategory === 'all' && !searchQuery
              ? 'bg-slate-900 text-white border-slate-800 shadow-slate-900/10'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <LucideIcons.LayoutGrid className="w-4 h-4" />
          <span>All Cards</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600 font-extrabold">
            {Object.values(categoryCounts).reduce((a: number, b: number) => a + b, 0)}
          </span>
        </button>
      </div>

      {/* Category Pills Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const IconComponent = (LucideIcons as any)[cat.iconName] || LucideIcons.Tag;
          const isActive = activeCategory === cat.id;
          const count = categoryCounts[cat.id] || 0;

          // Color theme mapping for active tabs
          const activeBgMap: Record<string, string> = {
            emerald: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600 shadow-emerald-500/20',
            rose: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-600 shadow-rose-500/20',
            violet: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-violet-600 shadow-violet-500/20',
            amber: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-600 shadow-amber-500/20',
            indigo: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-indigo-600 shadow-indigo-500/20',
            pink: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white border-pink-600 shadow-pink-500/20',
            orange: 'bg-gradient-to-r from-orange-500 to-amber-600 text-white border-orange-600 shadow-orange-500/20',
            cyan: 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white border-cyan-600 shadow-cyan-500/20',
          };

          return (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                if (searchQuery) onSearchChange('');
              }}
              className={`shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 border shadow-xs active:scale-95 ${
                isActive
                  ? activeBgMap[cat.color] || 'bg-slate-900 text-white border-slate-800'
                  : 'bg-white/80 text-slate-700 border-slate-200/80 hover:bg-white hover:border-slate-300'
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              <span>{cat.name}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
