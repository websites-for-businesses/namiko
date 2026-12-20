import { useEffect, useState } from 'preact/hooks';
import { generateFantasyNames } from '../lib/fantasy-generator';
import type {
  FantasyCharacterType,
  FantasyName,
  FantasyStyle,
  Gender,
  NameLength,
} from '../types/name';
import NameCard from './NameCard';

export default function FantasyGenerator() {
  const [gender, setGender] = useState<'any' | Gender>('any');
  const [characterType, setCharacterType] = useState<'any' | FantasyCharacterType>('any');
  const [fantasyStyle, setFantasyStyle] = useState<'any' | FantasyStyle>('any');
  const [length, setLength] = useState<'any' | NameLength>('any');
  const [count, setCount] = useState<number>(5);
  const [results, setResults] = useState<FantasyName[]>([]);

  const generate = (
    g = gender,
    ct = characterType,
    fs = fantasyStyle,
    len = length,
    cnt = count
  ) => {
    setResults(generateFantasyNames(g, ct, fs, len, cnt));
  };

  useEffect(() => {
    generate();
  }, []);

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    generate();
  };

  return (
    <div class="space-y-8">
      {/* Clear Fictional Distinction Notice */}
      <div class="rounded-[12px] border border-hairline bg-canvas-elevated px-4 py-3.5 text-sm text-body whisper-shadow">
        <strong class="font-semibold text-ink">Fictional &amp; Creative Names:</strong> These names are Japanese-inspired creations for anime, games, and fiction—never presented as historically or culturally authentic Japanese names.
      </div>

      <form
        onSubmit={handleSubmit}
        class="rounded-[16px] border border-hairline bg-canvas-elevated p-5 sm:p-7 whisper-shadow"
      >
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label for="fan-gender" class="block font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Gender
            </label>
            <select
              id="fan-gender"
              value={gender}
              onChange={(e) => setGender((e.target as HTMLSelectElement).value as 'any' | Gender)}
              class="mt-2 h-10 w-full rounded-[6px] border border-hairline bg-canvas px-3 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <option value="any">Any</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>

          <div>
            <label for="fan-role" class="block font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Character Type
            </label>
            <select
              id="fan-role"
              value={characterType}
              onChange={(e) => setCharacterType((e.target as HTMLSelectElement).value as 'any' | FantasyCharacterType)}
              class="mt-2 h-10 w-full rounded-[6px] border border-hairline bg-canvas px-3 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <option value="any">Any Archetype</option>
              <option value="warrior">Warrior / Ronin</option>
              <option value="mage">Mage / Mystic</option>
              <option value="noble">Noble / Royal</option>
              <option value="spirit">Spirit / Celestial</option>
              <option value="shadow">Shadow / Rogue</option>
              <option value="wanderer">Wanderer / Pilot</option>
            </select>
          </div>

          <div>
            <label for="fan-style" class="block font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Fantasy Style
            </label>
            <select
              id="fan-style"
              value={fantasyStyle}
              onChange={(e) => setFantasyStyle((e.target as HTMLSelectElement).value as 'any' | FantasyStyle)}
              class="mt-2 h-10 w-full rounded-[6px] border border-hairline bg-canvas px-3 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <option value="any">Any Style</option>
              <option value="celestial">Celestial / Starlit</option>
              <option value="dark">Dark / Shadow</option>
              <option value="elemental">Elemental</option>
              <option value="ancient">Ancient / Mythic</option>
              <option value="cyber">Cyberpunk / Sci-Fi</option>
            </select>
          </div>

          <div>
            <label for="fan-length" class="block font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Name Length
            </label>
            <select
              id="fan-length"
              value={length}
              onChange={(e) => setLength((e.target as HTMLSelectElement).value as 'any' | NameLength)}
              class="mt-2 h-10 w-full rounded-[6px] border border-hairline bg-canvas px-3 text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-link"
            >
              <option value="any">Any Length</option>
              <option value="short">Short</option>
              <option value="long">Long</option>
            </select>
          </div>

          <fieldset>
            <legend class="font-mono text-xs font-medium uppercase tracking-wider text-mute">
              Results
            </legend>
            <div class="mt-2 grid grid-cols-3 gap-1.5">
              {[1, 5, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  aria-pressed={count === num}
                  class={`h-10 rounded-[6px] border font-mono text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer ${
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

          <div class="flex items-end">
            <button
              type="submit"
              class="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm sm:text-base font-medium text-on-primary hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
            >
              Generate Fantasy Names
            </button>
          </div>
        </div>
      </form>

      <div class="flex items-center justify-between">
        <p class="font-mono text-xs uppercase tracking-wider text-mute" aria-live="polite">
          Showing {results.length} Japanese-inspired {results.length === 1 ? 'name' : 'names'}
        </p>
        <button
          type="button"
          onClick={() => generate()}
          class="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-hairline bg-canvas-elevated px-3.5 text-sm font-medium text-ink hover:bg-hairline-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-link cursor-pointer"
        >
          Regenerate
        </button>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        {results.map((item) => (
          <NameCard
            key={item.id}
            id={item.id}
            kanji={item.displayScript}
            hiragana={item.kanaReading}
            romaji={item.romaji}
            meaning={item.loreMeaning}
            gender={item.gender}
            nameType="fantasy"
            pronunciationReading={item.pronunciationReading}
            isFictional={true}
          />
        ))}
      </div>
    </div>
  );
}
