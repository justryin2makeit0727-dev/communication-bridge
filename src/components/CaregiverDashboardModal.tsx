import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, User, BarChart2, FolderPlus, Trash2, Plus, Check, Clock, Sparkles, Filter, Award, Flame, MessageSquare, Sliders } from 'lucide-react';
import { CardCategory, CommunicationLog, PictureCard, UserProfile } from '../types';
import { loadCommunicationLogs, clearCommunicationLogs, loadProfiles, saveProfile } from '../utils/storage';

interface CaregiverDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfile[];
  onProfilesUpdated: (profiles: UserProfile[]) => void;
  allCards: PictureCard[];
  onOpenCreateCard: () => void;
  onOpenProfileManager: () => void;
}

export const CaregiverDashboardModal: React.FC<CaregiverDashboardModalProps> = ({
  isOpen,
  onClose,
  profiles,
  onProfilesUpdated,
  allCards,
  onOpenCreateCard,
  onOpenProfileManager,
}) => {
  const [activeTab, setActiveTab] = useState<'reports' | 'assign-cards' | 'categories'>('reports');
  const [logs, setLogs] = useState<CommunicationLog[]>([]);
  const [selectedProfileFilter, setSelectedProfileFilter] = useState<string>('all');
  const [selectedProfileForConfig, setSelectedProfileForConfig] = useState<string>(profiles[0]?.id || '');
  const [searchCardQuery, setSearchCardQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLogs(loadCommunicationLogs());
      if (profiles.length > 0 && !selectedProfileForConfig) {
        setSelectedProfileForConfig(profiles[0].id);
      }
    }
  }, [isOpen, profiles]);

  if (!isOpen) return null;

  const currentProfileConfig = profiles.find(p => p.id === selectedProfileForConfig) || profiles[0];

  const handleClearLogs = () => {
    if (window.confirm('Are you sure you want to clear the entire communication history?')) {
      const empty = clearCommunicationLogs();
      setLogs(empty);
    }
  };

  const handleToggleCategoryAssignment = (cat: CardCategory) => {
    if (!currentProfileConfig) return;
    const current = currentProfileConfig.assignedCategories || [];
    let updated: CardCategory[];
    if (current.includes(cat)) {
      if (current.length <= 1) {
        alert('User must have at least one category assigned.');
        return;
      }
      updated = current.filter(c => c !== cat);
    } else {
      updated = [...current, cat];
    }

    const updatedProfile: UserProfile = {
      ...currentProfileConfig,
      assignedCategories: updated
    };
    const newProfilesList = saveProfile(updatedProfile);
    onProfilesUpdated(newProfilesList);
  };

  const handleToggleCardAssignment = (card: PictureCard) => {
    if (!currentProfileConfig) return;
    const currentCustom = currentProfileConfig.customCards || [];
    const exists = currentCustom.some(c => c.id === card.id);
    let updatedCustom: PictureCard[];
    if (exists) {
      updatedCustom = currentCustom.filter(c => c.id !== card.id);
    } else {
      updatedCustom = [...currentCustom, card];
    }
    const updatedProfile: UserProfile = {
      ...currentProfileConfig,
      customCards: updatedCustom
    };
    const newProfilesList = saveProfile(updatedProfile);
    onProfilesUpdated(newProfilesList);
  };

  const filteredLogs = selectedProfileFilter === 'all'
    ? logs
    : logs.filter(l => l.profileId === selectedProfileFilter);

  // Stats calculation across all or filtered profiles
  const totalWords = profiles.reduce((sum, p) => sum + (p.stats.wordsSpoken || 0), 0);
  const totalStars = profiles.reduce((sum, p) => sum + (p.stats.starsEarned || 0), 0);
  const bestStreak = Math.max(...profiles.map(p => p.stats.streakDays || 0), 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-teal-700 via-emerald-700 to-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Caregiver & Teacher Dashboard</h3>
              <p className="text-xs text-teal-100">Progress analytics, communication logs & card assignment tools</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenProfileManager();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span>Manage Profiles</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Dashboard Tabs Navigation */}
        <div className="bg-slate-100 px-6 pt-3 border-b border-slate-200 flex gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'reports'
                ? 'bg-white text-teal-900 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <BarChart2 className="w-4 h-4 text-teal-600" />
            <span>Progress Reports & Logs</span>
            <span className="bg-teal-100 text-teal-800 text-[10px] px-2 py-0.5 rounded-full font-extrabold">{logs.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('assign-cards')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'assign-cards'
                ? 'bg-white text-teal-900 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <FolderPlus className="w-4 h-4 text-indigo-600" />
            <span>Assign Custom Cards</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs flex items-center gap-2 border-t border-x transition-all ${
              activeTab === 'categories'
                ? 'bg-white text-teal-900 border-slate-200 shadow-xs'
                : 'text-slate-600 hover:bg-slate-200/60 border-transparent'
            }`}
          >
            <Sliders className="w-4 h-4 text-purple-600" />
            <span>Category Permissions</span>
          </button>
        </div>

        {/* Tab Body Content */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {/* TAB 1: REPORTS & ANALYTICS */}
          {activeTab === 'reports' && (
            <div className="flex flex-col gap-6">
              
              {/* Summary Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-3xl bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center text-xl shadow-md shadow-teal-500/20">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-teal-700 tracking-wider">Total Spoken Words</span>
                    <h4 className="text-2xl font-black text-teal-950">{totalWords}</h4>
                  </div>
                </div>

                <div className="p-4 rounded-3xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xl shadow-md shadow-amber-500/20">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-amber-700 tracking-wider">Total Game Stars</span>
                    <h4 className="text-2xl font-black text-amber-950">{totalStars} ⭐</h4>
                  </div>
                </div>

                <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200 flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center text-xl shadow-md shadow-rose-500/20">
                    <Flame className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase text-rose-700 tracking-wider">Best Day Streak</span>
                    <h4 className="text-2xl font-black text-rose-950">{bestStreak} Days 🔥</h4>
                  </div>
                </div>
              </div>

              {/* Communication Logs Table */}
              <div className="bg-slate-50 rounded-3xl border border-slate-200 p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-700" />
                    <h4 className="font-bold text-sm text-slate-800">Recent Communication History</h4>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white px-3 py-1 rounded-xl border">
                      <Filter className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={selectedProfileFilter}
                        onChange={(e) => setSelectedProfileFilter(e.target.value)}
                        className="bg-transparent outline-hidden font-bold"
                      >
                        <option value="all">All Profiles</option>
                        {profiles.map(p => (
                          <option key={p.id} value={p.id}>{p.avatar} {p.name}</option>
                        ))}
                      </select>
                    </div>
                    {logs.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearLogs}
                        className="text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-3 py-1 rounded-xl transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                {filteredLogs.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-semibold text-xs">
                    No communication events logged yet. Tap picture cards or speak sentences in the app!
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                    {filteredLogs.map((log) => (
                      <div key={log.id} className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl bg-slate-50 p-1.5 rounded-xl border">
                            {log.type === 'sentence-speak' ? '💬' : log.type === 'game-success' ? '🏆' : '👆'}
                          </span>
                          <div>
                            <p className="font-extrabold text-xs sm:text-sm text-slate-800">"{log.text}"</p>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold mt-0.5">
                              <span className="text-teal-700 font-bold">{log.profileName}</span>
                              <span>•</span>
                              <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              <span>•</span>
                              <span className="capitalize bg-slate-100 px-1.5 py-0.5 rounded">{log.type.replace('-', ' ')}</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-xl text-slate-600 shrink-0">
                          {log.cardCount} {log.cardCount === 1 ? 'word' : 'words'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: ASSIGN CUSTOM CARDS TO USERS */}
          {activeTab === 'assign-cards' && (
            <div className="flex flex-col gap-4">
              
              {/* Target Profile Picker */}
              <div className="p-4 rounded-3xl bg-indigo-50/70 border border-indigo-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-md">
                    {currentProfileConfig.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-indigo-950">Assigning Cards to: {currentProfileConfig.name}</h4>
                    <p className="text-xs text-indigo-700">Check picture cards to assign them to this child's custom quick deck</p>
                  </div>
                </div>
                
                <select
                  value={selectedProfileForConfig}
                  onChange={(e) => setSelectedProfileForConfig(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-white border border-indigo-300 font-bold text-xs outline-hidden shadow-xs"
                >
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>{p.avatar} {p.name}</option>
                  ))}
                </select>
              </div>

              {/* Card Search & Create Button */}
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={searchCardQuery}
                  onChange={(e) => setSearchCardQuery(e.target.value)}
                  placeholder="Search cards by name or category..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-300 font-semibold text-xs outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCreateCard();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm hover:bg-indigo-700 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Create AI Card</span>
                </button>
              </div>

              {/* Cards Checkbox Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                {allCards
                  .filter(c => !searchCardQuery || c.title.toLowerCase().includes(searchCardQuery.toLowerCase()))
                  .map((card) => {
                    const isAssigned = (currentProfileConfig.customCards || []).some(c => c.id === card.id);
                    return (
                      <div
                        key={card.id}
                        onClick={() => handleToggleCardAssignment(card)}
                        className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isAssigned
                            ? 'bg-indigo-50 border-indigo-600 ring-1 ring-indigo-500/20'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl bg-slate-50 p-1.5 rounded-xl border">{card.emoji}</span>
                          <div>
                            <h5 className="font-bold text-xs text-slate-800 line-clamp-1">{card.title}</h5>
                            <span className="text-[10px] text-slate-400 capitalize">{card.category}</span>
                          </div>
                        </div>
                        <div className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                          isAssigned ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-slate-50'
                        }`}>
                          {isAssigned && <Check className="w-3.5 h-3.5 font-bold" />}
                        </div>
                      </div>
                    );
                  })}
              </div>

            </div>
          )}

          {/* TAB 3: CATEGORY PERMISSIONS */}
          {activeTab === 'categories' && (
            <div className="flex flex-col gap-4">
              
              <div className="p-4 rounded-3xl bg-purple-50/70 border border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center text-xl shadow-md">
                    {currentProfileConfig.avatar}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-purple-950">Category Access for: {currentProfileConfig.name}</h4>
                    <p className="text-xs text-purple-700">Check which vocabulary categories appear in this student's navbar</p>
                  </div>
                </div>
                
                <select
                  value={selectedProfileForConfig}
                  onChange={(e) => setSelectedProfileForConfig(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-white border border-purple-300 font-bold text-xs outline-hidden shadow-xs"
                >
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>{p.avatar} {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'daily', name: 'Daily Needs', icon: '🟢', desc: 'Basic wants, yes/no, more, help' },
                  { id: 'food', name: 'Food & Drinks', icon: '🍎', desc: 'Meals, snacks, water, hunger' },
                  { id: 'emotions', name: 'Feelings & Emotions', icon: '💖', desc: 'Happy, sad, tired, calm' },
                  { id: 'activities', name: 'Play & Activities', icon: '🎨', desc: 'Games, school, outdoors, music' },
                  { id: 'social', name: 'Social & School', icon: '💬', desc: 'Greetings, friends, thank you' },
                  { id: 'emergency', name: 'Medical & Emergency', icon: '🚨', desc: 'Pain, hurt, need help immediately' },
                  { id: 'favorites', name: 'Starred Favorites', icon: '⭐', desc: 'Most spoken and saved cards' },
                ].map((catItem) => {
                  const isEnabled = (currentProfileConfig.assignedCategories || []).includes(catItem.id as CardCategory);
                  return (
                    <div
                      key={catItem.id}
                      onClick={() => handleToggleCategoryAssignment(catItem.id as CardCategory)}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isEnabled
                          ? 'bg-purple-50/60 border-purple-600 shadow-xs'
                          : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{catItem.icon}</span>
                        <div>
                          <h5 className="font-bold text-xs sm:text-sm text-slate-800">{catItem.name}</h5>
                          <p className="text-[11px] text-slate-500 mt-0.5">{catItem.desc}</p>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                        isEnabled ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-300 bg-slate-50'
                      }`}>
                        {isEnabled && <Check className="w-4 h-4 font-bold" />}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-sm bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xs"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
