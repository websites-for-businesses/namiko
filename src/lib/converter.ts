export interface ConversionResult {
  input: string;
  katakana: string;
  hiragana: string;
  romaji: string;
  isExactDictionaryMatch: boolean;
  atejiSuggestions: Array<{
    kanji: string;
    breakdown: string;
  }>;
}

const COMMON_ENGLISH_NAMES: Record<string, string> = {
  aaron: 'アーロン',
  abigail: 'アビゲイル',
  adam: 'アダム',
  aiden: 'エイデン',
  alex: 'アレックス',
  alexander: 'アレクサンダー',
  alexandra: 'アレクサンドラ',
  alice: 'アリス',
  amanda: 'アマンダ',
  amber: 'アンバー',
  amelia: 'アメリア',
  amy: 'エイミー',
  andrew: 'アンドリュー',
  anna: 'アンナ',
  anthony: 'アンソニー',
  ashley: 'アシュリー',
  austin: 'オースティン',
  ava: 'エイヴァ',
  benjamin: 'ベンジャミン',
  brandon: 'ブランドン',
  brian: 'ブライアン',
  brittany: 'ブリタニー',
  caleb: 'ケイレブ',
  cameron: 'キャメロン',
  catherine: 'キャサリン',
  charles: 'チャールズ',
  charlotte: 'シャーロット',
  chloe: 'クロエ',
  christian: 'クリスチャン',
  christina: 'クリスティーナ',
  christopher: 'クリストファー',
  claire: 'クレア',
  connor: 'コナー',
  daniel: 'ダニエル',
  david: 'デイビッド',
  dylan: 'ディラン',
  edward: 'エドワード',
  elijah: 'イライジャ',
  elizabeth: 'エリザベス',
  ella: 'エラ',
  emily: 'エミリー',
  emma: 'エマ',
  eric: 'エリック',
  ethan: 'イーサン',
  evelyn: 'エヴリン',
  gabriel: 'ガブリエル',
  george: 'ジョージ',
  grace: 'グレース',
  hannah: 'ハンナ',
  harper: 'ハーパー',
  henry: 'ヘンリー',
  isaac: 'アイザック',
  isabella: 'イザベラ',
  jack: 'ジャック',
  jackson: 'ジャクソン',
  jacob: 'ジェイコブ',
  james: 'ジェームズ',
  jason: 'ジェイソン',
  jennifer: 'ジェニファー',
  jessica: 'ジェシカ',
  john: 'ジョン',
  jonathan: 'ジョナサン',
  jordan: 'ジョーダン',
  joseph: 'ジョセフ',
  joshua: 'ジョシュア',
  julia: 'ジュリア',
  julian: 'ジュリアン',
  justin: 'ジャスティン',
  katherine: 'キャサリン',
  kayla: 'ケイラ',
  kevin: 'ケビン',
  kyle: 'カイル',
  lauren: 'ローレン',
  leo: 'レオ',
  liam: 'リアム',
  lily: 'リリー',
  logan: 'ローガン',
  lucas: 'ルーカス',
  luke: 'ルーク',
  madison: 'マディソン',
  maria: 'マリア',
  mark: 'マーク',
  mason: 'メイソン',
  matthew: 'マシュー',
  megan: 'メーガン',
  mia: 'ミア',
  michael: 'マイケル',
  morgan: 'モーガン',
  natalie: 'ナタリー',
  nathan: 'ネイサン',
  nicholas: 'ニコラス',
  noah: 'ノア',
  oliver: 'オリバー',
  olivia: 'オリビア',
  owen: 'オーウェン',
  patrick: 'パトリック',
  paul: 'ポール',
  peter: 'ピーター',
  rachel: 'レイチェル',
  rebecca: 'レベッカ',
  richard: 'リチャード',
  robert: 'ロバート',
  ryan: 'ライアン',
  samantha: 'サマンサ',
  samuel: 'サミュエル',
  sarah: 'サラ',
  scarlett: 'スカーレット',
  sean: 'ショーン',
  sebastian: 'セバスチャン',
  sophia: 'ソフィア',
  stephanie: 'ステファニー',
  steven: 'スティーブン',
  taylor: 'テイラー',
  thomas: 'トーマス',
  tyler: 'タイラー',
  victoria: 'ヴィクトリア',
  william: 'ウィリアム',
  zoe: 'ゾーイ',
};

