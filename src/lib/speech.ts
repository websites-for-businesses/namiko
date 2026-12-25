export type SpeechStatus = 'idle' | 'playing' | 'no-voice' | 'unsupported' | 'error';

export interface SpeechState {
  activeId: string | null;
  status: SpeechStatus;
  message: string | null;
}

type Listener = (state: SpeechState) => void;

let currentState: SpeechState = {
  activeId: null,
  status: 'idle',
  message: null,
};

const listeners = new Set<Listener>();
let voicesLoaded = false;
let cachedJapaneseVoice: SpeechSynthesisVoice | null = null;
let playbackSeq = 0;
// Keep a strong reference to the active utterance to prevent premature GC in Safari/WebKit
let activeUtterance: SpeechSynthesisUtterance | null = null;

function notify() {
  for (const listener of listeners) {
    listener({ ...currentState });
  }
}

export function subscribeSpeech(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...currentState });
  return () => {
    listeners.delete(listener);
  };
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function selectPreferredJapaneseVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  // Prefer local ja-JP, then any ja-JP, then local ja*, then any ja*
  const jaJpVoices = voices.filter((v) => v.lang.toLowerCase() === 'ja-jp');
  if (jaJpVoices.length > 0) {
    return jaJpVoices.find((v) => v.localService) ?? jaJpVoices[0];
  }

  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  if (jaVoices.length > 0) {
    return jaVoices.find((v) => v.localService) ?? jaVoices[0];
  }

  return null;
}

function refreshVoices(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    voicesLoaded = true;
    cachedJapaneseVoice = selectPreferredJapaneseVoice(voices);
  }
  return cachedJapaneseVoice;
}

export function getJapaneseVoice(): SpeechSynthesisVoice | null {
  if (cachedJapaneseVoice) return cachedJapaneseVoice;
  return refreshVoices();
}

export function hasCheckedVoicesAndMissingJapanese(): boolean {
  if (!isSpeechSupported()) return true;
  const voice = getJapaneseVoice();
  if (!voicesLoaded) {
    // Voices haven't populated yet or browser loads them lazily on speak()
    return false;
  }
  return voice === null;
}

// Eagerly initialize voice discovery on module/page load
if (isSpeechSupported()) {
  refreshVoices();
  const handleVoicesChanged = () => {
    refreshVoices();
    notify();
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
}

export function stopPronunciation(): void {
  playbackSeq += 1;
  activeUtterance = null;
  if (isSpeechSupported() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
    window.speechSynthesis.cancel();
  }
  currentState = {
    activeId: null,
    status: 'idle',
    message: null,
  };
  notify();
}

export function speakJapaneseName(id: string, reading: string): void {
  const trimmed = reading.trim();
  if (!trimmed) {
    currentState = {
      activeId: id,
      status: 'error',
      message: 'No verified Japanese reading is available for this entry.',
    };
    notify();
    return;
  }

  if (!isSpeechSupported()) {
    currentState = {
      activeId: id,
      status: 'unsupported',
      message: 'Audio pronunciation is not supported in this browser.',
    };
    notify();
    return;
  }

  // Toggle off if clicking the currently playing item
  if (currentState.activeId === id && currentState.status === 'playing') {
    stopPronunciation();
    return;
  }

  const seq = ++playbackSeq;
  const synth = window.speechSynthesis;

  // Only cancel when actually speaking or queued to avoid unnecessary engine reset delay
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }
  if (synth.paused) {
    synth.resume();
  }

  const jaVoice = getJapaneseVoice();
  if (voicesLoaded && !jaVoice) {
    activeUtterance = null;
    currentState = {
      activeId: id,
      status: 'no-voice',
      message:
        'No Japanese (ja-JP) voice is installed in your browser or OS. Use the Hiragana and Romaji guide shown on the card.',
    };
    notify();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.lang = 'ja-JP';
  utterance.rate = 0.92;
  utterance.pitch = 1.0;
  if (jaVoice) {
    utterance.voice = jaVoice;
  }

  activeUtterance = utterance;
  currentState = {
    activeId: id,
    status: 'playing',
    message: null,
  };
  notify();

  utterance.onend = () => {
    if (playbackSeq !== seq) return;
    activeUtterance = null;
    currentState = {
      activeId: null,
      status: 'idle',
      message: null,
    };
    notify();
  };

  utterance.onerror = (event) => {
    if (playbackSeq !== seq) return;
    // 'interrupted' or 'canceled' happens when switching cards; not an error
    if (event.error === 'interrupted' || event.error === 'canceled') {
      return;
    }
    activeUtterance = null;
    currentState = {
      activeId: id,
      status: 'error',
      message:
        'Unable to play Japanese audio on this device. Please use the written Hiragana and Romaji pronunciation.',
    };
    notify();
  };

  try {
    synth.speak(utterance);
  } catch {
    if (playbackSeq === seq) {
      activeUtterance = null;
      currentState = {
        activeId: id,
        status: 'error',
        message: 'Speech playback failed in this browser.',
      };
      notify();
    }
  }
}
