/**
 * しゅじんこうの いえ (1かい)
 * よこ 10マス / たて 9マス = ちょうど がめん 1まいぶん
 */

import type { MapData } from '../../types';

export const playerHouse: MapData = {
  id: 'player_house',
  name: 'じぶんの いえ',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||', // 0
    '|=_BB_M__|', // 1
    '|________|', // 2
    '|__cccc__|', // 3
    '|__cccc__|', // 4
    '|________|', // 5
    '|________|', // 6
    '|___DD___|', // 7
    'WWWWWWWWWW', // 8
  ],

  // クリアご、おきたら ハルはかせから れんらくが くる
  onEnter: [
    {
      t: 'if',
      flag: 'game_cleared',
      then: [
        {
          t: 'if',
          flag: 'postgame_called',
          then: [],
          else: [
            { t: 'se', name: 'item' },
            {
              t: 'say',
              lines: [
                'トーカイずかんが ぴこぴこと おとを たてている。',
                'ハルはかせから の れんらくだ。',
                'ハルはかせ「きゅうで わるいが、けんきゅうじょへ きてくれ。」',
                'ハルはかせ「ちょっと みてほしい ものが ある。」',
              ],
            },
            { t: 'setFlag', flag: 'postgame_called' },
          ],
        },
      ],
    },
  ],

  warps: [
    { x: 4, y: 7, toMap: 'hajime_village', toX: 4, toY: 5, toDir: 'down' },
    { x: 5, y: 7, toMap: 'hajime_village', toX: 4, toY: 5, toDir: 'down' },
  ],

  signs: [
    { x: 6, y: 1, lines: ['テレビだ。', 'トーカイリーグの ちゅうけいを やっている。'] },
  ],

  npcs: [
    {
      id: 'mom',
      sprite: 'mom',
      x: 2,
      y: 2,
      dir: 'down',
      script: [
        {
          t: 'if',
          flag: 'met_professor',
          then: [
            {
              t: 'say',
              lines: ['あら、おかえり。すこし やすんでいきなさい。'],
            },
            { t: 'healParty' },
            { t: 'se', name: 'heal' },
            {
              t: 'say',
              lines: [
                'モンスターたちは げんきに なった！',
                'おかあさん「いってらっしゃい。きをつけてね。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'あら おきたのね。',
                'ハルはかせが よんでいたわよ。むらの みなみの けんきゅうじょへ いってらっしゃい。',
              ],
            },
            { t: 'setFlag', flag: 'mom_told_about_professor' },
          ],
        },
      ],
    },
  ],
};