const DIGRAPH_RULES: Array<[RegExp, string]> = [
  [/^tion/, 'ション'],
  [/^sion/, 'ジョン'],
  [/^sch/, 'シュ'],
  [/^tch/, 'ッチ'],
  [/^ck/, 'ック'],
  [/^ph/, 'フ'],
  [/^sh/, 'シ'],
  [/^ch/, 'チ'],
  [/^th/, 'ス'],
  [/^wh/, 'ウ'],
  [/^qu/, 'ク'],
  [/^ng/, 'ング'],
  [/^ee/, 'イー'],
  [/^oo/, 'ウー'],
  [/^ea/, 'イー'],
  [/^ai/, 'エイ'],
  [/^ay/, 'エイ'],
  [/^ey/, 'エイ'],
  [/^au/, 'オー'],
  [/^aw/, 'オー'],
  [/^ou/, 'アウ'],
  [/^ow/, 'オウ'],
  [/^oa/, 'オー'],
  [/^oi/, 'オイ'],
  [/^oy/, 'オイ'],
  [/^ar/, 'アー'],
  [/^er/, 'アー'],
  [/^ir/, 'アー'],
  [/^or/, 'オー'],
  [/^ur/, 'アー'],
];

const CV_MAP: Record<string, Record<string, string>> = {
  b: { a: 'バ', e: 'ベ', i: 'ビ', o: 'ボ', u: 'ブ', y: 'ビ', _: 'ブ' },
  c: { a: 'カ', e: 'セ', i: 'シ', o: 'コ', u: 'ク', y: 'シ', _: 'ク' },
  d: { a: 'ダ', e: 'デ', i: 'ディ', o: 'ド', u: 'ドゥ', y: 'ディ', _: 'ド' },
  f: { a: 'ファ', e: 'フェ', i: 'フィ', o: 'フォ', u: 'フ', y: 'フィ', _: 'フ' },
  g: { a: 'ガ', e: 'ゲ', i: 'ギ', o: 'ゴ', u: 'グ', y: 'ギ', _: 'グ' },
  h: { a: 'ハ', e: 'ヘ', i: 'ヒ', o: 'ホ', u: 'フ', y: 'ヒ', _: '' },
  j: { a: 'ジャ', e: 'ジェ', i: 'ジ', o: 'ジョ', u: 'ジュ', y: 'ジ', _: 'ジ' },
  k: { a: 'カ', e: 'ケ', i: 'キ', o: 'コ', u: 'ク', y: 'キ', _: 'ク' },
  l: { a: 'ラ', e: 'レ', i: 'リ', o: 'ロ', u: 'ル', y: 'リ', _: 'ル' },
  m: { a: 'マ', e: 'メ', i: 'ミ', o: 'モ', u: 'ム', y: 'ミ', _: 'ム' },
  n: { a: 'ナ', e: 'ネ', i: 'ニ', o: 'ノ', u: 'ヌ', y: 'ニ', _: 'ン' },
  p: { a: 'パ', e: 'ペ', i: 'ピ', o: 'ポ', u: 'プ', y: 'ピ', _: 'プ' },
  q: { a: 'クァ', e: 'クェ', i: 'クィ', o: 'クォ', u: 'ク', y: 'クィ', _: 'ク' },
  r: { a: 'ラ', e: 'レ', i: 'リ', o: 'ロ', u: 'ル', y: 'リ', _: 'ー' },
  s: { a: 'サ', e: 'セ', i: 'シ', o: 'ソ', u: 'ス', y: 'シ', _: 'ス' },
  t: { a: 'タ', e: 'テ', i: 'ティ', o: 'ト', u: 'トゥ', y: 'ティ', _: 'ト' },
  v: { a: 'ヴァ', e: 'ヴェ', i: 'ヴィ', o: 'ヴォ', u: 'ヴ', y: 'ヴィ', _: 'ヴ' },
  w: { a: 'ワ', e: 'ウェ', i: 'ウィ', o: 'ウォ', u: 'ウ', y: 'ウィ', _: 'ウ' },
  x: { a: 'ザ', e: 'ゼ', i: 'ジ', o: 'ゾ', u: 'ズ', y: 'ジ', _: 'クス' },
  y: { a: 'ヤ', e: 'イェ', i: 'イ', o: 'ヨ', u: 'ユ', y: 'イ', _: 'イ' },
  z: { a: 'ザ', e: 'ゼ', i: 'ジ', o: 'ゾ', u: 'ズ', y: 'ジ', _: 'ズ' },
};

const VOWEL_MAP: Record<string, string> = {
  a: 'ア',
  e: 'エ',
  i: 'イ',
  o: 'オ',
  u: 'ウ',
};

