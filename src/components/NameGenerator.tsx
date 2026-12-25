import { useEffect, useState } from 'preact/hooks';
import { AUTHENTIC_NAMES } from '../data/authentic-names';
import type {
  AuthenticName,
  Gender,
  GeneratedDisplayName,
  NameLength,
  NamingStyle,
} from '../types/name';
import NameCard from './NameCard';

type SelectedNameType = 'first' | 'last' | 'full';
type SelectedLength = 'any' | NameLength;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface GenerationOutput {
  items: GeneratedDisplayName[];
  totalAvailable: number;
}

function generateNameResults(
  gender: Gender,
  nameType: SelectedNameType,
  style: NamingStyle,
  length: SelectedLength,
  count: number
): GenerationOutput {
  const firstPool = AUTHENTIC_NAMES.filter((n) => n.nameType === 'first');
  const lastPool = AUTHENTIC_NAMES.filter((n) => n.nameType === 'last');

  const filterFirst = (n: AuthenticName) => {
    const genderMatch = n.gender === gender;
    const styleMatch = n.style.includes(style);
    const lengthMatch = length === 'any' || n.length === length;
    return genderMatch && styleMatch && lengthMatch;
  };

  const filterLast = (n: AuthenticName) => {
    const styleMatch = n.style.includes(style);
    const lengthMatch = length === 'any' || n.length === length;
    return styleMatch && lengthMatch;
  };

  if (nameType === 'first') {
    const matches = firstPool.filter(filterFirst);
    const items = shuffleArray(matches)
      .slice(0, count)
      .map((n) => ({
        id: n.id,
        kanji: n.kanji,
        hiragana: n.hiragana,
        romaji: n.romaji,
        meaning: n.meaning,
        kanjiBreakdown: n.kanjiBreakdown,
        gender: n.gender,
        nameType: 'first' as const,
        pronunciationReading: n.pronunciationReading,
      }));
    return { items, totalAvailable: matches.length };
  }

  if (nameType === 'last') {
    const matches = lastPool.filter(filterLast);
    const items = shuffleArray(matches)
      .slice(0, count)
      .map((n) => ({
        id: n.id,
        kanji: n.kanji,
        hiragana: n.hiragana,
        romaji: n.romaji,
        meaning: n.meaning,
        kanjiBreakdown: n.kanjiBreakdown,
        gender: 'unisex' as const,
        nameType: 'last' as const,
        pronunciationReading: n.pronunciationReading,
      }));
    return { items, totalAvailable: matches.length };
  }

  // Full name: Japanese surname-first order (Surname + Given Name)
  const givenMatches = firstPool.filter(filterFirst);
  const matchingSurnames = lastPool.filter(filterLast);
  // If style+length narrows surnames too tightly, fall back to style-matched surnames, then all authentic surnames
  const surnamePool =
    matchingSurnames.length > 0
      ? matchingSurnames
      : lastPool.filter((n) => n.style.includes(style)).length > 0
        ? lastPool.filter((n) => n.style.includes(style))
        : lastPool;

  if (givenMatches.length === 0 || surnamePool.length === 0) {
    return { items: [], totalAvailable: 0 };
  }

  // Build all unique (surname, given) pairs without duplicates
  const allPairs: Array<{ surname: AuthenticName; given: AuthenticName }> = [];
  for (const given of givenMatches) {
    for (const surname of surnamePool) {
      allPairs.push({ surname, given });
    }
  }

  const picked = shuffleArray(allPairs).slice(0, count);
  const items: GeneratedDisplayName[] = picked.map(({ surname, given }) => ({
    id: `full-${surname.id}-${given.id}`,
    kanji: `${surname.kanji} ${given.kanji}`,
    hiragana: `${surname.hiragana} ${given.hiragana}`,
    romaji: `${surname.romaji} ${given.romaji}`,
    meaning: `${surname.meaning} + ${given.meaning}`,
    gender: given.gender,
    nameType: 'full',
    pronunciationReading: `${surname.pronunciationReading} ${given.pronunciationReading}`,
    surnamePart: {
      kanji: surname.kanji,
      hiragana: surname.hiragana,
      romaji: surname.romaji,
      meaning: surname.meaning,
    },
    givenPart: {
      kanji: given.kanji,
      hiragana: given.hiragana,
      romaji: given.romaji,
      meaning: given.meaning,
    },
  }));

  return { items, totalAvailable: allPairs.length };
}

