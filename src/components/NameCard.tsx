import { useEffect, useState } from 'preact/hooks';
import { speakJapaneseName, subscribeSpeech, type SpeechState } from '../lib/speech';
import { isFavorite, subscribeFavorites, toggleFavorite } from '../lib/favorites';
import type { Gender } from '../types/name';

export interface NameCardProps {
  id: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  kanjiBreakdown?: string;
  gender: Gender;
  nameType: 'first' | 'last' | 'full' | 'fantasy';
  pronunciationReading: string;
  isFictional?: boolean;
  surnamePart?: {
    kanji: string;
    hiragana: string;
    romaji: string;
    meaning: string;
  };
  givenPart?: {
    kanji: string;
    hiragana: string;
    romaji: string;
    meaning: string;
  };
  onFavoriteChange?: () => void;
}

const GENDER_LABELS: Record<Gender, string> = {
  female: 'Female',
  male: 'Male',
  unisex: 'Unisex',
};

const TYPE_LABELS: Record<NameCardProps['nameType'], string> = {
  first: 'First name',
  last: 'Last name',
  full: 'Full name · Surname first',
  fantasy: 'Fictional · Inspired',
};

export default function NameCard(props: NameCardProps) {
  const [speech, setSpeech] = useState<SpeechState>({
    activeId: null,
    status: 'idle',
    message: null,
  });
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const unsubSpeech = subscribeSpeech(setSpeech);
    const unsubFavs = subscribeFavorites(() => {
      setSaved(isFavorite(props.id));
    });
    return () => {
      unsubSpeech();
      unsubFavs();
    };
  }, [props.id]);

  const isThisPlaying = speech.activeId === props.id && speech.status === 'playing';
  const hasSpeechWarning =
    speech.activeId === props.id &&
    (speech.status === 'no-voice' || speech.status === 'unsupported' || speech.status === 'error');

  const handleSpeak = () => {
    speakJapaneseName(props.id, props.pronunciationReading);
  };

  const handleCopy = async () => {
    const text = `${props.kanji} (${props.hiragana} · ${props.romaji}) — ${props.meaning}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  const handleToggleFavorite = () => {
    const next = toggleFavorite({
      id: props.id,
      kanji: props.kanji,
      hiragana: props.hiragana,
      romaji: props.romaji,
      meaning: props.meaning,
      gender: props.gender,
      nameType: props.nameType,
      pronunciationReading: props.pronunciationReading,
      isFictional: props.isFictional,
    });
    setSaved(next);
    props.onFavoriteChange?.();
  };

  return (
    <article class="flex flex-col justify-between rounded-[12px] border border-hairline bg-canvas-elevated p-5 sm:p-6 whisper-shadow">
      <div>
        {/* Top Meta Row */}
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="inline-flex items-center rounded-[6px] border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-xs font-medium uppercase tracking-wider text-body">
              {GENDER_LABELS[props.gender]}
            </span>
            <span class="inline-flex items-center rounded-[6px] border border-hairline bg-canvas px-2.5 py-0.5 font-mono text-xs font-medium uppercase tracking-wider text-mute">
              {TYPE_LABELS[props.nameType]}
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${props.romaji} (${props.kanji})`}
              class="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-hairline bg-canvas-elevated px-2.5 text-xs font-medium text-ink hover:bg-hairline-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
            >
              {copied ? (
                <>
                  <svg class="h-3.5 w-3.5 text-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span class="text-link">Copied</span>
                </>
              ) : (
                <>
                  <svg class="h-3.5 w-3.5 text-body" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${props.romaji} from favorites` : `Save ${props.romaji} to favorites`}
              class={`inline-flex h-8 w-8 items-center justify-center rounded-[6px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
                saved
                  ? 'border-ink bg-primary text-on-primary'
                  : 'border-hairline bg-canvas-elevated text-body hover:bg-hairline-soft hover:text-ink'
              }`}
            >
              <svg
                class="h-4 w-4"
                viewBox="0 0 24 24"
                fill={saved ? 'currentColor' : 'none'}
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
          </div>
        </div>

        {/* 1. Prominent Japanese Kanji */}
        <div class="mt-4">
          <p class="font-jp text-3xl sm:text-[34px] font-semibold leading-tight tracking-tight text-ink">
            {props.kanji}
          </p>
        </div>

        {/* 2. Reading & Pronunciation Bar (Kanji -> Hiragana -> Romaji -> Audio) */}
        <div class="mt-3 flex items-center justify-between gap-3 rounded-[8px] border border-hairline bg-canvas px-3.5 py-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span class="font-jp text-base font-medium text-body">{props.hiragana}</span>
              <span class="text-hairline" aria-hidden="true">·</span>
              <span class="text-lg font-semibold tracking-tight text-ink">{props.romaji}</span>
            </div>
            <p class="mt-0.5 font-mono text-xs text-mute">
              Pronunciation: {props.romaji} ({props.hiragana})
            </p>
          </div>

          <button
            type="button"
            onClick={handleSpeak}
            aria-label={`Listen to pronunciation of ${props.romaji}`}
            aria-pressed={isThisPlaying}
            class={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
              isThisPlaying
                ? 'border-link bg-link-soft text-link-deep dark:text-link'
                : 'border-hairline bg-canvas-elevated text-ink hover:bg-hairline-soft'
            }`}
          >
            {isThisPlaying ? (
              <>
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
                <span>Playing</span>
              </>
            ) : (
              <>
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
                <span>Listen</span>
              </>
            )}
          </button>
        </div>

        {/* Graceful Speech Warning (if no Japanese voice / unsupported) */}
        {hasSpeechWarning && speech.message && (
          <p
            role="status"
            class="mt-2 rounded-[6px] border border-hairline bg-warning-soft px-3 py-2 text-xs text-warning-deep"
          >
            {speech.message}
          </p>
        )}

        {/* 3. Meaning Section */}
        <div class="mt-4 border-t border-hairline pt-3.5">
          <p class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
            {props.isFictional ? 'Fictional Lore / Concept' : 'Meaning'}
          </p>
          <p class="mt-1 text-sm sm:text-[15px] leading-relaxed text-ink">{props.meaning}</p>

          {props.kanjiBreakdown && (
            <p class="mt-1.5 text-xs sm:text-sm text-body">{props.kanjiBreakdown}</p>
          )}

          {props.surnamePart && props.givenPart && (
            <div class="mt-3 grid grid-cols-1 gap-2 rounded-[8px] border border-hairline bg-hairline-soft/60 p-3 text-xs sm:grid-cols-2">
              <div>
                <span class="font-mono text-[11px] uppercase tracking-wider text-mute">Surname (Family)</span>
                <p class="mt-0.5 text-sm font-medium text-ink">
                  <span class="font-jp">{props.surnamePart.kanji}</span> · {props.surnamePart.romaji}
                </p>
                <p class="mt-0.5 text-xs text-body">{props.surnamePart.meaning}</p>
              </div>
              <div>
                <span class="font-mono text-[11px] uppercase tracking-wider text-mute">Given (First)</span>
                <p class="mt-0.5 text-sm font-medium text-ink">
                  <span class="font-jp">{props.givenPart.kanji}</span> · {props.givenPart.romaji}
                </p>
                <p class="mt-0.5 text-xs text-body">{props.givenPart.meaning}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
