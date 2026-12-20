import { useEffect, useState } from 'preact/hooks';
import { convertEnglishName, type ConversionResult } from '../lib/converter';
import { speakJapaneseName, subscribeSpeech, type SpeechState } from '../lib/speech';

const EXAMPLES = ['Michael', 'Sarah', 'Emily', 'Liam', 'Sophia', 'Daniel'];

export default function NameConverter() {
  const [input, setInput] = useState('Sophia');
  const [result, setResult] = useState<ConversionResult | null>(() => convertEnglishName('Sophia'));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speech, setSpeech] = useState<SpeechState>({
    activeId: null,
    status: 'idle',
    message: null,
  });

  useEffect(() => {
    return subscribeSpeech(setSpeech);
  }, []);

  const handleConvert = (value: string) => {
    setInput(value);
    setResult(convertEnglishName(value));
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const speechId = 'converter-output';
  const isPlaying = speech.activeId === speechId && speech.status === 'playing';
  const hasSpeechWarning =
    speech.activeId === speechId &&
    (speech.status === 'no-voice' || speech.status === 'unsupported' || speech.status === 'error');

  return (
    <div class="space-y-6">
      <div class="rounded-[16px] border border-hairline bg-canvas-elevated p-5 sm:p-7 whisper-shadow">
        <label
          for="english-name-input"
          class="block font-mono text-[11px] font-medium uppercase tracking-wider text-mute"
        >
          Enter Your English Name
        </label>
        <div class="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="english-name-input"
            type="text"
            value={input}
            onInput={(e) => handleConvert((e.target as HTMLInputElement).value)}
            placeholder="e.g., Michael, Sarah, Emily..."
            maxLength={60}
            class="h-11 flex-1 rounded-[6px] border border-hairline bg-canvas px-3.5 text-base text-ink placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
          />
          <button
            type="button"
            onClick={() => handleConvert(input)}
            class="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-on-primary hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
          >
            Convert Name
          </button>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-1.5">
          <span class="font-mono text-[11px] text-mute">Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => handleConvert(ex)}
              class="rounded-full border border-hairline bg-canvas px-2.5 py-1 text-xs font-medium text-body hover:bg-hairline-soft hover:text-ink cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {result ? (
        <div class="space-y-4">
          {/* Primary Katakana Card */}
          <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-6 whisper-shadow">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="inline-flex items-center rounded-[6px] border border-hairline bg-canvas px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-ink">
                  Standard Japanese (Katakana)
                </span>
                {result.isExactDictionaryMatch && (
                  <span class="inline-flex items-center rounded-[6px] bg-link-soft px-2 py-0.5 font-mono text-[11px] font-medium text-link-deep dark:text-link">
                    Common Standard Spelling
                  </span>
                )}
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('katakana', result.katakana)}
                  class="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-hairline bg-canvas-elevated px-2.5 text-xs font-medium text-ink hover:bg-hairline-soft cursor-pointer"
                >
                  {copiedKey === 'katakana' ? 'Copied!' : 'Copy Katakana'}
                </button>
                <button
                  type="button"
                  onClick={() => speakJapaneseName(speechId, result.hiragana)}
                  aria-label={`Listen to pronunciation of ${result.katakana}`}
                  class={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium cursor-pointer ${
                    isPlaying
                      ? 'border-link bg-link-soft text-link-deep dark:text-link'
                      : 'border-hairline bg-canvas-elevated text-ink hover:bg-hairline-soft'
                  }`}
                >
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  <span>{isPlaying ? 'Playing' : 'Listen'}</span>
                </button>
              </div>
            </div>

            <p class="mt-4 font-jp text-4xl sm:text-5xl font-semibold tracking-tight text-ink">
              {result.katakana}
            </p>

            <div class="mt-4 grid grid-cols-1 gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
              <div class="flex items-center justify-between rounded-[8px] border border-hairline bg-canvas px-3.5 py-2.5">
                <div>
                  <span class="font-mono text-[10px] uppercase tracking-wider text-mute">
                    Hiragana (Phonetic)
                  </span>
                  <p class="font-jp text-lg font-medium text-ink">{result.hiragana}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('hiragana', result.hiragana)}
                  class="rounded-[6px] border border-hairline bg-canvas-elevated px-2.5 py-1 text-xs font-medium text-body hover:text-ink cursor-pointer"
                >
                  {copiedKey === 'hiragana' ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div class="rounded-[8px] border border-hairline bg-canvas px-3.5 py-2.5">
                <span class="font-mono text-[10px] uppercase tracking-wider text-mute">
                  Japanese Pronunciation (Romaji)
                </span>
                <p class="text-lg font-medium text-ink">{result.romaji}</p>
              </div>
            </div>

            {hasSpeechWarning && speech.message && (
              <p
                role="status"
                class="mt-3 rounded-[6px] border border-hairline bg-warning-soft px-3 py-2 text-xs text-warning-deep"
              >
                {speech.message}
              </p>
            )}
          </div>

          {/* Creative Ateji Section */}
          {result.atejiSuggestions.length > 0 && (
            <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-6">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-base font-semibold text-ink">
                  Creative Ateji (Phonetic Kanji Inspiration)
                </h3>
                <span class="rounded-[6px] border border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-mute">
                  Creative Alternative · Not Official
                </span>
              </div>
              <p class="mt-1.5 text-sm text-body">
                Foreign names do not have direct Kanji translations. Below are optional <em>ateji</em> (sound-based Kanji) pairings inspired by your name’s syllables for creative use only.
              </p>

              <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.atejiSuggestions.map((alt, idx) => (
                  <div
                    key={alt.kanji + idx}
                    class="flex items-start justify-between gap-3 rounded-[8px] border border-hairline bg-canvas p-3.5"
                  >
                    <div>
                      <p class="font-jp text-2xl font-semibold text-ink">{alt.kanji}</p>
                      <p class="mt-1 text-xs text-body">{alt.breakdown}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(`ateji-${idx}`, alt.kanji)}
                      class="shrink-0 rounded-[6px] border border-hairline bg-canvas-elevated px-2.5 py-1 text-xs font-medium text-ink hover:bg-hairline-soft cursor-pointer"
                    >
                      {copiedKey === `ateji-${idx}` ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-6 text-center text-sm text-body">
          Type an English name using letters A–Z to see its Japanese Katakana and Hiragana representation.
        </div>
      )}
    </div>
  );
}
