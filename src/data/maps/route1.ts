/**
 * 1ばんどうろ
 *
 * ハジメむら の きたがわ。はじめて やせいモンスターに であう ばしょ。
 * でる モンスターは src/data/encounters.ts の 'route1' で かえられます。
 */

import type { MapData } from '../../types';

export const route1: MapData = {
  id: 'route1',
  name: '1ばんどうろ',
  bgm: 'field',
  encounterTable: 'route1',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きたの でぐち → コモレビもり
    'T..................T', // 1
    'T.""""......TTTT...T', // 2
    'T.""""......TTTT...T', // 3
    'T.""""......TTTT...T', // 4
    'T.......:..........T', // 5
    'T.......:..........T', // 6
    'TTTTT...:...TTTTTTTT', // 7
    'T.......:..........T', // 8
    'T...S...:...""""...T', // 9
    'T.......:...""""...T', // 10
    'T.......:...""""...T', // 11
    'T.......:..........T', // 12
    'TTTT....:.......TTTT', // 13
    'T.......:..........T', // 14
    'T..""...:..."""....T', // 15
    'T.......:..........T', // 16
    'TTTTTTTT:TTTTTTTTTTT', // 17
  ],

  warps: [
    { x: 8, y: 17, toMap: 'hajime_village', toX: 8, toY: 1, toDir: 'down' },
    { x: 8, y: 0, toMap: 'komorebi_forest', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 4,
      y: 9,
      lines: [
        '「1ばんどうろ ── ハジメむら ⇔ コモレビもり」',
        'たかい くさむらには やせいの モンスターが かくれている。',
      ],
    },
  ],

  npcs: [
    {
      id: 'route1_boy',
      sprite: 'boy',
      x: 10,
      y: 8,
      dir: 'left',
      script: [
        {
          t: 'say',
          lines: [
            'くさむらに はいると やせいの モンスターが とびだしてくるよ。',
            'よわらせてから ハルボールを なげると つかまえやすいんだ。',
          ],
        },
      ],
    },
    {
      id: 'route1_girl',
      sprite: 'girl',
      x: 14,
      y: 14,
      dir: 'up',
      move: 'random',
      script: [
        {
          t: 'say',
          lines: ['きたへ いくと コモレビもり。むしの モンスターが たくさん いるんだって。'],
        },
      ],
    },
  ],
};
