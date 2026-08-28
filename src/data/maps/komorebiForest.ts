/**
 * コモレビもり
 * さいしょの ダンジョン。むし タイプが ちゅうしん。
 * でる モンスターは src/data/encounters.ts の 'komorebi_forest'。
 */

import type { MapData } from '../../types';

export const komorebiForest: MapData = {
  id: 'komorebi_forest',
  name: 'コモレビもり',
  bgm: 'field',
  encounterTable: 'komorebi_forest',
  layout: [
    'TTTTTTTTTTTT:TTTTTTT', // 0  きたの でぐち
    'T..................T', // 1
    'T.TT."""".TT...TT..T', // 2
    'T.TT."""".TT...TT..T', // 3
    'T....""""..........T', // 4
    'T.TTTT...TTTT.TTTT.T', // 5
    'T........TT........T', // 6
    'T.""""...TT..""""..T', // 7
    'T.""""...TT..""""..T', // 8
    'T.""""...TT..""""..T', // 9
    'T........TT........T', // 10
    'T.TTTT...TT..TTTT..T', // 11
    'T........TT........T', // 12
    'T..""""......""""..T', // 13
    'T..""""......""""..T', // 14
    'T..................T', // 15
    'T.TTT..........TTT.T', // 16
    'TTTTTTTT:TTTTTTTTTTT', // 17 みなみの いりぐち
  ],

  warps: [
    { x: 8, y: 17, toMap: 'route1', toX: 8, toY: 1, toDir: 'down' },
    { x: 12, y: 0, toMap: 'route2', toX: 12, toY: 14, toDir: 'up' },
  ],

  signs: [
    {
      x: 3,
      y: 16,
      lines: ['「コモレビもり ── きたへ ぬけると 2ばんどうろ」'],
    },
  ],

  items: [{ x: 17, y: 2, item: 'ball', count: 3, flag: 'item_forest_ball' }],

  npcs: [
    {
      id: 'forest_bugcatcher',
      sprite: 'boy',
      x: 5,
      y: 12,
      dir: 'right',
      trainer: 'bugcatcher_1',
      sight: 4,
      script: [{ t: 'say', lines: ['むしの モンスターは しんかが はやいんだ！'] }],
    },
    {
      id: 'forest_girl',
      sprite: 'girl',
      x: 15,
      y: 6,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: [
            'この もりの おくには カマギが いるらしいの。',
            'でも めったに でてこないんだって。',
          ],
        },
      ],
    },
  ],
};
