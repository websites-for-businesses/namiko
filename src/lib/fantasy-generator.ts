import { FANTASY_NAMES } from '../data/fantasy-names';
import type {
  FantasyCharacterType,
  FantasyName,
  FantasyStyle,
  Gender,
  NameLength,
} from '../types/name';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface RootEntry {
  kana: string;
  romaji: string;
  concept: string;
}

const GENDER_FIRST_ROOTS: Record<Gender, RootEntry[]> = {
  female: [
    { kana: 'アリア', romaji: 'Aria', concept: 'lyrical melody' },
    { kana: 'セレナ', romaji: 'Serena', concept: 'serene starlight' },
    { kana: 'ルナ', romaji: 'Runa', concept: 'lunar glow' },
    { kana: 'ミア', romaji: 'Mia', concept: 'misty grace' },
    { kana: 'ユア', romaji: 'Yua', concept: 'gentle bond' },
    { kana: 'カエ', romaji: 'Kae', concept: 'autumn blossom' },
    { kana: 'ノア', romaji: 'Noa', concept: 'quiet sanctuary' },
    { kana: 'リナ', romaji: 'Rina', concept: 'jasmine chime' },
    { kana: 'レイラ', romaji: 'Reira', concept: 'nightveil' },
    { kana: 'サヤ', romaji: 'Saya', concept: 'crisp blade' },
    { kana: 'ナナ', romaji: 'Nana', concept: 'sevenfold echo' },
    { kana: 'マヤ', romaji: 'Maya', concept: 'arcane illusion' },
  ],
  male: [
    { kana: 'カイ', romaji: 'Kai', concept: 'oceanic resolve' },
    { kana: 'ジン', romaji: 'Jin', concept: 'swift gale' },
    { kana: 'リク', romaji: 'Riku', concept: 'steadfast earth' },
    { kana: 'ハク', romaji: 'Haku', concept: 'pale frost' },
    { kana: 'レオ', romaji: 'Reo', concept: 'lionheart' },
    { kana: 'ゼン', romaji: 'Zen', concept: 'calm focus' },
    { kana: 'シン', romaji: 'Shin', concept: 'true edge' },
    { kana: 'トウヤ', romaji: 'Toya', concept: 'winter night' },
    { kana: 'ケン', romaji: 'Ken', concept: 'tempered steel' },
    { kana: 'ソウマ', romaji: 'Soma', concept: 'soaring spirit' },
    { kana: 'シュン', romaji: 'Shun', concept: 'flash step' },
    { kana: 'ユウガ', romaji: 'Yuga', concept: 'regal poise' },
  ],
  unisex: [
    { kana: 'レン', romaji: 'Ren', concept: 'drifting lotus' },
    { kana: 'レイ', romaji: 'Rei', concept: 'clear resonance' },
    { kana: 'ソラ', romaji: 'Sora', concept: 'open sky' },
    { kana: 'ナギ', romaji: 'Nagi', concept: 'still waters' },
    { kana: 'トワ', romaji: 'Towa', concept: 'timeless echo' },
    { kana: 'アキ', romaji: 'Aki', concept: 'amber twilight' },
    { kana: 'シオン', romaji: 'Shion', concept: 'aster bloom' },
    { kana: 'キリ', romaji: 'Kiri', concept: 'silver mist' },
    { kana: 'ゼロ', romaji: 'Zero', concept: 'zero-point' },
    { kana: 'クロ', romaji: 'Kuro', concept: 'obsidian shadow' },
    { kana: 'ユキ', romaji: 'Yuki', concept: 'winter snow' },
    { kana: 'ハル', romaji: 'Haru', concept: 'vernal dawn' },
  ],
};

const STYLE_SURNAMES: Record<FantasyStyle, RootEntry[]> = {
  celestial: [
    { kana: 'ホシノ', romaji: 'Hoshino', concept: 'starfield' },
    { kana: 'アマノ', romaji: 'Amano', concept: 'celestial vault' },
    { kana: 'セレス', romaji: 'Seresu', concept: 'astral plane' },
    { kana: 'ツキミ', romaji: 'Tsukimi', concept: 'moonwatch' },
    { kana: 'アストラ', romaji: 'Asutora', concept: 'starlight' },
  ],
  dark: [
    { kana: 'クロガネ', romaji: 'Kurogane', concept: 'black iron' },
    { kana: 'カゲヤマ', romaji: 'Kageyama', concept: 'shadow peak' },
    { kana: 'ヤミモリ', romaji: 'Yamimori', concept: 'duskwood' },
    { kana: 'ノクス', romaji: 'Nokusu', concept: 'midnight veil' },
    { kana: 'ヨザクラ', romaji: 'Yozakura', concept: 'night blossom' },
  ],
  elemental: [
    { kana: 'ホムラ', romaji: 'Homura', concept: 'ember flame' },
    { kana: 'ミズハ', romaji: 'Mizuha', concept: 'tidal wave' },
    { kana: 'カザハ', romaji: 'Kazaha', concept: 'wind leaf' },
    { kana: 'ライコウ', romaji: 'Raiko', concept: 'thunderclap' },
    { kana: 'ヒョウガ', romaji: 'Hyoga', concept: 'glacier' },
  ],
  ancient: [
    { kana: 'カグラ', romaji: 'Kagura', concept: 'sacred rite' },
    { kana: 'タカマガ', romaji: 'Takamaga', concept: 'high mythos' },
    { kana: 'ミコト', romaji: 'Mikoto', concept: 'ancient decree' },
    { kana: 'イザナ', romaji: 'Izana', concept: 'primordial lore' },
    { kana: 'ヤマト', romaji: 'Yamato', concept: 'olden realm' },
  ],
  cyber: [
    { kana: 'サイファ', romaji: 'Saifa', concept: 'cipher grid' },
    { kana: 'ネオ', romaji: 'Neo', concept: 'neon district' },
    { kana: 'ヴァル', romaji: 'Varu', concept: 'pulse core' },
    { kana: 'クロノ', romaji: 'Kurono', concept: 'chrono-link' },
    { kana: 'アーク', romaji: 'Aku', concept: 'arc circuit' },
  ],
};

