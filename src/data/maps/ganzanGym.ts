/**
 * ガンザンジム (いわタイプ)
 *
 * しかけ: 2つの レバーを りょうほう ひくと、
 *         おくへ つづく いわの かべが ひらきます。
 *
 * かべが ひらく しくみは variants で かいています。
 * gym1_gate フラグが たつと (5,3) と (6,3) が ジムのゆかに かわります。
 */

import type { MapData } from '../../types';

export const ganzanGym: MapData = {
  id: 'ganzan_gym',
  name: 'ガンザンジム',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____==____|', // 1
    '|__________|', // 2  ジムリーダー
    '|OOOOOOOOOO|', // 3  いわの かべ (レバー2つで ひらく)
    '|__________|', // 4
    '|_OO____OO_|', // 5
    '|_OO____OO_|', // 6
    '|__________|', // 7
    '|_L______L_|', // 8  レバー
    '|__________|', // 9
    '|_OO____OO_|', // 10
    '|__________|', // 11
    '|____DD____|', // 12
    'WWWWWWWWWWWW', // 13
  ],

  variants: [
    {
      flag: 'gym1_gate',
      tiles: [
        { x: 5, y: 3, ch: 'g' },
        { x: 6, y: 3, ch: 'g' },
      ],
    },
  ],

  warps: [
    { x: 5, y: 12, toMap: 'ganzan_city', toX: 8, toY: 14, toDir: 'down' },
    { x: 6, y: 12, toMap: 'ganzan_city', toX: 8, toY: 14, toDir: 'down' },
  ],

  interacts: [
    {
      x: 2,
      y: 8,
      script: [
        {
          t: 'if',
          flag: 'gym1_lever_a',
          then: [{ t: 'say', lines: ['この レバーは すでに ひかれている。'] }],
          else: [
            { t: 'se', name: 'confirm' },
            { t: 'setFlag', flag: 'gym1_lever_a' },
            { t: 'say', lines: ['レバーを ひいた！ どこかで トロッコが うごく おとが した。'] },
            {
              t: 'if',
              flag: 'gym1_lever_b',
              then: [
                { t: 'se', name: 'evolve' },
                { t: 'setFlag', flag: 'gym1_gate' },
                { t: 'say', lines: ['おくの いわの かべが ひらいた！'] },
              ],
              else: [{ t: 'say', lines: ['まだ なにも おきない。レバーは もう 1つ あるようだ。'] }],
            },
          ],
        },
      ],
    },
    {
      x: 9,
      y: 8,
      script: [
        {
          t: 'if',
          flag: 'gym1_lever_b',
          then: [{ t: 'say', lines: ['この レバーは すでに ひかれている。'] }],
          else: [
            { t: 'se', name: 'confirm' },
            { t: 'setFlag', flag: 'gym1_lever_b' },
            { t: 'say', lines: ['レバーを ひいた！ どこかで トロッコが うごく おとが した。'] },
            {
              t: 'if',
              flag: 'gym1_lever_a',
              then: [
                { t: 'se', name: 'evolve' },
                { t: 'setFlag', flag: 'gym1_gate' },
                { t: 'say', lines: ['おくの いわの かべが ひらいた！'] },
              ],
              else: [{ t: 'say', lines: ['まだ なにも おきない。レバーは もう 1つ あるようだ。'] }],
            },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'gym1_trainer_a',
      sprite: 'villager_a',
      x: 3,
      y: 9,
      dir: 'right',
      trainer: 'gym1_a',
      sight: 4,
      script: [{ t: 'say', lines: ['いわは かたい。だが くだけないわけじゃない。'] }],
    },
    {
      id: 'gym1_trainer_b',
      sprite: 'boy',
      x: 8,
      y: 7,
      dir: 'left',
      trainer: 'gym1_b',
      sight: 4,
      script: [{ t: 'say', lines: ['レバーは 2つ。りょうほう ひかないと おくへは いけないぜ。'] }],
    },
    {
      id: 'genji',
      sprite: 'villager_b',
      x: 5,
      y: 2,
      dir: 'down',
      trainer: 'genji',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'badge_rock',
          then: [
            {
              t: 'say',
              lines: [
                'ゲンジ「いい たたかいだった。」',
                'ゲンジ「つよさとは、たおれないことだ。わすれるな。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ゲンジ「……よく ここまで きた。」',
                'ゲンジ「わしは ゲンジ。この まちで いしを けずって いきてきた。」',
                'ゲンジ「つよさとは、たおれないことだ。それを おしえてやろう。」',
              ],
            },
            { t: 'trainerBattle', id: 'genji' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'ゲンジ「……みごとだ。」',
            'ゲンジ「きみの モンスターは、たおれても たちあがった。」',
          ],
        },
        { t: 'se', name: 'item' },
        { t: 'giveBadge', id: 'rock' },
        { t: 'setFlag', flag: 'badge_rock' },
        { t: 'say', lines: ['ガンセキバッジを てにいれた！'] },
        { t: 'giveItem', item: 'potion', count: 2 },
        { t: 'say', lines: ['ゲンジから きずぐすりを 2つ もらった！'] },
        {
          t: 'say',
          lines: [
            'ゲンジ「つぎは みなみの ナギサシティだ。」',
            'ゲンジ「うみの ジムリーダーは、わしとは まるで ちがうぞ。」',
          ],
        },
      ],
    },
  ],
};
