/**
 * ハジメむら
 *
 * layout の 1もじ = 1マス。もじの いみは src/data/tiles.ts。
 * ぜんぶの ぎょうを おなじ ながさに してください (ここでは 20もじ)。
 *
 *   よこ = x (ひだりから 0)
 *   たて = y (うえから 0)
 */

import type { MapData } from '../../types';

export const hajimeVillage: MapData = {
  id: 'hajime_village',
  name: 'ハジメむら',
  bgm: 'village',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.YYYY.......,,,...T', // 2
    'T.YYYY.......,,,...T', // 3
    'T.WWDW.............T', // 4
    'T...:..............T', // 5
    'T...:..............T', // 6
    'T,,,:,,,,,,,,,,,,,,T', // 7
    'T:::::::::::::::::.T', // 8
    'T...:..........:...T', // 9
    'T.S.:..........:...T', // 10
    'T...:..........:...T', // 11
    'T...:YYYYYYYY..:...T', // 12
    'T...:YYYYYYYY..:...T', // 13
    'T...:WWWDWWWW..:...T', // 14
    'T...::::::::...:...T', // 15
    'T..................T', // 16
    'TTTTTTTTTTTTTTTTTTTT', // 17
  ],

  warps: [
    // じぶんの いえ
    { x: 4, y: 4, toMap: 'player_house', toX: 4, toY: 7, toDir: 'up' },
    // ハルけんきゅうじょ
    { x: 8, y: 14, toMap: 'haru_lab', toX: 5, toY: 8, toDir: 'up' },
    // きたの でぐち → 1ばんどうろ
    { x: 8, y: 0, toMap: 'route1', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 2,
      y: 10,
      lines: ['ハジメむら', 'なにも ない むら。だから こそ、たびは ここから はじまる。'],
    },
  ],

  npcs: [
    {
      id: 'guard_north',
      sprite: 'villager_b',
      x: 8,
      y: 1,
      dir: 'down',
      // Phase 2: モンスターを もらうと この ひとは どいてくれます
      hideIfFlag: 'starter_received',
      script: [
        {
          t: 'say',
          lines: [
            'この さきは 1ばんどうろだ。',
            'くさむらには やせいの モンスターが いる。じぶんの モンスターも いないのに いっちゃ だめだ。',
          ],
        },
      ],
    },
    {
      id: 'villager_flower',
      sprite: 'girl',
      x: 14,
      y: 6,
      dir: 'down',
      move: 'random',
      script: [
        {
          t: 'say',
          lines: ['さっき レンが すごい いきおいで けんきゅうじょへ はしっていったよ。', 'なにか あるのかな？'],
        },
      ],
    },
    {
      id: 'villager_road',
      sprite: 'villager_a',
      x: 12,
      y: 9,
      dir: 'left',
      script: [
        {
          t: 'if',
          flag: 'met_professor',
          then: [
            { t: 'say', lines: ['ハルはかせは、よわい モンスターほど おもしろいって いつも いってるよ。'] },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'したの おおきな たてものが ハルはかせの けんきゅうじょさ。',
                'モンスターの しんかを しらべてるんだって。',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'boy_lab',
      sprite: 'boy',
      x: 15,
      y: 13,
      dir: 'left',
      script: [
        {
          t: 'say',
          lines: ['ぼくも いつか トーカイちほうを ぜんぶ まわってみたいな。'],
        },
      ],
    },
  ],
};
