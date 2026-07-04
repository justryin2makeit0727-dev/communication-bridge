import { VoiceSettings } from '../types';

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  pitch: 1.0,
  rate: 0.9,
  volume: 1.0,
  voiceURI: '',
  preset: 'Warm Adult',
  soundFeedback: true,
};

// Subtle Web Audio synth click for sensory motor feedback
let audioCtx: AudioContext | null = null;

export function playTapSound(frequency = 520, type: OscillatorType = 'sine', duration = 0.04) {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, audioCtx.currentTime + duration);
    
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio context errors if browser blocks autoplay before interaction
  }
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().sort((a, b) => {
    if (a.lang.startsWith('en') && !b.lang.startsWith('en')) return -1;
    if (!a.lang.startsWith('en') && b.lang.startsWith('en')) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function applyVoicePreset(presetName: VoiceSettings['preset'], current: VoiceSettings): VoiceSettings {
  switch (presetName) {
    case 'Warm Adult':
      return { ...current, pitch: 1.0, rate: 0.9, preset: 'Warm Adult' };
    case 'Enthusiastic Child':
      return { ...current, pitch: 1.4, rate: 1.1, preset: 'Enthusiastic Child' };
    case 'Calm & Slow':
      return { ...current, pitch: 0.9, rate: 0.7, preset: 'Calm & Slow' };
    case 'Clear Storyteller':
      return { ...current, pitch: 1.1, rate: 0.85, preset: 'Clear Storyteller' };
    case 'Tech Robot':
      return { ...current, pitch: 0.6, rate: 1.2, preset: 'Tech Robot' };
    case 'High Pitch':
      return { ...current, pitch: 1.8, rate: 1.0, preset: 'High Pitch' };
    default:
      return { ...current, preset: 'Custom' };
  }
}

export function speakText(
  text: string,
  settings: VoiceSettings,
  onStart?: () => void,
  onEnd?: () => void,
  onWord?: (charIndex: number, wordLength: number) => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onStart) onStart();
    setTimeout(() => { if (onEnd) onEnd(); }, 1500);
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  if (!text || text.trim() === '') {
    if (onEnd) onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.pitch = settings.pitch;
  utterance.rate = settings.rate;
  utterance.volume = settings.volume;

  const voices = getAvailableVoices();
  if (settings.voiceURI && voices.length > 0) {
    const found = voices.find(v => v.voiceURI === settings.voiceURI || v.name === settings.voiceURI);
    if (found) utterance.voice = found;
  } else if (voices.length > 0) {
    // Prefer clean English voice if available
    const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Daniel')));
    if (enVoice) utterance.voice = enVoice;
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis error or canceled:', e);
    if (onEnd) onEnd();
  };

  if (onWord) {
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        onWord(event.charIndex, event.charLength || 5);
      }
    };
  }

  window.speechSynthesis.speak(utterance);
}