function transliterateWordToKatakana(word: string): { katakana: string; exact: boolean } {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return { katakana: '', exact: false };

  if (COMMON_ENGLISH_NAMES[clean]) {
    return { katakana: COMMON_ENGLISH_NAMES[clean], exact: true };
  }

  let out = '';
  let i = 0;

  while (i < clean.length) {
    const slice = clean.slice(i);

    // Silent trailing 'e' after consonant (when word length > 2)
    if (i === clean.length - 1 && clean[i] === 'e' && clean.length > 2 && !/[aeiou]/.test(clean[i - 1])) {
      i += 1;
      continue;
    }

    // Double consonants -> gemination 'ッ' (except l, r, n, m, s)
    if (
      i + 1 < clean.length &&
      clean[i] === clean[i + 1] &&
      !/[aeioulrnm]/.test(clean[i])
    ) {
      out += 'ッ';
      i += 1;
      continue;
    }

    let matchedDigraph = false;
    for (const [regex, kana] of DIGRAPH_RULES) {
      const m = slice.match(regex);
      if (m) {
        out += kana;
        i += m[0].length;
        matchedDigraph = true;
        break;
      }
    }
    if (matchedDigraph) continue;

    const ch = clean[i];
    if (VOWEL_MAP[ch]) {
      out += VOWEL_MAP[ch];
      i += 1;
      continue;
    }

    const row = CV_MAP[ch];
    if (row) {
      const next = clean[i + 1];
      if (next && row[next]) {
        out += row[next];
        i += 2;
      } else {
        out += row._;
        i += 1;
      }
      continue;
    }

    i += 1;
  }

  // Clean up awkward consecutive small/long marks
  out = out.replace(/ーー+/g, 'ー').replace(/^ッ+/, '');
  return { katakana: out, exact: false };
}

