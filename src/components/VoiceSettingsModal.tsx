import React, { useEffect, useState } from 'react';
import { X, Volume2, Sliders, Check, RotateCcw } from 'lucide-react';
import { VoicePreset, VoiceSettings } from '../types';
import { applyVoicePreset, getAvailableVoices, speakText, DEFAULT_VOICE_SETTINGS } from '../utils/speech';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onUpdateSettings: (settings: VoiceSettings) => void;
}

const PRESETS: { name: VoicePreset; label: string; desc: string; emoji: string }[] = [
  { name: 'Warm Adult', label: 'Warm Adult', desc: 'Normal pitch and smooth natural rate', emoji: '🧑' },
  { name: 'Enthusiastic Child', label: 'Enthusiastic Child', desc: 'Higher pitch and lively tempo', emoji: '🎈' },
  { name: 'Calm & Slow', label: 'Calm & Slow', desc: 'Relaxed tempo for clear comprehension', emoji: '🍃' },
  { name: 'Clear Storyteller', label: 'Storyteller', desc: 'Slightly elevated pitch with deliberate pacing', emoji: '📚' },
  { name: 'Tech Robot', label: 'Tech Robot', desc: 'Low pitch and fast technical rhythm', emoji: '🤖' },
  { name: 'High Pitch', label: 'High Voice', desc: 'Elevated soprano tone', emoji: '🎵' },
];

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [testSpeaking, setTestSpeaking] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const list = getAvailableVoices();
    setVoices(list);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoices(getAvailableVoices());
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePresetClick = (presetName: VoicePreset) => {
    const updated = applyVoicePreset(presetName, settings);
    onUpdateSettings(updated);
  };

  const handleSliderChange = (field: keyof VoiceSettings, val: number) => {
    onUpdateSettings({
      ...settings,
      [field]: val,
      preset: 'Custom'
    });
  };

  const handleVoiceURIChange = (uri: string) => {
    onUpdateSettings({
      ...settings,
      voiceURI: uri
    });
  };

  const handleToggleSoundFeedback = () => {
    onUpdateSettings({
      ...settings,
      soundFeedback: !settings.soundFeedback
    });
  };

  const handleReset = () => {
    onUpdateSettings(DEFAULT_VOICE_SETTINGS);
  };

  const handleTestVoice = () => {
    setTestSpeaking(true);
    speakText(
      "Hello! I am ready to communicate. How does my voice sound?",
      settings,
      undefined,
      () => setTestSpeaking(false)
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Voice Modulation & Audio</h3>
              <p className="text-xs text-indigo-100">Personalize speech pitch, rate, and vocal presets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {/* Voice Presets Grid */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
              Quick Voice Presets
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PRESETS.map((preset) => {
                const isActive = settings.preset === preset.name;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handlePresetClick(preset.name)}
                    className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between relative ${
                      isActive
                        ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xl">{preset.emoji}</span>
                      {isActive && <Check className="w-4 h-4 text-indigo-600 font-bold" />}
                    </div>
                    <div>
                      <p className={`font-bold text-xs sm:text-sm ${isActive ? 'text-indigo-950' : 'text-slate-800'}`}>
                        {preset.label}
                      </p>
                      <p className="text-[10px] text-slate-500 line-clamp-1">{preset.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders Section */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-3xl border border-slate-200/80 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Custom Sliders</span>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Default</span>
              </button>
            </div>

            {/* Pitch Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Voice Pitch (High / Low)</span>
                <span className="text-indigo-600 font-mono">{settings.pitch.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={settings.pitch}
                onChange={(e) => handleSliderChange('pitch', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Deep (0.5x)</span>
                <span>Normal (1.0x)</span>
                <span>High (2.0x)</span>
              </div>
            </div>

            {/* Rate Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Speech Speed / Rate</span>
                <span className="text-indigo-600 font-mono">{settings.rate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={settings.rate}
                onChange={(e) => handleSliderChange('rate', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Slow (0.5x)</span>
                <span>Natural (0.9x)</span>
                <span>Fast (1.5x)</span>
              </div>
            </div>

            {/* Volume Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Speech Volume</span>
                <span className="text-indigo-600 font-mono">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={settings.volume}
                onChange={(e) => handleSliderChange('volume', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>

          {/* Browser Voice Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Specific Browser Speech Voice
            </label>
            <select
              value={settings.voiceURI}
              onChange={(e) => handleVoiceURIChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 bg-white text-sm font-semibold outline-hidden"
            >
              <option value="">✨ Auto-Select Best Natural Voice</option>
              {voices.map((v) => (
                <option key={v.voiceURI || v.name} value={v.voiceURI || v.name}>
                  {v.name} ({v.lang}) {v.default ? ' - System Default' : ''}
                </option>
              ))}
            </select>
            {voices.length === 0 && (
              <p className="text-[11px] text-amber-600 mt-1">
                Note: Web Speech synthesis voices load from your device browser engine.
              </p>
            )}
          </div>

          {/* Audio Tap Feedback Switch */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <p className="font-bold text-sm text-slate-800">Sensory Audio Feedback</p>
              <p className="text-xs text-slate-500">Play a soft tactile audio tone when tapping picture cards</p>
            </div>
            <button
              type="button"
              onClick={handleToggleSoundFeedback}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.soundFeedback ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-md" />
            </button>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleTestVoice}
            disabled={testSpeaking}
            className="flex-1 py-3 px-4 rounded-2xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Volume2 className={`w-5 h-5 ${testSpeaking ? 'animate-bounce' : ''}`} />
            <span>{testSpeaking ? 'Testing Voice...' : '🔊 Test Current Voice'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-2xl font-bold text-sm bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
