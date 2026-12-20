export type Gender = 'female' | 'male' | 'unisex';
export type NameType = 'first' | 'last';
export type NamingStyle = 'traditional' | 'modern' | 'popular' | 'rare';
export type NameLength = 'short' | 'long';

export type MeaningTheme =
  | 'love'
  | 'nature'
  | 'beauty'
  | 'strength'
  | 'happiness'
  | 'moon'
  | 'sun'
  | 'flowers'
  | 'water'
  | 'light'
  | 'wisdom'
  | 'peace';

export interface AuthenticName {
  id: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  kanjiBreakdown?: string;
  gender: Gender;
  nameType: NameType;
  style: NamingStyle[];
  length: NameLength;
  themes: MeaningTheme[];
  /** Explicit verified Japanese reading used for Web Speech API (ja-JP) */
  pronunciationReading: string;
  source: string;
}

export interface GeneratedDisplayName {
  id: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  kanjiBreakdown?: string;
  gender: Gender;
  nameType: 'first' | 'last' | 'full';
  styleLabel?: string;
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
}

export type FantasyCharacterType =
  | 'warrior'
  | 'mage'
  | 'noble'
  | 'spirit'
  | 'shadow'
  | 'wanderer';

export type FantasyStyle =
  | 'celestial'
  | 'dark'
  | 'elemental'
  | 'ancient'
  | 'cyber';

export interface FantasyName {
  id: string;
  displayScript: string;
  kanaReading: string;
  romaji: string;
  loreMeaning: string;
  gender: Gender;
  characterType: FantasyCharacterType[];
  fantasyStyle: FantasyStyle[];
  length: NameLength;
  pronunciationReading: string;
}

export interface SavedFavorite {
  id: string;
  kanji: string;
  hiragana: string;
  romaji: string;
  meaning: string;
  gender: Gender;
  nameType: 'first' | 'last' | 'full' | 'fantasy';
  pronunciationReading: string;
  isFictional?: boolean;
  savedAt: string;
}
