import { useEffect, useState } from 'preact/hooks';
import { analyzeNameMeaning, type MeaningAnalysisResult } from '../lib/meaning-finder';
import { speakJapaneseName, subscribeSpeech, type SpeechState } from '../lib/speech';

const QUICK_EXAMPLES = [
  { label: 'Sophia', desc: 'English' },
  { label: '桜', desc: 'Kanji' },
  { label: '結衣', desc: 'Kanji' },
  { label: 'はると', desc: 'Hiragana' },
  { label: 'マイケル', desc: 'Katakana' },
];

export default function MeaningFinder() {
  const [query, setQuery] = useState('Sophia');
  const [result, setResult] = useState<MeaningAnalysisResult | null>(() =>
    analyzeNameMeaning('Sophia')
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [speech, setSpeech] = useState<SpeechState>({
    activeId: null,
    status: 'idle',
    message: null,
  });

  useEffect(() => {
    return subscribeSpeech(setSpeech);
  }, []);

  const handleAnalyze = (value: string) => {
    setQuery(value);
    setResult(analyzeNameMeaning(value));
  };

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    setResult(analyzeNameMeaning(query));
  };

  const handleClear = () => {
    setQuery('');
    setResult(null);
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

  const speechId = 'meaning-finder-audio';
  const isPlaying = speech.activeId === speechId && speech.status === 'playing';
  const hasSpeechWarning =
    speech.activeId === speechId &&
    (speech.status === 'no-voice' || speech.status === 'unsupported' || speech.status === 'error');

  return (
    <div class="space-y-8">
      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        class="rounded-[16px] border border-hairline bg-canvas-elevated p-5 sm:p-7 whisper-shadow"
      >
        <label
          for="meaning-finder-input"
          class="block font-mono text-xs font-medium uppercase tracking-wider text-mute"
        >
          Enter a Name (English, Kanji, Hiragana, or Katakana)
        </label>

        <div class="mt-2.5 flex flex-col gap-3 sm:flex-row">
          <input
            id="meaning-finder-input"
            type="text"
            value={query}
            onInput={(e) => handleAnalyze((e.target as HTMLInputElement).value)}
            placeholder="e.g., Sophia, 桜, 結衣, はると, マイケル..."
            maxLength={60}
            class="h-11 flex-1 rounded-[6px] border border-hairline bg-canvas px-3.5 text-base text-ink placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
          />

          <div class="flex items-center gap-2">
            <button
              type="submit"
              class="inline-flex h-11 flex-1 sm:flex-none items-center justify-center rounded-full bg-primary px-6 text-sm sm:text-base font-medium text-on-primary hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
            >
              Analyze
            </button>
            {query && (
              <button
                type="button"
                onClick={handleClear}
                class="inline-flex h-11 items-center justify-center rounded-[6px] border border-hairline bg-canvas px-4 text-sm font-medium text-body hover:bg-hairline-soft hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div class="mt-3.5 flex flex-wrap items-center gap-2">
          <span class="font-mono text-xs text-mute">Try:</span>
          {QUICK_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => handleAnalyze(ex.label)}
              class="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas px-3 py-1 text-xs font-medium text-body hover:bg-hairline-soft hover:text-ink cursor-pointer"
            >
              <span class="font-jp text-ink">{ex.label}</span>
              <span class="text-mute">· {ex.desc}</span>
            </button>
          ))}
        </div>
      </form>

      {/* Result Card */}
      {result ? (
        <article class="rounded-[16px] border border-hairline bg-canvas-elevated p-6 sm:p-8 whisper-shadow space-y-6">
          {/* Header & Actions */}
          <div class="flex flex-col gap-4 border-b border-hairline pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span class="inline-flex items-center rounded-[6px] border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-xs font-medium uppercase tracking-wider text-body">
                Detected: {result.scriptLabel}
              </span>
              <h2 class="mt-3 font-jp text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                {result.katakana ?? result.input}
              </h2>
              {result.katakana && (
                <p class="mt-1 text-sm text-body">
                  Original English input: <strong class="text-ink">{result.input}</strong>
                </p>
              )}
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    'main',
                    `${result.katakana ?? result.input}${result.romaji ? ` (${result.romaji})` : ''} — ${result.culturalInterpretation}`
                  )
                }
                class="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-hairline bg-canvas px-3 text-xs sm:text-sm font-medium text-ink hover:bg-hairline-soft cursor-pointer"
              >
                {copiedKey === 'main' ? 'Copied!' : 'Copy Result'}
              </button>

              {result.reliableAudioReading && (
                <button
                  type="button"
                  onClick={() => speakJapaneseName(speechId, result.reliableAudioReading!)}
                  aria-label={`Listen to Japanese pronunciation of ${result.input}`}
                  class={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs sm:text-sm font-medium cursor-pointer ${
                    isPlaying
                      ? 'border-link bg-link-soft text-link-deep dark:text-link'
                      : 'border-hairline bg-canvas text-ink hover:bg-hairline-soft'
                  }`}
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  <span>{isPlaying ? 'Playing' : 'Listen'}</span>
                </button>
              )}
            </div>
          </div>

          {hasSpeechWarning && speech.message && (
            <p
              role="status"
              class="rounded-[8px] border border-hairline bg-warning-soft px-3.5 py-2.5 text-xs sm:text-sm text-warning-deep"
            >
              {speech.message}
            </p>
          )}

          {/* Pronunciation & Reading Grid */}
          {(result.katakana || result.hiragana || result.romaji) && (
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {result.katakana && (
                <div class="rounded-[10px] border border-hairline bg-canvas p-4">
                  <p class="font-mono text-xs uppercase tracking-wider text-mute">Katakana</p>
                  <p class="mt-1 font-jp text-2xl font-semibold text-ink">{result.katakana}</p>
                </div>
              )}
              {result.hiragana && (
                <div class="rounded-[10px] border border-hairline bg-canvas p-4">
                  <p class="font-mono text-xs uppercase tracking-wider text-mute">Hiragana Reading</p>
                  <p class="mt-1 font-jp text-xl font-semibold text-ink">{result.hiragana}</p>
                </div>
              )}
              {result.romaji && (
                <div class="rounded-[10px] border border-hairline bg-canvas p-4">
                  <p class="font-mono text-xs uppercase tracking-wider text-mute">Romaji Pronunciation</p>
                  <p class="mt-1 text-xl font-semibold text-ink">{result.romaji}</p>
                </div>
              )}
            </div>
          )}

          {/* Pronunciation Explanation */}
          <div class="space-y-1.5">
            <h3 class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Pronunciation
            </h3>
            <p class="text-sm sm:text-base leading-relaxed text-ink">
              {result.pronunciationExplanation}
            </p>
          </div>

          {/* Cultural Interpretation / Meaning */}
          <div class="space-y-1.5 border-t border-hairline pt-5">
            <h3 class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Meaning &amp; Cultural Interpretation
            </h3>
            <p class="text-sm sm:text-base leading-relaxed text-ink">
              {result.culturalInterpretation}
            </p>
            <p class="mt-2 rounded-[8px] border border-hairline bg-hairline-soft/60 px-3.5 py-2.5 text-xs sm:text-sm text-body">
              {result.honestyNote}
            </p>
          </div>

          {/* Individual Kanji Breakdown (for Kanji input) */}
          {result.kanjiCharacters.length > 0 && (
            <div class="space-y-3 border-t border-hairline pt-5">
              <h3 class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
                Individual Kanji Characters
              </h3>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.kanjiCharacters.map((kc, i) => (
                  <div
                    key={kc.char + i}
                    class="flex items-center gap-3.5 rounded-[10px] border border-hairline bg-canvas p-3.5"
                  >
                    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-hairline bg-canvas-elevated font-jp text-2xl font-semibold text-ink">
                      {kc.char}
                    </span>
                    <div>
                      <p class="text-sm font-medium text-ink">
                        {kc.meaning ?? 'Character meaning not in our local Kanji reference'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matching Authentic Names (for Kanji or Kana input) */}
          {result.authenticMatches.length > 0 && (
            <div class="space-y-3 border-t border-hairline pt-5">
              <h3 class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
                Verified Japanese Name Matches ({result.authenticMatches.length})
              </h3>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.authenticMatches.map((m) => (
                  <div
                    key={m.id}
                    class="rounded-[10px] border border-hairline bg-canvas p-4 space-y-1.5"
                  >
                    <div class="flex items-baseline justify-between gap-2">
                      <span class="font-jp text-xl font-semibold text-ink">{m.kanji}</span>
                      <span class="font-mono text-xs uppercase text-mute">{m.gender} · {m.nameType}</span>
                    </div>
                    <p class="text-sm text-body">
                      <span class="font-jp">{m.hiragana}</span> · {m.romaji}
                    </p>
                    <p class="text-sm text-ink">{m.meaning}</p>
                    {m.kanjiBreakdown && (
                      <p class="text-xs text-body">{m.kanjiBreakdown}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Creative Ateji Approximations (for English input only) */}
          {result.atejiSuggestions && result.atejiSuggestions.length > 0 && (
            <div class="space-y-3 border-t border-hairline pt-5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="text-base font-semibold text-ink">
                  Creative Kanji Approximations (Ateji)
                </h3>
                <span class="rounded-[6px] border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-xs uppercase tracking-wider text-mute">
                  Creative Only · Not Authentic Equivalent
                </span>
              </div>
              <p class="text-sm text-body">
                These are purely sound-based Kanji pairings for creative inspiration—not official translations or traditional Japanese names.
              </p>
              <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.atejiSuggestions.map((alt, idx) => (
                  <div
                    key={alt.kanji + idx}
                    class="flex items-start justify-between gap-3 rounded-[10px] border border-hairline bg-canvas p-4"
                  >
                    <div>
                      <p class="font-jp text-2xl font-semibold text-ink">{alt.kanji}</p>
                      <p class="mt-1 text-xs sm:text-sm text-body">{alt.breakdown}</p>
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
        </article>
      ) : (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-8 text-center text-sm sm:text-base text-body whisper-shadow">
          Enter an English name (like <strong>Sophia</strong>) or a Japanese name in Kanji, Hiragana, or Katakana (like <strong>桜</strong> or <strong>はると</strong>) and click <strong>Analyze</strong>.
        </div>
      )}
    </div>
  );
}
