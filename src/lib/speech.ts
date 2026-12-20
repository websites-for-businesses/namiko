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

export function getJapaneseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Prefer exact ja-JP voice, then any ja* voice
  const exact = voices.find((v) => v.lang.toLowerCase() === 'ja-jp');
  if (exact) return exact;
  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
  return prefix ?? null;
}

export function hasCheckedVoicesAndMissingJapanese(): boolean {
  if (!isSpeechSupported()) return true;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    // Voices haven't loaded yet or browser doesn't expose list beforehand
    return false;
  }
  voicesLoaded = true;
  return getJapaneseVoice() === null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    voicesLoaded = true;
    notify();
  });
}

export function stopPronunciation(): void {
  if (isSpeechSupported()) {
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

  // If clicking the currently playing item, stop it (toggle behavior)
  if (currentState.activeId === id && currentState.status === 'playing') {
    stopPronunciation();
    return;
  }

  // Always cancel any active or queued utterances before starting a new one
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const jaVoice = getJapaneseVoice();

  if ((voicesLoaded || voices.length > 0) && !jaVoice) {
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

  currentState = {
    activeId: id,
    status: 'playing',
    message: null,
  };
  notify();

  utterance.onend = () => {
    if (currentState.activeId === id) {
      currentState = {
        activeId: null,
        status: 'idle',
        message: null,
      };
      notify();
    }
  };

  utterance.onerror = (event) => {
    // 'interrupted' or 'canceled' happens when switching cards; not an error
    if (event.error === 'interrupted' || event.error === 'canceled') {
      return;
    }
    if (currentState.activeId === id) {
      currentState = {
        activeId: id,
        status: 'error',
        message:
          'Unable to play Japanese audio on this device. Please use the written Hiragana and Romaji pronunciation.',
      };
      notify();
    }
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    currentState = {
      activeId: id,
      status: 'error',
      message: 'Speech playback failed in this browser.',
    };
    notify();
  }
}
