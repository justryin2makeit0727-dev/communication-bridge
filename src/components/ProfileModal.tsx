import React, { useState } from 'react';
import { X, User, Plus, Check, Sliders, Volume2, Trash2, Edit3, Shield, Sparkles, FolderDown, FolderUp, Award } from 'lucide-react';
import { AgeGroup, ProfileRole, UserProfile, VoicePreset, VoiceSettings } from '../types';
import { loadProfiles, saveProfile, deleteProfile, getActiveProfileId, setActiveProfileId } from '../utils/storage';
import { speakText, DEFAULT_VOICE_SETTINGS } from '../utils/speech';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onProfilesUpdated: (profiles: UserProfile[]) => void;
  onOpenVoiceSettings: () => void;
}

const AVATAR_OPTIONS = [
  '🧒', '👧', '👦', '👩‍🦰', '👨‍🦱', '🧓', '👩‍🏫', '👨‍⚕️', 
  '🤖', '🦁', '🐼', '🦊', '🐱', '🦄', '🚀', '🌟'
];

const PRESET_OPTIONS: VoicePreset[] = [
  'Warm Adult', 'Enthusiastic Child', 'Calm & Slow', 'Clear Storyteller', 'Tech Robot', 'High Pitch'
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  onSelectProfile,
  onProfilesUpdated,
  onOpenVoiceSettings,
}) => {
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [testSpeaking, setTestSpeaking] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

  const handleStartCreate = () => {
    const newProfile: UserProfile = {
      id: `profile-${Date.now()}`,
      name: '',
      avatar: '🧒',
      ageGroup: 'child',
      role: 'user',
      voiceSettings: { ...DEFAULT_VOICE_SETTINGS, preset: 'Enthusiastic Child', pitch: 1.2 },
      customCards: [],
      assignedCategories: ['daily', 'food', 'emotions', 'activities', 'social', 'emergency', 'favorites'],
      stats: { wordsSpoken: 0, gameScore: 0, streakDays: 1, lastActive: Date.now(), starsEarned: 0 }
    };
    setEditingProfile(newProfile);
    setIsCreatingNew(true);
  };

  const handleStartEdit = (profile: UserProfile, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingProfile({ ...profile });
    setIsCreatingNew(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !editingProfile.name.trim()) return;

    const updated = saveProfile(editingProfile);
    onProfilesUpdated(updated);
    if (isCreatingNew) {
      onSelectProfile(editingProfile.id);
    }
    setEditingProfile(null);
    setIsCreatingNew(false);
  };

  const handleDeleteProfile = (profileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (profiles.length <= 1) {
      alert('You must keep at least one profile.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this profile?')) {
      const updated = deleteProfile(profileId);
      onProfilesUpdated(updated);
      if (activeProfileId === profileId) {
        onSelectProfile(updated[0].id);
      }
      if (editingProfile?.id === profileId) {
        setEditingProfile(null);
      }
    }
  };

  const handleTestVoice = (settings: VoiceSettings) => {
    setTestSpeaking(true);
    speakText(
      `Hi! My name is ${editingProfile?.name || 'Leo'}. I am ready to communicate!`,
      settings,
      undefined,
      () => setTestSpeaking(false)
    );
  };

  const handleExportProfileDeck = (profile: UserProfile, e: React.MouseEvent) => {
    e.stopPropagation();
    const data = {
      profileName: profile.name,
      avatar: profile.avatar,
      voiceSettings: profile.voiceSettings,
      customCards: profile.customCards,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-aac-deck.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportMessage(`✅ Saved ${profile.name}'s card deck & voice settings!`);
    setTimeout(() => setExportMessage(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">User Profile System</h3>
              <p className="text-xs text-purple-100">Switch communicators, custom avatars & preferred voice presets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {exportMessage && (
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-900 font-bold text-xs text-center border border-emerald-300 animate-fadeIn">
              {exportMessage}
            </div>
          )}

          {/* EDIT OR CREATE FORM */}
          {editingProfile ? (
            <form onSubmit={handleSaveProfile} className="bg-slate-50 p-5 rounded-3xl border border-slate-200 flex flex-col gap-4 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                  <span className="text-2xl">{editingProfile.avatar}</span>
                  <span>{isCreatingNew ? 'Create New Profile' : `Edit Profile: ${editingProfile.name}`}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Cancel
                </button>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Profile Name
                </label>
                <input
                  type="text"
                  value={editingProfile.name}
                  onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                  placeholder="e.g. Leo (Home) or Mia (School)"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-sm focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Custom Avatar
                </label>
                <div className="grid grid-cols-8 gap-2 bg-white p-3 rounded-2xl border border-slate-200">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setEditingProfile({ ...editingProfile, avatar: emoji })}
                      className={`w-9 h-9 rounded-xl text-xl flex items-center justify-center transition-transform ${
                        editingProfile.avatar === emoji ? 'bg-indigo-600 text-white scale-110 shadow-md' : 'hover:bg-slate-100'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Age Group & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Age Group
                  </label>
                  <select
                    value={editingProfile.ageGroup}
                    onChange={(e) => setEditingProfile({ ...editingProfile, ageGroup: e.target.value as AgeGroup })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-xs outline-hidden"
                  >
                    <option value="toddler">🍼 Toddler (Ages 1-3)</option>
                    <option value="child">🧒 Child (Ages 4-11)</option>
                    <option value="teen">👧 Teen / Youth (12-17)</option>
                    <option value="adult">🧑 Adult / Senior</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Profile Role
                  </label>
                  <select
                    value={editingProfile.role}
                    onChange={(e) => setEditingProfile({ ...editingProfile, role: e.target.value as ProfileRole })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-xs outline-hidden"
                  >
                    <option value="user">🗣️ Communicator (AAC User)</option>
                    <option value="caregiver">👩‍🏫 Caregiver / Teacher / Parent</option>
                  </select>
                </div>
              </div>

              {/* Preferred Voice Preset & Pitch */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Preferred Voice Preset</span>
                  <button
                    type="button"
                    onClick={() => handleTestVoice(editingProfile.voiceSettings)}
                    disabled={testSpeaking}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${testSpeaking ? 'animate-bounce' : ''}`} />
                    <span>{testSpeaking ? 'Speaking...' : 'Test Voice'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PRESET_OPTIONS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEditingProfile({
                        ...editingProfile,
                        voiceSettings: { ...editingProfile.voiceSettings, preset }
                      })}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                        editingProfile.voiceSettings.preset === preset
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 mt-1">
                  <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                      <span>Pitch</span>
                      <span>{editingProfile.voiceSettings.pitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={editingProfile.voiceSettings.pitch}
                      onChange={(e) => setEditingProfile({
                        ...editingProfile,
                        voiceSettings: { ...editingProfile.voiceSettings, pitch: parseFloat(e.target.value) }
                      })}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                      <span>Speed Rate</span>
                      <span>{editingProfile.voiceSettings.rate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={editingProfile.voiceSettings.rate}
                      onChange={(e) => setEditingProfile({
                        ...editingProfile,
                        voiceSettings: { ...editingProfile.voiceSettings, rate: parseFloat(e.target.value) }
                      })}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  className="px-4 py-2 rounded-xl font-bold text-xs bg-slate-200 text-slate-700 hover:bg-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-xs bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                >
                  Save Profile
                </button>
              </div>
            </form>
          ) : (
            /* LIST OF PROFILES */
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-800">Select Active Communicator</h4>
                  <p className="text-xs text-slate-500">Each profile saves custom cards, voice speed, and game badges</p>
                </div>
                <button
                  onClick={handleStartCreate}
                  className="px-3.5 py-2 rounded-xl font-bold text-xs bg-indigo-600 text-white hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New Profile</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {profiles.map((profile) => {
                  const isActive = profile.id === activeProfileId;
                  return (
                    <div
                      key={profile.id}
                      onClick={() => {
                        onSelectProfile(profile.id);
                      }}
                      className={`p-4 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 relative ${
                        isActive
                          ? 'bg-indigo-50/70 border-indigo-600 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-md ${
                          isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {profile.avatar}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-extrabold text-sm text-slate-900">{profile.name}</h5>
                            {isActive && (
                              <span className="bg-indigo-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Check className="w-3 h-3" /> Active
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-semibold mt-1">
                            <span className="capitalize bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                              {profile.role === 'caregiver' ? '👩‍🏫 Caregiver' : `🧒 ${profile.ageGroup}`}
                            </span>
                            <span>•</span>
                            <span>🗣️ {profile.voiceSettings.preset}</span>
                            <span>•</span>
                            <span>⭐ {profile.stats.starsEarned || 0} Stars</span>
                          </div>
                        </div>
                      </div>

                      {/* Profile Action Controls */}
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => handleExportProfileDeck(profile, e)}
                          title="Export custom cards deck for this profile"
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <FolderDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleStartEdit(profile, e)}
                          title="Edit profile & voice settings"
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteProfile(profile.id, e)}
                            title="Delete profile"
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Caregiver Access Notice */}
          <div className="p-4 rounded-3xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-2 font-bold">
              <Shield className="w-4 h-4 text-indigo-600" />
              <span>Need deep customization or speech reports?</span>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenVoiceSettings();
              }}
              className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
            >
              <span>Voice Sliders</span>
              <span>→</span>
            </button>
          </div>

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
