/**
 * タイプと あいしょうひょう。
 *
 * strong = そのタイプの わざが 「こうかは ばつぐん」(2ばい) になる あいて
 * weak   = 「こうかは いまひとつ」(0.5ばい) になる あいて
 * none   = 「こうかが ない」(0ばい) あいて
 *
 * バランスを かえたいときは ここだけ なおせば OK です。
 */

export const TYPES = [
  'ノーマル',
  'ほのお',
  'みず',
  'でんき',
  'くさ',
  'こおり',
  'かくとう',
  'どく',
  'じめん',
  'ひこう',
  'エスパー',
  'むし',
  'いわ',
  'ゴースト',
  'ドラゴン',
] as const;

export type MonType = (typeof TYPES)[number];

interface Matchup {
  strong: MonType[];
  weak: MonType[];
  none: MonType[];
}

export const TYPE_CHART: Record<MonType, Matchup> = {
  ノーマル: { strong: [], weak: ['いわ'], none: ['ゴースト'] },
  ほのお: { strong: ['くさ', 'むし', 'こおり'], weak: ['ほのお', 'みず', 'いわ', 'ドラゴン'], none: [] },
  みず: { strong: ['ほのお', 'いわ', 'じめん'], weak: ['みず', 'くさ', 'ドラゴン'], none: [] },
  でんき: { strong: ['みず', 'ひこう'], weak: ['でんき', 'くさ', 'ドラゴン'], none: ['じめん'] },
  くさ: {
    strong: ['みず', 'いわ', 'じめん'],
    weak: ['ほのお', 'くさ', 'どく', 'ひこう', 'むし', 'ドラゴン'],
    none: [],
  },
  こおり: { strong: ['くさ', 'じめん', 'ひこう', 'ドラゴン'], weak: ['ほのお', 'みず', 'こおり'], none: [] },
  かくとう: {
    strong: ['ノーマル', 'いわ', 'こおり'],
    weak: ['どく', 'ひこう', 'エスパー', 'むし'],
    none: ['ゴースト'],
  },
  どく: { strong: ['くさ'], weak: ['どく', 'じめん', 'いわ', 'ゴースト'], none: [] },
  じめん: { strong: ['ほのお', 'でんき', 'どく', 'いわ'], weak: ['くさ', 'むし'], none: ['ひこう'] },
  ひこう: { strong: ['くさ', 'かくとう', 'むし'], weak: ['でんき', 'いわ'], none: [] },
  エスパー: { strong: ['かくとう', 'どく'], weak: ['エスパー'], none: [] },
  むし: {
    strong: ['くさ', 'エスパー'],
    weak: ['ほのお', 'かくとう', 'どく', 'ひこう', 'ゴースト'],
    none: [],
  },
  いわ: { strong: ['ほのお', 'こおり', 'ひこう', 'むし'], weak: ['かくとう', 'じめん'], none: [] },
  ゴースト: { strong: ['ゴースト', 'エスパー'], weak: [], none: ['ノーマル'] },
  ドラゴン: { strong: ['ドラゴン'], weak: [], none: [] },
};

/** 1つの タイプに たいする ばいりつ */
export function effectivenessAgainst(attack: MonType, defense: MonType): number {
  const m = TYPE_CHART[attack];
  if (!m) return 1;
  if (m.none.includes(defense)) return 0;
  if (m.strong.includes(defense)) return 2;
  if (m.weak.includes(defense)) return 0.5;
  return 1;
}

/** ふくごうタイプ ぜんぶを かけあわせた ばいりつ */
export function typeEffectiveness(attack: MonType, defenseTypes: MonType[]): number {
  return defenseTypes.reduce((n, d) => n * effectivenessAgainst(attack, d), 1);
}

export function effectivenessMessage(mult: number): string | null {
  if (mult === 0) return 'こうかが ないようだ……';
  if (mult >= 2) return 'こうかは ばつぐんだ！';
  if (mult > 0 && mult < 1) return 'こうかは いまひとつの ようだ……';
  return null;
}
