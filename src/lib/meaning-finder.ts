import { AUTHENTIC_NAMES } from '../data/authentic-names';
import type { AuthenticName } from '../types/name';
import {
  convertEnglishName,
  katakanaToHiragana,
  katakanaToRomaji,
} from './converter';

export type DetectedScript = 'english' | 'kanji' | 'hiragana' | 'katakana' | 'mixed';

export interface KanjiCharInfo {
  char: string;
  meaning: string | null;
}

export interface MeaningAnalysisResult {
  input: string;
  detectedScript: DetectedScript;
  scriptLabel: string;
  // Phonetic / pronunciation fields
  katakana?: string;
  hiragana?: string;
  romaji?: string;
  pronunciationExplanation: string;
  reliableAudioReading?: string;
  // Semantic / cultural interpretation
  authenticMatches: AuthenticName[];
  kanjiCharacters: KanjiCharInfo[];
  culturalInterpretation: string;
  honestyNote: string;
  atejiSuggestions?: Array<{ kanji: string; breakdown: string }>;
}

const KANJI_MEANINGS: Record<string, string> = {
  愛: 'love, affection',
  美: 'beauty, grace',
  桜: 'cherry blossom',
  花: 'flower, blossom',
  陽: 'sunlight, warmth, positive energy',
  月: 'moon, month',
  星: 'star',
  海: 'sea, ocean',
  空: 'sky, emptiness, openness',
  光: 'light, radiance',
  風: 'wind, style',
  森: 'deep forest',
  林: 'woods, grove',
  山: 'mountain',
  田: 'rice field',
  川: 'river',
  水: 'water',
  火: 'fire',
  木: 'tree, wood',
  結: 'bind, connect, tie together',
  衣: 'garment, clothing, grace',
  凛: 'dignified, crisp, resolute',
  蓮: 'lotus flower',
  湊: 'harbor, port, gathering place',
  翔: 'soar, glide, fly',
  健: 'healthy, robust, strong',
  二: 'two, second',
  一: 'one, first, unity',
  郎: 'son, young man',
  子: 'child',
  和: 'harmony, peace, Japanese style',
  智: 'wisdom, intellect',
  幸: 'happiness, good fortune',
  真: 'truth, genuine',
  優: 'gentle, kind, superior',
  誠: 'sincerity, truth',
  輝: 'radiance, shine',
  希: 'hope, rare',
  瑞: 'auspicious, fresh',
  咲: 'bloom, blossom',
  莉: 'jasmine',
  朱: 'vermilion, scarlet',
  樹: 'standing tree, timber',
  悠: 'calm, serene, distant',
  人: 'person',
  博: 'broad-minded, learned',
  匠: 'artisan, craftsman',
  亮: 'clear, bright',
  太: 'great, robust',
  明: 'bright, clear',
  彦: 'noble youth',
  義: 'righteousness, honor',
  司: 'leader, steward',
  葵: 'hollyhock',
  向: 'face toward',
  遥: 'far, distant',
  楓: 'maple leaf',
  怜: 'wise, clear-minded',
  泉: 'natural spring, fountain',
  純: 'pure, genuine',
  佐: 'assist, help',
  藤: 'wisteria',
  鈴: 'bell',
  高: 'high, tall',
  橋: 'bridge',
  中: 'middle, center',
  渡: 'cross over, ferry',
  辺: 'area, edge',
  伊: 'Italy / Ise (classical name kanji)',
  本: 'origin, base, book',
  村: 'village',
  小: 'small',
  加: 'add, increase',
  吉: 'good fortune, luck',
  松: 'pine tree',
  井: 'water well',
  上: 'above, upper',
  清: 'pure, clear',
  阿: 'ridge, corner (clan kanji)',
  部: 'division, department',
  青: 'blue, green, youthful',
  原: 'plain, field',
  奈: 'calm (classical phonetic name kanji)',
  芽: 'sprout, bud',
  依: 'rely, trust',
  紬: 'pongee silk',
  音: 'sound, tone',
  琴: 'koto harp',
  沙: 'sand, fine',
  耶: 'classical name kanji',
  心: 'heart, spirit, mind',
  晴: 'clear sky, sunny',
  文: 'writing, literature, culture',
  栞: 'bookmark, guide',
  颯: 'swift wind',
  斗: 'Big Dipper, constellation',
  蒼: 'azure, deep blue',
  治: 'govern, heal, order',
  々: 'kanji repetition mark',
};

const ENGLISH_CULTURAL_EQUIVALENTS: Record<
  string,
  { note: string; relatedConcepts: string }
