/**
 * ジムバッジ。
 * ジムを ふやすときは ここに たしてください。
 */

export interface BadgeData {
  id: string;
  name: string;
  town: string;
  type: string;
  leader: string;
}

export const BADGES: BadgeData[] = [
  { id: 'rock', name: 'ガンセキバッジ', town: 'ガンザンシティ', type: 'いわ', leader: 'ゲンジ' },
  { id: 'water', name: 'シオサイバッジ', town: 'ナギサシティ', type: 'みず', leader: 'ナギサ' },
  { id: 'poison', name: 'ドクバッジ', town: 'クロガネシティ', type: 'どく', leader: 'ドクマ' },
  { id: 'ice', name: 'シラユキバッジ', town: 'ユキシロむら', type: 'こおり', leader: 'フユカ' },
  { id: 'psychic', name: 'シンガンバッジ', town: 'アマツシティ', type: 'エスパー', leader: 'ミコト' },
];

export const BADGE_BY_ID: Record<string, BadgeData> = Object.fromEntries(
  BADGES.map((b) => [b.id, b]),
);

export function badgeName(id: string): string {
  return BADGE_BY_ID[id]?.name ?? id;
}