export default function NameGenerator() {
  const [gender, setGender] = useState<Gender>('female');
  const [nameType, setNameType] = useState<SelectedNameType>('full');
  const [style, setStyle] = useState<NamingStyle>('popular');
  const [length, setLength] = useState<SelectedLength>('any');
  const [count, setCount] = useState<number>(5);
  const [results, setResults] = useState<GeneratedDisplayName[]>([]);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const runGeneration = (
    g = gender,
    nt = nameType,
    st = style,
    len = length,
    cnt = count
  ) => {
    const { items, totalAvailable: available } = generateNameResults(g, nt, st, len, cnt);
    setResults(items);
    setTotalAvailable(available);
    setStatusMessage(
      items.length > 0
        ? `Showing ${items.length} authentic Japanese ${items.length === 1 ? 'name' : 'names'}.`
        : 'No verified names match this exact filter combination.'
    );
  };

  useEffect(() => {
    runGeneration();
  }, []);

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    runGeneration();
  };

  const isPartialResult = results.length > 0 && results.length < count;

  return (
    <section aria-label="Japanese Name Generator" class="space-y-8">
      {/* Control Panel */}
      <form
        onSubmit={handleSubmit}
        class="rounded-[16px] border border-hairline bg-canvas-elevated p-5 sm:p-7 whisper-shadow"
      >
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Gender */}
          <fieldset>
            <legend class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Gender
            </legend>
            <div class="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 'female', label: 'Female' },
                  { value: 'male', label: 'Male' },
                  { value: 'unisex', label: 'Unisex' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGender(opt.value)}
                  aria-pressed={gender === opt.value}
                  class={`h-10 rounded-[6px] border px-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
                    gender === opt.value
                      ? 'border-ink bg-primary text-on-primary'
                      : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Name Type */}
          <fieldset>
            <legend class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Name Type
            </legend>
            <div class="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 'first', label: 'First' },
                  { value: 'last', label: 'Last' },
                  { value: 'full', label: 'Full' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setNameType(opt.value)}
                  aria-pressed={nameType === opt.value}
                  class={`h-10 rounded-[6px] border px-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
                    nameType === opt.value
                      ? 'border-ink bg-primary text-on-primary'
                      : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Naming Style */}
          <div>
            <label
              for="gen-style"
              class="block font-mono text-xs font-medium uppercase tracking-wider text-mute"
            >
              Naming Style
            </label>
            <select
              id="gen-style"
              value={style}
              onChange={(e) => setStyle((e.target as HTMLSelectElement).value as NamingStyle)}
              class="mt-2 h-10 w-full rounded-[6px] border border-hairline bg-canvas px-3 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <option value="popular">Popular</option>
              <option value="traditional">Traditional</option>
              <option value="modern">Modern</option>
              <option value="rare">Rare &amp; Unique</option>
            </select>
          </div>

          {/* Name Length */}
          <fieldset>
            <legend class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Name Length
            </legend>
            <div class="mt-2 grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 'any', label: 'Any' },
                  { value: 'short', label: 'Short' },
                  { value: 'long', label: 'Long' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLength(opt.value)}
                  aria-pressed={length === opt.value}
                  class={`h-10 rounded-[6px] border px-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
                    length === opt.value
                      ? 'border-ink bg-primary text-on-primary'
                      : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Number of Results (1, 5, 10) */}
          <fieldset>
            <legend class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Number of Results
            </legend>
            <div class="mt-2 grid grid-cols-3 gap-1.5">
              {[1, 5, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  aria-pressed={count === num}
                  class={`h-10 rounded-[6px] border px-2 font-mono text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
                    count === num
                      ? 'border-ink bg-primary text-on-primary'
                      : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Submit CTA */}
          <div class="flex items-end">
            <button
              type="submit"
              class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm sm:text-base font-medium text-on-primary hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
            >
              <span>Generate Names</span>
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </form>

      {/* Results Header */}
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-mono text-xs uppercase tracking-wider text-mute" aria-live="polite">
            {statusMessage}
          </p>
          {nameType === 'full' && results.length > 0 && (
            <p class="mt-1 text-sm text-body">
              Displayed in authentic Japanese order: <strong class="text-ink">Surname first</strong>, followed by Given name.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => runGeneration()}
          class="inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-hairline bg-canvas-elevated px-3.5 text-sm font-medium text-ink hover:bg-hairline-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          <span>Generate Another Set</span>
        </button>
      </div>

      {/* Partial Results Notice */}
      {isPartialResult && (
        <div
          role="status"
          class="rounded-[10px] border border-hairline bg-canvas-elevated px-4 py-3 text-sm text-body whisper-shadow"
        >
          Showing all <strong class="text-ink">{totalAvailable}</strong> verified{' '}
          {totalAvailable === 1 ? 'record' : 'records'} matching your selected filters (you requested {count}). NamiNames never fabricates names to fill missing slots.
        </div>
      )}

      {/* Results Grid */}
      {results.length === 0 ? (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-8 text-center whisper-shadow">
          <p class="text-base font-semibold text-ink">No verified matches for that exact combination</p>
          <p class="mt-1.5 text-sm text-body">
            NamiNames only displays authentic Japanese names from our verified dataset rather than fabricating combinations. Try switching Name Length to "Any" or choosing another style.
          </p>
          <button
            type="button"
            onClick={() => {
              setLength('any');
              runGeneration(gender, nameType, style, 'any', count);
            }}
            class="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-on-primary cursor-pointer"
          >
            Reset Length Filter
          </button>
        </div>
      ) : (
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          {results.map((item) => (
            <NameCard
              key={item.id}
              id={item.id}
              kanji={item.kanji}
              hiragana={item.hiragana}
              romaji={item.romaji}
              meaning={item.meaning}
              kanjiBreakdown={item.kanjiBreakdown}
              gender={item.gender}
              nameType={item.nameType}
              pronunciationReading={item.pronunciationReading}
              surnamePart={item.surnamePart}
              givenPart={item.givenPart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