const ARCHETYPE_DESCRIPTIONS: Record<FantasyCharacterType, string> = {
  warrior: 'combatant or blade-wielder',
  mage: 'arcane caster or mystic',
  noble: 'noble house or royal figure',
  spirit: 'ethereal spirit or guardian',
  shadow: 'rogue, scout, or shadow operative',
  wanderer: 'drifter, explorer, or sky-pilot',
};

function buildFallbackNames(
  gender: 'any' | Gender,
  characterType: 'any' | FantasyCharacterType,
  fantasyStyle: 'any' | FantasyStyle,
  length: 'any' | NameLength,
  needed: number,
  existingKeys: Set<string>
): FantasyName[] {
  const genders: Gender[] = gender === 'any' ? ['female', 'male', 'unisex'] : [gender];
  const styles: FantasyStyle[] =
    fantasyStyle === 'any'
      ? ['celestial', 'dark', 'elemental', 'ancient', 'cyber']
      : [fantasyStyle];
  const roleLabel =
    characterType === 'any' ? 'fantasy character' : ARCHETYPE_DESCRIPTIONS[characterType];

  const candidates: FantasyName[] = [];

  for (const g of genders) {
    const roots = GENDER_FIRST_ROOTS[g];
    for (const st of styles) {
      const surnames = STYLE_SURNAMES[st];

      if (length === 'short') {
        // Short: single evocative Katakana name or compact 2-3 mora form
        for (const r of roots) {
          const key = r.romaji.toLowerCase();
          if (existingKeys.has(key)) continue;
          existingKeys.add(key);
          candidates.push({
            id: `fan-fb-${g}-${st}-${r.romaji.toLowerCase()}`,
            displayScript: r.kana,
            kanaReading: r.kana,
            romaji: r.romaji,
            loreMeaning: `Fictional Japanese-inspired ${st} name for a ${roleLabel}, evoking ${r.concept}.`,
            gender: g,
            characterType: characterType === 'any' ? ['wanderer'] : [characterType],
            fantasyStyle: [st],
            length: 'short',
            pronunciationReading: r.kana,
          });
        }
      } else {
        // Long or Any: two-part Japanese-inspired Katakana pairing
        for (const r of roots) {
          for (const s of surnames) {
            const romaji = `${s.romaji} ${r.romaji}`;
            const key = romaji.toLowerCase();
            if (existingKeys.has(key)) continue;
            existingKeys.add(key);
            const display = `${s.kana}・${r.kana}`;
            const reading = `${s.kana} ${r.kana}`;
            candidates.push({
              id: `fan-fb-${g}-${st}-${s.romaji.toLowerCase()}-${r.romaji.toLowerCase()}`,
              displayScript: display,
              kanaReading: reading,
              romaji,
              loreMeaning: `Fictional Japanese-inspired ${st} name for a ${roleLabel}, blending ${s.concept} with ${r.concept}.`,
              gender: g,
              characterType: characterType === 'any' ? ['wanderer'] : [characterType],
              fantasyStyle: [st],
              length: 'long',
              pronunciationReading: reading,
            });
          }
        }
      }
    }
  }

  return shuffle(candidates).slice(0, needed);
}

export function generateFantasyNames(
  gender: 'any' | Gender,
  characterType: 'any' | FantasyCharacterType,
  fantasyStyle: 'any' | FantasyStyle,
  length: 'any' | NameLength,
  count: number
): FantasyName[] {
  const exactMatches = FANTASY_NAMES.filter((n) => {
    const gOk = gender === 'any' || n.gender === gender;
    const cOk = characterType === 'any' || n.characterType.includes(characterType);
    const sOk = fantasyStyle === 'any' || n.fantasyStyle.includes(fantasyStyle);
    const lOk = length === 'any' || n.length === length;
    return gOk && cOk && sOk && lOk;
  });

  const picked = shuffle(exactMatches).slice(0, count);
  const usedKeys = new Set(picked.map((p) => p.romaji.toLowerCase()));

  if (picked.length < count) {
    const fallback = buildFallbackNames(
      gender,
      characterType,
      fantasyStyle,
      length,
      count - picked.length,
      usedKeys
    );
    return [...picked, ...fallback];
  }

  return picked;
}
