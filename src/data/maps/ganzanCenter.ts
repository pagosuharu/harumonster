/**
 * ガンザンシティ モンスターかいふくセンター
 * おねえさんに はなしかけると てもちが ぜんかいふくし、
 * ぜんめつしたときの もどりばしょが ここに なります。
 */

import type { MapData } from '../../types';

export const ganzanCenter: MapData = {
  id: 'ganzan_center',
  name: 'かいふくセンター',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|___MMMM___|', // 1
    '|__________|', // 2
    '|__________|', // 3
    '|__________|', // 4
    '|B__=__=__B|', // 5
    '|__________|', // 6
    '|__________|', // 7
    '|____DD____|', // 8
    'WWWWWWWWWWWW', // 9
  ],

  warps: [
    { x: 4, y: 8, toMap: 'ganzan_city', toX: 4, toY: 5, toDir: 'down' },
    { x: 5, y: 8, toMap: 'ganzan_city', toX: 4, toY: 5, toDir: 'down' },
  ],

  npcs: [
    {
      id: 'nurse',
      sprite: 'girl',
      x: 5,
      y: 3,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: ['ようこそ かいふくセンターへ。', 'モンスターを げんきに しますか？'],
        },
        { t: 'se', name: 'heal' },
        { t: 'healParty' },
        { t: 'setHealPoint', map: 'ganzan_center', x: 5, y: 6 },
        {
          t: 'say',
          lines: [
            'モンスターは すっかり げんきに なりました！',
            'ここを あなたの きゅうけいばしょとして きろくしました。',
          ],
        },
      ],
    },
    {
      id: 'center_visitor',
      sprite: 'villager_b',
      x: 2,
      y: 6,
      dir: 'right',
      script: [
        { t: 'say', lines: ['ここなら なんかい きても ムリョウさ。ありがたいね。'] },
      ],
    },
  ],
};
