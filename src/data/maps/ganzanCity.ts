/**
 * ガンザンシティ
 * さいしょの まち。かいふくセンター・ショップ・いわタイプのジムが ある。
 */

import type { MapData } from '../../types';

export const ganzanCity: MapData = {
  id: 'ganzan_city',
  name: 'ガンザンシティ',
  bgm: 'village',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.YYYY....YYYY.....T', // 2  ひだり=センター みぎ=ショップ
    'T.YYYY....YYYY.....T', // 3
    'T.WWDW....WWDW.....T', // 4
    'T...:.......:......T', // 5
    'T,,,:,,,,,,,:,,,,,,T', // 6
    'T:::::::::::::::::::', // 7  ひがし = 3ばんどうろ
    'T...:.......:......T', // 8
    'T.S.:.......:..S...T', // 9
    'T...:.......:......T', // 10
    'T...:YYYYYY........T', // 11 ジム
    'T...:YYYYYY........T', // 12
    'T...:WWWDWW........T', // 13
    'T...::::::.........T', // 14
    'T..................T', // 15
    'T.......:..........T', // 16
    'TTTTTTTT:TTTTTTTTTTT', // 17 みなみ = 2ばんどうろ
  ],

  warps: [
    { x: 4, y: 4, toMap: 'ganzan_center', toX: 5, toY: 8, toDir: 'up' },
    { x: 12, y: 4, toMap: 'ganzan_shop', toX: 4, toY: 7, toDir: 'up' },
    { x: 8, y: 13, toMap: 'ganzan_gym', toX: 5, toY: 12, toDir: 'up' },
    { x: 8, y: 17, toMap: 'route2', toX: 8, toY: 1, toDir: 'down' },
    { x: 19, y: 7, toMap: 'route3', toX: 1, toY: 5, toDir: 'right' },
  ],

  signs: [
    {
      x: 2,
      y: 9,
      lines: ['「ガンザンシティ ── いしを けずり、いしと ともに いきる まち」'],
    },
    {
      x: 15,
      y: 9,
      lines: [
        '「ガンザンジム  ジムリーダー ゲンジ」',
        '「つよさとは、たおれないことだ」',
      ],
    },
  ],

  npcs: [
    {
      id: 'ganzan_old',
      sprite: 'villager_a',
      x: 6,
      y: 8,
      dir: 'down',
      script: [
        {
          t: 'if',
          flag: 'badge_rock',
          then: [{ t: 'say', lines: ['ゲンジに かったのか。たいしたもんだ。'] }],
          else: [
            {
              t: 'say',
              lines: [
                'ゲンジの いわタイプは かたいぞ。',
                'みずか くさタイプの わざが あると ずいぶん らくに なるはずだ。',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ganzan_girl',
      sprite: 'girl',
      x: 14,
      y: 7,
      dir: 'down',
      move: 'random',
      script: [
        { t: 'say', lines: ['さっき レンって こが ジムへ はいっていったよ。'] },
      ],
    },
    {
      // ライバルせん (2) : バッジを とって まちを でようとすると あらわれる
      id: 'rival_ganzan',
      sprite: 'rival_ren',
      x: 17,
      y: 8,
      dir: 'up',
      showIfFlag: 'badge_rock',
      trainer: 'ren_2',
      sight: 3,
      script: [
        {
          t: 'if',
          flag: 'rival2_done',
          then: [
            {
              t: 'say',
              lines: ['レン「ひがしへ いくのか。おれは もう さきに いってるからな。」'],
            },
          ],
          else: [{ t: 'say', lines: ['レン「よう。ちょっと しょうぶしろよ。」'] }],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'レン「ちっ……まだ おれの ほうが つよいと おもってたのにな。」',
            'レン「おまえ、ずかんなんか うめながら たびしてるのか？」',
            'レン「そんなことしてたら おれに おいつけないぞ。」',
          ],
        },
        { t: 'setFlag', flag: 'rival2_done' },
      ],
    },
    {
      id: 'ganzan_boy',
      sprite: 'boy',
      x: 10,
      y: 15,
      dir: 'up',
      script: [
        {
          t: 'say',
          lines: ['センターの おねえさんに はなしかけると、てもちが ぜんぶ げんきに なるよ。'],
        },
      ],
    },
  ],
};
