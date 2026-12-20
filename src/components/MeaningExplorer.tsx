import { useState } from 'preact/hooks';
import { AUTHENTIC_NAMES, MEANING_THEMES } from '../data/authentic-names';
import type { Gender, MeaningTheme, NameType } from '../types/name';
import NameCard from './NameCard';

export default function MeaningExplorer() {
  const [selectedTheme, setSelectedTheme] = useState<'all' | MeaningTheme>('love');
  const [gender, setGender] = useState<'all' | Gender>('all');
  const [nameType, setNameType] = useState<'all' | NameType>('all');

  const filtered = AUTHENTIC_NAMES.filter((item) => {
    const themeOk = selectedTheme === 'all' || item.themes.includes(selectedTheme);
    const genderOk = gender === 'all' || item.gender === gender;
    const typeOk = nameType === 'all' || item.nameType === nameType;
    return themeOk && genderOk && typeOk;
  });

  const activeThemeMeta = MEANING_THEMES.find((t) => t.id === selectedTheme);

  return (
    <div class="space-y-8">
      {/* Theme Pills */}
      <div class="rounded-[16px] border border-hairline bg-canvas-elevated p-5 sm:p-6 whisper-shadow">
        <p class="font-mono text-[11px] font-medium uppercase tracking-wider text-mute">
          Select a Meaning Theme
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTheme('all')}
            aria-pressed={selectedTheme === 'all'}
            class={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium cursor-pointer ${
              selectedTheme === 'all'
                ? 'border-ink bg-primary text-on-primary'
                : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
            }`}
          >
            All Meanings
          </button>
          {MEANING_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setSelectedTheme(theme.id)}
              aria-pressed={selectedTheme === theme.id}
              class={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium cursor-pointer ${
                selectedTheme === theme.id
                  ? 'border-ink bg-primary text-on-primary'
                  : 'border-hairline bg-canvas text-body hover:bg-hairline-soft hover:text-ink'
              }`}
            >
              <span class="font-jp text-xs opacity-80" aria-hidden="true">
                {theme.kanjiAccent}
              </span>
              <span>{theme.label}</span>
            </button>
          ))}
        </div>

        {/* Simple Gender & Name Type Filters */}
        <div class="mt-5 flex flex-wrap items-center gap-4 border-t border-hairline pt-4">
          <div class="flex items-center gap-2">
            <label for="exp-gender" class="font-mono text-[11px] uppercase tracking-wider text-mute">
              Gender
            </label>
            <select
              id="exp-gender"
              value={gender}
              onChange={(e) => setGender((e.target as HTMLSelectElement).value as 'all' | Gender)}
              class="h-9 rounded-[6px] border border-hairline bg-canvas px-2.5 text-sm text-ink"
            >
              <option value="all">All</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <label for="exp-type" class="font-mono text-[11px] uppercase tracking-wider text-mute">
              Type
            </label>
            <select
              id="exp-type"
              value={nameType}
              onChange={(e) => setNameType((e.target as HTMLSelectElement).value as 'all' | NameType)}
              class="h-9 rounded-[6px] border border-hairline bg-canvas px-2.5 text-sm text-ink"
            >
              <option value="all">All Types</option>
              <option value="first">First Names</option>
              <option value="last">Last Names</option>
            </select>
          </div>
        </div>
      </div>

      {/* Theme Header */}
      <div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 class="text-xl font-semibold tracking-tight text-ink">
            {activeThemeMeta ? `${activeThemeMeta.label} Names (${activeThemeMeta.kanjiAccent})` : 'All Authentic Names'}
          </h2>
          {activeThemeMeta && (
            <p class="mt-1 text-sm text-body">{activeThemeMeta.description}</p>
          )}
        </div>
        <p class="font-mono text-xs uppercase tracking-wider text-mute" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'name' : 'names'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-8 text-center">
          <p class="text-base font-medium text-ink">No names match those filters</p>
          <button
            type="button"
            onClick={() => {
              setGender('all');
              setNameType('all');
            }}
            class="mt-3 inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-on-primary cursor-pointer"
          >
            Show All in Theme
          </button>
        </div>
      ) : (
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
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
            />
          ))}
        </div>
      )}
    </div>
  );
}
