/**
 * おみせの しなぞろえ。
 * まちごとに かえられます。ねだんは src/data/items.ts の price を つかいます。
 */

export interface ShopData {
  id: string;
  name: string;
  /** うっている どうぐの ID */
  items: string[];
}

export const SHOPS: Record<string, ShopData> = {
  ganzan: {
    id: 'ganzan',
    name: 'ガンザンシティ ショップ',
    items: ['ball', 'potion', 'antidote', 'paralyze_heal', 'awakening'],
  },

  nagisa: {
    id: 'nagisa',
    name: 'ナギサシティ ショップ',
    items: ['ball', 'ball_super', 'potion', 'super_potion', 'antidote', 'awakening', 'revive'],
  },

  kurogane: {
    id: 'kurogane',
    name: 'クロガネシティ ショップ',
    items: [
      'ball',
      'ball_super',
      'super_potion',
      'antidote',
      'paralyze_heal',
      'awakening',
      'burn_heal',
      'revive',
    ],
  },

  yukishiro: {
    id: 'yukishiro',
    name: 'ユキシロむら ショップ',
    items: [
      'ball',
      'ball_super',
      'super_potion',
      'hyper_potion',
      'ice_heal',
      'awakening',
      'paralyze_heal',
      'revive',
    ],
  },

  amatsu: {
    id: 'amatsu',
    name: 'アマツシティ ショップ',
    items: [
      'ball',
      'ball_super',
      'ball_hyper',
      'hyper_potion',
      'full_restore',
      'antidote',
      'paralyze_heal',
      'awakening',
      'burn_heal',
      'ice_heal',
      'revive',
    ],
  },
};

export function getShop(id: string): ShopData {
  const s = SHOPS[id];
  if (!s) throw new Error(`しらない みせ: ${id}`);
  return s;
}
