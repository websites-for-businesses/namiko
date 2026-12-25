import type { SavedFavorite } from '../types/name';

const STORAGE_KEY = 'namiko_favorites_v1';
const EVENT_NAME = 'namiko:favorites-changed';

export function getFavorites(): SavedFavorite[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavoritesList(list: SavedFavorite[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: list }));
  } catch {
    // Ignore storage quota errors
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().some((item) => item.id === id);
}

export function toggleFavorite(item: Omit<SavedFavorite, 'savedAt'>): boolean {
  const current = getFavorites();
  const exists = current.some((fav) => fav.id === item.id);
  if (exists) {
    const next = current.filter((fav) => fav.id !== item.id);
    saveFavoritesList(next);
    return false;
  } else {
    const next: SavedFavorite[] = [
      { ...item, savedAt: new Date().toISOString() },
      ...current,
    ];
    saveFavoritesList(next);
    return true;
  }
}

export function removeFavorite(id: string): SavedFavorite[] {
  const next = getFavorites().filter((fav) => fav.id !== id);
  saveFavoritesList(next);
  return next;
}

export function clearAllFavorites(): void {
  saveFavoritesList([]);
}

export function subscribeFavorites(callback: (items: SavedFavorite[]) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback(getFavorites());
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  callback(getFavorites());
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

export function exportFavoritesAsJson(items: SavedFavorite[]): void {
  const blob = new Blob([JSON.stringify(items, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, `naminames-favorites-${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportFavoritesAsCsv(items: SavedFavorite[]): void {
  const headers = ['Kanji/Script', 'Hiragana/Reading', 'Romaji', 'Meaning', 'Gender', 'Type', 'Saved At'];
  const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = items.map((item) =>
    [
      item.kanji,
      item.hiragana,
      item.romaji,
      item.meaning,
      item.gender,
      item.nameType,
      item.savedAt,
    ]
      .map(escape)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, `naminames-favorites-${new Date().toISOString().slice(0, 10)}.csv`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
