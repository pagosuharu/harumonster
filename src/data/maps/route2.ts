/**
 * 2ばんどうろ
 * もりを ぬけると いわばに なる。ガンザンシティへ つづく みち。
 */

import type { MapData } from '../../types';

export const route2: MapData = {
  id: 'route2',
  name: '2ばんどうろ',
  bgm: 'field',
  encounterTable: 'route2',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = ガンザンシティ
    'T..................T', // 1
    'T..####....""""....T', // 2
    'T..####....""""....T', // 3
    'T........###.......T', // 4
    'T.""""....#........T', // 5
    'T.""""....#..####..T', // 6
    'T.""""....#..####..T', // 7
    'T.........#........T', // 8
    'T..####...#....""..T', // 9
    'T..####........""..T', // 10
    'T..................T', // 11
    'T.####..####.......T', // 12
    'T.####..####.......T', // 13
    'T..................T', // 14
    'TTTTTTTTTTTT:TTTTTTT', // 15 みなみ = コモレビもり
  ],

  warps: [
    { x: 12, y: 15, toMap: 'komorebi_forest', toX: 12, toY: 1, toDir: 'down' },
    { x: 8, y: 0, toMap: 'ganzan_city', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    { x: 3, y: 12, lines: ['「2ばんどうろ ── きたへ すすむと ガンザンシティ」'] },
  ],

  items: [{ x: 16, y: 4, item: 'potion', count: 1, flag: 'item_route2_potion' }],

  npcs: [
    {
      id: 'route2_hiker',
      sprite: 'villager_a',
      x: 12,
      y: 8,
      dir: 'left',
      trainer: 'hiker_1',
      sight: 4,
      script: [{ t: 'say', lines: ['いわタイプは かたいぞ！ みずか くさで こうげきするんだ。'] }],
    },
    {
      id: 'route2_youngster',
      sprite: 'boy',
      x: 5,
      y: 11,
      dir: 'up',
      trainer: 'youngster_1',
      sight: 4,
      script: [{ t: 'say', lines: ['つぎは まけないぞ！'] }],
    },
    {
      id: 'route2_villager',
      sprite: 'villager_b',
      x: 16,
      y: 11,
      dir: 'down',
      move: 'random',
      script: [
        {
          t: 'say',
          lines: [
            'ガンザンシティには モンスターかいふくセンターが あるよ。',
            'タダで てもちを げんきに してくれるんだ。',
          ],
        },
      ],
    },
  ],
};