> = {
  lily: {
    note: 'In English, Lily refers to the lily flower. In Japanese, "lily" is Yuri (百合 / ゆり), a well-known Japanese given name.',
    relatedConcepts: 'Floral / purity imagery (Yuri 百合)',
  },
  rose: {
    note: 'In English, Rose refers to the rose flower. In Japanese, "rose" is Bara (薔薇), though floral names like Hana (花) or Sakura (桜) are far more common.',
    relatedConcepts: 'Floral beauty (Hana 花, Sakura 桜)',
  },
  grace: {
    note: 'Grace expresses elegance and kindness. While "Grace" is written phonetically as グレース (Gurēsu), similar virtues appear in Japanese names like Yuna (優奈, gentle) or Rin (凛, poised).',
    relatedConcepts: 'Gentle grace & poise (Yuna 優奈, Rin 凛)',
  },
  sophia: {
    note: 'Sophia means "wisdom" in Greek. In Japanese, Sophia is written phonetically as ソフィア (Sofia). Japanese names expressing wisdom include Tomoko (智子) and Akira (明).',
    relatedConcepts: 'Wisdom & clarity (Tomoko 智子, Akira 明)',
  },
  hannah: {
    note: 'Hannah comes from Hebrew meaning "grace/favor." Coincidentally, it sounds like the Japanese name Hana (花 / はな), which means "flower."',
    relatedConcepts: 'Phonetic overlap with Hana (花, flower)',
  },
  leo: {
    note: 'Leo means "lion." In Japanese, it is written phonetically as レオ (Reo), which is also used as a modern Japanese given name.',
    relatedConcepts: 'Strength & modern crossover (Reo レオ)',
  },
  kai: {
    note: 'Kai is short and popular internationally; in Japanese, Kai (海) can mean "ocean" or "shell" depending on the Kanji chosen.',
    relatedConcepts: 'Oceanic / open imagery (海)',
  },
};

export function detectScript(input: string): DetectedScript {
  const trimmed = input.trim();
  const hasKanji = /[\u4E00-\u9FAF\u3400-\u4DBF々]/.test(trimmed);
  const hasHiragana = /[\u3040-\u309F]/.test(trimmed);
  const hasKatakana = /[\u30A0-\u30FF]/.test(trimmed);
  const hasLatin = /[A-Za-z]/.test(trimmed);

  if (hasLatin && !hasKanji && !hasHiragana && !hasKatakana) return 'english';
  if (hasKanji && !hasLatin) return 'kanji';
  if (hasHiragana && !hasKanji && !hasKatakana && !hasLatin) return 'hiragana';
  if (hasKatakana && !hasKanji && !hasHiragana && !hasLatin) return 'katakana';
  return 'mixed';
}

function normalizeKana(str: string): string {
  return str.replace(/[\s・　]/g, '').trim();
}

