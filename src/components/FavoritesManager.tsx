import { useEffect, useState } from 'preact/hooks';
import {
  clearAllFavorites,
  exportFavoritesAsCsv,
  exportFavoritesAsJson,
  subscribeFavorites,
} from '../lib/favorites';
import type { SavedFavorite } from '../types/name';
import NameCard from './NameCard';

export default function FavoritesManager() {
  const [favorites, setFavorites] = useState<SavedFavorite[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const unsub = subscribeFavorites((items) => {
      setFavorites(items);
      setLoaded(true);
    });
    return unsub;
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Remove all saved favorite names from this browser?')) {
      clearAllFavorites();
    }
  };

  return (
    <div class="space-y-6">
      {/* LocalStorage Notice & Backup Actions */}
      <div class="flex flex-col gap-4 rounded-[12px] border border-hairline bg-canvas-elevated p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1">
          <p class="text-sm font-medium text-ink">
            Stored locally in your browser ({favorites.length} saved)
          </p>
          <p class="text-xs leading-relaxed text-body">
            No account required. Favorites stay in this browser’s <code>localStorage</code> and do not sync across devices. Export a backup anytime.
          </p>
        </div>

        {favorites.length > 0 && (
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => exportFavoritesAsJson(favorites)}
              class="inline-flex h-9 items-center rounded-[6px] border border-hairline bg-canvas px-3 text-xs font-medium text-ink hover:bg-hairline-soft cursor-pointer"
            >
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => exportFavoritesAsCsv(favorites)}
              class="inline-flex h-9 items-center rounded-[6px] border border-hairline bg-canvas px-3 text-xs font-medium text-ink hover:bg-hairline-soft cursor-pointer"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              class="inline-flex h-9 items-center rounded-[6px] border border-hairline bg-canvas px-3 text-xs font-medium text-error hover:bg-hairline-soft cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {!loaded ? (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-8 text-center text-sm text-mute">
          Loading saved favorites…
        </div>
      ) : favorites.length === 0 ? (
        <div class="rounded-[12px] border border-hairline bg-canvas-elevated p-10 text-center">
          <p class="font-jp text-3xl font-semibold text-mute" aria-hidden="true">名</p>
          <h2 class="mt-3 text-lg font-semibold text-ink">No saved names yet</h2>
          <p class="mt-1 text-sm text-body">
            Click the heart icon on any name card in the generator, meaning explorer, or fantasy tool to save it here.
          </p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href="/"
              class="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-on-primary"
            >
              Open Name Generator
            </a>
            <a
              href="/japanese-name-meanings/"
              class="inline-flex h-10 items-center rounded-full border border-hairline bg-canvas px-5 text-sm font-medium text-ink hover:bg-hairline-soft"
            >
              Explore Meanings
            </a>
          </div>
        </div>
      ) : (
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          {favorites.map((fav) => (
            <NameCard
              key={fav.id}
              id={fav.id}
              kanji={fav.kanji}
              hiragana={fav.hiragana}
              romaji={fav.romaji}
              meaning={fav.meaning}
              gender={fav.gender}
              nameType={fav.nameType}
              pronunciationReading={fav.pronunciationReading}
              isFictional={fav.isFictional}
            />
          ))}
        </div>
      )}
    </div>
  );
}
