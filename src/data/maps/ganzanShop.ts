/**
 * ガンザンシティ ショップ
 * しなぞろえは src/data/shops.ts の 'ganzan' で かえられます。
 */

import type { MapData } from '../../types';

export const ganzanShop: MapData = {
  id: 'ganzan_shop',
  name: 'ショップ',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||', // 0
    '||||||||||', // 1
    '|BB____BB|', // 2
    '|________|', // 3
    '|________|', // 4
    '|________|', // 5
    '|________|', // 6
    '|___DD___|', // 7
    'WWWWWWWWWW', // 8
  ],

  warps: [
    { x: 4, y: 7, toMap: 'ganzan_city', toX: 12, toY: 5, toDir: 'down' },
    { x: 5, y: 7, toMap: 'ganzan_city', toX: 12, toY: 5, toDir: 'down' },
  ],

  npcs: [
    {
      id: 'shopkeeper',
      sprite: 'villager_a',
      x: 4,
      y: 3,
      dir: 'down',
      script: [{ t: 'shop', id: 'ganzan' }],
    },
    {
      id: 'shop_customer',
      sprite: 'boy',
      x: 7,
      y: 5,
      dir: 'left',
      script: [
        {
          t: 'say',
          lines: ['ハルボールは おおめに かっておくと あんしんだよ。'],
        },
      ],
    },
  ],
};