export function katakanaToHiragana(katakana: string): string {
  return katakana.replace(/[\u30A1-\u30F6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

const KATAKANA_TO_ROMAJI: Record<string, string> = {
  ア: 'a', イ: 'i', ウ: 'u', エ: 'e', オ: 'o',
  カ: 'ka', キ: 'ki', ク: 'ku', ケ: 'ke', コ: 'ko',
  サ: 'sa', シ: 'shi', ス: 'su', セ: 'se', ソ: 'so',
  タ: 'ta', チ: 'chi', ツ: 'tsu', テ: 'te', ト: 'to',
  ナ: 'na', ニ: 'ni', ヌ: 'nu', ネ: 'ne', ノ: 'no',
  ハ: 'ha', ヒ: 'hi', フ: 'fu', ヘ: 'he', ホ: 'ho',
  マ: 'ma', ミ: 'mi', ム: 'mu', メ: 'me', モ: 'mo',
  ヤ: 'ya', ユ: 'yu', ヨ: 'yo',
  ラ: 'ra', リ: 'ri', ル: 'ru', レ: 're', ロ: 'ro',
  ワ: 'wa', ヲ: 'wo', ン: 'n',
  ガ: 'ga', ギ: 'gi', グ: 'gu', ゲ: 'ge', ゴ: 'go',
  ザ: 'za', ジ: 'ji', ズ: 'zu', ゼ: 'ze', ゾ: 'zo',
  ダ: 'da', ヂ: 'ji', ヅ: 'zu', デ: 'de', ド: 'do',
  バ: 'ba', ビ: 'bi', ブ: 'bu', ベ: 'be', ボ: 'bo',
  パ: 'pa', ピ: 'pi', プ: 'pu', ペ: 'pe', ポ: 'po',
  ヴァ: 'va', ヴィ: 'vi', ヴ: 'vu', ヴェ: 've', ヴォ: 'vo',
  ファ: 'fa', フィ: 'fi', フェ: 'fe', フォ: 'fo',
  ティ: 'ti', ディ: 'di', トゥ: 'tu', ドゥ: 'du',
  ウィ: 'wi', ウェ: 'we', ウォ: 'wo',
  シャ: 'sha', シュ: 'shu', ショ: 'sho', シェ: 'she',
  ジャ: 'ja', ジュ: 'ju', ジョ: 'jo', ジェ: 'je',
  チャ: 'cha', チュ: 'chu', チョ: 'cho', チェ: 'che',
  キャ: 'kya', キュ: 'kyu', キョ: 'kyo',
  ニャ: 'nya', ニュ: 'nyu', ニョ: 'nyo',
  ミャ: 'mya', ミュ: 'myu', ミョ: 'myo',
  リャ: 'rya', リュ: 'ryu', リョ: 'ryo',
  '・': ' ',
};

export function katakanaToRomaji(katakana: string): string {
  let result = '';
  for (let i = 0; i < katakana.length; i++) {
    const two = katakana.slice(i, i + 2);
    if (KATAKANA_TO_ROMAJI[two]) {
      result += KATAKANA_TO_ROMAJI[two];
      i += 1;
      continue;
    }
    const one = katakana[i];
    if (one === 'ー') {
      const lastChar = result.slice(-1);
      if (/[aeiou]/.test(lastChar)) {
        result += lastChar;
      }
      continue;
    }
    if (one === 'ッ') {
      const nextTwo = katakana.slice(i + 1, i + 3);
      const nextOne = katakana[i + 1] || '';
      const nextRomaji = KATAKANA_TO_ROMAJI[nextTwo] || KATAKANA_TO_ROMAJI[nextOne] || '';
      if (nextRomaji) {
        result += nextRomaji[0];
      }
      continue;
    }
    result += KATAKANA_TO_ROMAJI[one] ?? '';
  }
  return result
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const ATEJI_MAP: Record<string, Array<{ char: string; meaning: string }>> = {
  ア: [{ char: '亜', meaning: 'Asia / grace' }, { char: '愛', meaning: 'love' }],
  イ: [{ char: '依', meaning: 'depend / trust' }, { char: '伊', meaning: 'that / classic' }],
  ウ: [{ char: '宇', meaning: 'cosmos' }, { char: '羽', meaning: 'feather' }],
  エ: [{ char: '恵', meaning: 'blessing' }, { char: '絵', meaning: 'picture' }],
  オ: [{ char: '央', meaning: 'center' }, { char: '音', meaning: 'sound' }],
  カ: [{ char: '花', meaning: 'flower' }, { char: '香', meaning: 'fragrance' }],
  キ: [{ char: '希', meaning: 'hope' }, { char: '輝', meaning: 'radiance' }],
  ク: [{ char: '空', meaning: 'sky' }, { char: '久', meaning: 'eternal' }],
  ケ: [{ char: '圭', meaning: 'jade' }, { char: '恵', meaning: 'grace' }],
  コ: [{ char: '心', meaning: 'heart' }, { char: '子', meaning: 'child' }],
  サ: [{ char: '咲', meaning: 'bloom' }, { char: '彩', meaning: 'color' }],
  シ: [{ char: '詩', meaning: 'poem' }, { char: '志', meaning: 'aspiration' }],
  ス: [{ char: '澄', meaning: 'clear' }, { char: '寿', meaning: 'longevity' }],
  セ: [{ char: '星', meaning: 'star' }, { char: '世', meaning: 'world' }],
  ソ: [{ char: '蒼', meaning: 'azure' }, { char: '想', meaning: 'thought' }],
  タ: [{ char: '太', meaning: 'great' }, { char: '多', meaning: 'abundant' }],
  チ: [{ char: '千', meaning: 'thousand' }, { char: '智', meaning: 'wisdom' }],
  ツ: [{ char: '月', meaning: 'moon' }, { char: '翼', meaning: 'wings' }],
  テ: [{ char: '天', meaning: 'heaven' }, { char: '照', meaning: 'shine' }],
  ト: [{ char: '翔', meaning: 'soar' }, { char: '斗', meaning: 'constellation' }],
  ナ: [{ char: '菜', meaning: 'greens / blossom' }, { char: '奈', meaning: 'calm' }],
  ニ: [{ char: '虹', meaning: 'rainbow' }, { char: '仁', meaning: 'benevolence' }],
  ネ: [{ char: '音', meaning: 'sound' }, { char: '寧', meaning: 'peaceful' }],
  ノ: [{ char: '望', meaning: 'hope' }, { char: '乃', meaning: 'of / classic' }],
  ハ: [{ char: '葉', meaning: 'leaf' }, { char: '晴', meaning: 'clear sky' }],
  ヒ: [{ char: '陽', meaning: 'sunlight' }, { char: '光', meaning: 'light' }],
  フ: [{ char: '風', meaning: 'wind' }, { char: '文', meaning: 'literature' }],
  ホ: [{ char: '星', meaning: 'star' }, { char: '穂', meaning: 'ear of grain' }],
  マ: [{ char: '真', meaning: 'truth' }, { char: '舞', meaning: 'dance' }],
  ミ: [{ char: '美', meaning: 'beauty' }, { char: '海', meaning: 'ocean' }],
  ム: [{ char: '夢', meaning: 'dream' }, { char: '睦', meaning: 'harmony' }],
  メ: [{ char: '芽', meaning: 'sprout' }, { char: '愛', meaning: 'affection' }],
  モ: [{ char: '桃', meaning: 'peach' }, { char: '萌', meaning: 'budding' }],
  ヤ: [{ char: '弥', meaning: 'prosper' }, { char: '夜', meaning: 'night' }],
  ユ: [{ char: '優', meaning: 'gentle' }, { char: '結', meaning: 'bind / connect' }],
  ヨ: [{ char: '陽', meaning: 'sun' }, { char: '世', meaning: 'era' }],
  ラ: [{ char: '蘭', meaning: 'orchid' }, { char: '良', meaning: 'good' }],
  リ: [{ char: '凛', meaning: 'dignified' }, { char: '莉', meaning: 'jasmine' }],
  ル: [{ char: '琉', meaning: 'lapis lazuli' }, { char: '留', meaning: 'cherish' }],
  レ: [{ char: '怜', meaning: 'wise' }, { char: '礼', meaning: 'courtesy' }],
  ロ: [{ char: '朗', meaning: 'cheerful' }, { char: '路', meaning: 'path' }],
  ワ: [{ char: '和', meaning: 'harmony' }, { char: '輪', meaning: 'circle' }],
  ン: [{ char: 'ん', meaning: 'phonetic n' }],
  ダ: [{ char: '大', meaning: 'great' }],
  デ: [{ char: '出', meaning: 'emerge' }],
  ド: [{ char: '度', meaning: 'poise' }],
  バ: [{ char: '羽', meaning: 'wing' }],
  ビ: [{ char: '美', meaning: 'beauty' }],
  ブ: [{ char: '武', meaning: 'valor' }],
  ベ: [{ char: '部', meaning: 'guild' }],
  ボ: [{ char: '望', meaning: 'hope' }],
  ガ: [{ char: '雅', meaning: 'elegance' }],
  ギ: [{ char: '義', meaning: 'honor' }],
  グ: [{ char: '紅', meaning: 'crimson' }],
  ゲ: [{ char: '月', meaning: 'moon' }],
  ゴ: [{ char: '悟', meaning: 'enlightenment' }],
  ザ: [{ char: '咲', meaning: 'bloom' }],
  ジ: [{ char: '慈', meaning: 'compassion' }],
  ズ: [{ char: '瑞', meaning: 'auspicious' }],
  ゼ: [{ char: '善', meaning: 'virtue' }],
  ゾ: [{ char: '蔵', meaning: 'treasure' }],
  パ: [{ char: '葉', meaning: 'leaf' }],
  ピ: [{ char: '光', meaning: 'light' }],
  プ: [{ char: '風', meaning: 'wind' }],
};

function buildAtejiSuggestions(katakana: string): Array<{ kanji: string; breakdown: string }> {
  const firstWord = katakana.split('・')[0] || '';
  const chars = Array.from(firstWord).filter((c) => c !== 'ー' && c !== 'ッ');
  if (chars.length === 0 || chars.length > 6) return [];

  const variantA: string[] = [];
  const breakdownA: string[] = [];
  const variantB: string[] = [];
  const breakdownB: string[] = [];

  for (const ch of chars) {
    const options = ATEJI_MAP[ch];
    if (!options || options.length === 0) {
      return [];
    }
    variantA.push(options[0].char);
    breakdownA.push(`${options[0].char} (${options[0].meaning})`);
    const second = options[1] ?? options[0];
    variantB.push(second.char);
    breakdownB.push(`${second.char} (${second.meaning})`);
  }

  const results = [{ kanji: variantA.join(''), breakdown: breakdownA.join(' + ') }];
  const bStr = variantB.join('');
  if (bStr !== variantA.join('')) {
    results.push({ kanji: bStr, breakdown: breakdownB.join(' + ') });
  }
  return results;
}

export function convertEnglishName(input: string): ConversionResult | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const words = trimmed.split(/\s+/).filter(Boolean).slice(0, 4);
  const convertedWords = words.map(transliterateWordToKatakana).filter((w) => w.katakana);
  if (convertedWords.length === 0) return null;

  const katakana = convertedWords.map((w) => w.katakana).join('・');
  const hiragana = katakanaToHiragana(katakana.replace(/・/g, ' '));
  const romaji = katakanaToRomaji(katakana);
  const isExactDictionaryMatch = convertedWords.every((w) => w.exact);
  const atejiSuggestions = buildAtejiSuggestions(katakana);

  return {
    input: trimmed,
    katakana,
    hiragana,
    romaji,
    isExactDictionaryMatch,
    atejiSuggestions,
  };
}