export function analyzeNameMeaning(rawInput: string): MeaningAnalysisResult | null {
  const input = rawInput.trim();
  if (!input) return null;

  const script = detectScript(input);

  // 1. ENGLISH INPUT
  if (script === 'english') {
    const converted = convertEnglishName(input);
    if (!converted) return null;

    const firstWordLower = input.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g, '');
    const equiv = ENGLISH_CULTURAL_EQUIVALENTS[firstWordLower];

    return {
      input,
      detectedScript: 'english',
      scriptLabel: 'English Name (Phonetic Katakana)',
      katakana: converted.katakana,
      hiragana: converted.hiragana,
      romaji: converted.romaji,
      pronunciationExplanation: `In Japanese, "${input}" is pronounced approximately "${converted.romaji}" and written in Katakana as ${converted.katakana}.`,
      reliableAudioReading: converted.hiragana,
      authenticMatches: [],
      kanjiCharacters: [],
      culturalInterpretation: equiv
        ? equiv.note
        : `English names do not carry an inherent Kanji meaning in Japanese. Instead, "${input}" is represented purely by sound using Katakana (${converted.katakana}).`,
      honestyNote:
        'Katakana is a phonetic script—it represents how your name sounds, not a literal Japanese meaning. Any Kanji suggestions below are creative phonetic approximations (ateji), not official translations.',
      atejiSuggestions: converted.atejiSuggestions,
    };
  }

  // 2. KANJI INPUT
  if (script === 'kanji') {
    const cleaned = normalizeKana(input);
    const exactMatches = AUTHENTIC_NAMES.filter(
      (n) => normalizeKana(n.kanji) === cleaned
    );

    const chars = Array.from(cleaned).filter((c) => /[\u4E00-\u9FAF\u3400-\u4DBF々]/.test(c));
    const kanjiCharacters: KanjiCharInfo[] = chars.map((ch) => ({
      char: ch,
      meaning: KANJI_MEANINGS[ch] ?? null,
    }));

    const knownChars = kanjiCharacters.filter((c) => c.meaning !== null);
    const hasExact = exactMatches.length > 0;
    const primaryMatch = exactMatches[0];

    const hiraganaList = Array.from(new Set(exactMatches.map((m) => m.hiragana)));
    const romajiList = Array.from(new Set(exactMatches.map((m) => m.romaji)));

    let culturalInterpretation = '';
    if (hasExact) {
      culturalInterpretation = exactMatches
        .map((m) => `${m.kanji} (${m.romaji}): ${m.meaning}.`)
        .join(' ');
    } else if (knownChars.length > 0) {
      culturalInterpretation = `Individual character meanings for "${input}": ${knownChars
        .map((c) => `${c.char} (${c.meaning})`)
        .join(', ')}.`;
    } else {
      culturalInterpretation = `We could not establish a verified reading or full-name meaning for "${input}" in our current local dictionary.`;
    }

    return {
      input,
      detectedScript: 'kanji',
      scriptLabel: 'Japanese Kanji',
      hiragana: hiraganaList.length > 0 ? hiraganaList.join(' / ') : undefined,
      romaji: romajiList.length > 0 ? romajiList.join(' / ') : undefined,
      pronunciationExplanation: hasExact
        ? `Verified reading${hiraganaList.length > 1 ? 's' : ''}: ${romajiList.join(' or ')} (${hiraganaList.join(' / ')}).`
        : 'Japanese Kanji names often have multiple possible readings (including special nanori readings). Because no single verified reading is confirmed for this exact Kanji combination in our dataset, we do not guess a pronunciation.',
      reliableAudioReading: exactMatches.length === 1 ? primaryMatch.pronunciationReading : undefined,
      authenticMatches: exactMatches,
      kanjiCharacters,
      culturalInterpretation,
      honestyNote: hasExact
        ? 'Japanese Kanji can sometimes have alternative readings depending on family tradition. The reading shown above is verified for this name entry.'
        : 'Without a verified reading record, NamiNames does not invent a definitive pronunciation or fabricated meaning.',
    };
  }

  // 3. HIRAGANA OR KATAKANA INPUT
  if (script === 'hiragana' || script === 'katakana') {
    const asHiragana =
      script === 'katakana' ? katakanaToHiragana(normalizeKana(input)) : normalizeKana(input);
    const asRomaji =
      script === 'katakana'
        ? katakanaToRomaji(normalizeKana(input))
        : katakanaToRomaji(
            asHiragana.replace(/[\u3041-\u3096]/g, (c) =>
              String.fromCharCode(c.charCodeAt(0) + 0x60)
            )
          );

    const matchingNames = AUTHENTIC_NAMES.filter(
      (n) => normalizeKana(n.hiragana) === asHiragana
    );

    return {
      input,
      detectedScript: script,
      scriptLabel: script === 'hiragana' ? 'Japanese Hiragana (Phonetic)' : 'Japanese Katakana (Phonetic)',
      hiragana: asHiragana,
      romaji: asRomaji || undefined,
      pronunciationExplanation: `Phonetic reading: ${asRomaji || asHiragana} (${asHiragana}).`,
      reliableAudioReading: asHiragana,
      authenticMatches: matchingNames,
      kanjiCharacters: [],
      culturalInterpretation:
        matchingNames.length > 0
          ? `Found ${matchingNames.length} verified Japanese ${matchingNames.length === 1 ? 'name' : 'names'} with the reading "${asHiragana}". Note that different Kanji spellings can share the exact same sound.`
          : `No exact Kanji name entry matched "${asHiragana}" in our current dataset.`,
      honestyNote:
        'Hiragana and Katakana are phonetic scripts—they record sound, not meaning. A single phonetic spelling can correspond to many different Kanji combinations, so an exact meaning cannot be determined without knowing the original Kanji.',
    };
  }

  // 4. MIXED / UNSUPPORTED INPUT
  return {
    input,
    detectedScript: 'mixed',
    scriptLabel: 'Mixed or Unsupported Characters',
    pronunciationExplanation:
      'Please enter a name using either English letters (A–Z) or Japanese characters (Kanji, Hiragana, or Katakana).',
    authenticMatches: [],
    kanjiCharacters: [],
    culturalInterpretation:
      'Mixed scripts or symbols cannot be reliably analyzed as a single Japanese or English name.',
    honestyNote:
      'NamiNames avoids guessing when an input mixes scripts or contains unsupported characters.',
  };
}
