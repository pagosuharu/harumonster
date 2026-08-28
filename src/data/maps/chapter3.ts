/**
 * だい3しょう : ナギサシティ → クロガネシティ
 *
 *   5ばんどうろ → ミドロしつげん → クロガネシティ
 *
 * ここで「ネオ社」が はじめて すがたを あらわします。
 */

import { makeCenter, makeShop } from './templates';
import type { MapData } from '../../types';

// ===================================================== 5ばんどうろ

export const route5: MapData = {
  id: 'route5',
  name: '5ばんどうろ',
  bgm: 'field',
  encounterTable: 'route5',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.""""......""""...T', // 2
    'T.""""......""""...T', // 3
    'T..................T', // 4
    'T...TTTT....TTTT...T', // 5
    'T..................T', // 6
    ':..................:', // 7  にし=ナギサ / ひがし=ミドロしつげん
    'T..................T', // 8
    'T...TTTT....TTTT...T', // 9
    'T..................T', // 10
    'T.""""......""""...T', // 11
    'T.""""......""""...T', // 12
    'TTTTTTTTTTTTTTTTTTTT', // 13
  ],

  warps: [
    { x: 0, y: 7, toMap: 'nagisa_city', toX: 18, toY: 7, toDir: 'left' },
    { x: 19, y: 7, toMap: 'midoro_swamp', toX: 1, toY: 5, toDir: 'right' },
  ],

  signs: [{ x: 5, y: 5, lines: ['「5ばんどうろ ── ひがしは ミドロしつげん」'] }],

  items: [{ x: 17, y: 2, item: 'hyper_potion', count: 1, flag: 'item_route5_potion' }],

  npcs: [
    {
      id: 'route5_farmer',
      sprite: 'villager_a',
      x: 8,
      y: 6,
      dir: 'down',
      trainer: 'farmer_1',
      sight: 4,
      script: [{ t: 'say', lines: ['のうさぎょうの あいまに モンスターを そだてとるんじゃ。'] }],
    },
    {
      id: 'route5_girl',
      sprite: 'girl',
      x: 13,
      y: 10,
      dir: 'left',
      trainer: 'picnicker_2',
      sight: 4,
      script: [{ t: 'say', lines: ['しつげんの みずが むらさきなの。こわいわ。'] }],
    },
    {
      id: 'route5_villager',
      sprite: 'villager_b',
      x: 4,
      y: 8,
      dir: 'right',
      move: 'random',
      script: [
        {
          t: 'say',
          lines: [
            'ミドロしつげんの みずが よごれてきたのは、クロガネの こうじょうの せいらしい。',
            'ネオ社って かいしゃが もってるんだと。',
          ],
        },
      ],
    },
  ],
};

// =================================================== ミドロしつげん

export const midoroSwamp: MapData = {
  id: 'midoro_swamp',
  name: 'ミドロしつげん',
  bgm: 'field',
  encounterTable: 'midoro_swamp',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.""""..~~~~.""""..T', // 2
    'T.""""..~~~~.""""..T', // 3
    'T..................T', // 4
    ':......~~~~~~......T', // 5  にし = 5ばんどうろ
    'T......~~~~~~......T', // 6
    'T..................T', // 7
    'T.""""......""""...T', // 8
    'T.""""......""""...T', // 9
    'T..................T', // 10
    'T....~~~~~~~~......T', // 11
    'T....~~~~~~~~......T', // 12
    'T..................T', // 13
    'T..................:', // 14 ひがし = クロガネシティ
    'TTTTTTTTTTTTTTTTTTTT', // 15
  ],

  warps: [
    { x: 0, y: 5, toMap: 'route5', toX: 18, toY: 7, toDir: 'left' },
    { x: 19, y: 14, toMap: 'kurogane_city', toX: 1, toY: 7, toDir: 'right' },
  ],

  signs: [
    {
      x: 3,
      y: 13,
      lines: ['「ミドロしつげん ── みずに ふれないよう ちゅうい」', 'よく みると みずが むらさきに にごっている。'],
    },
  ],

  items: [{ x: 2, y: 1, item: 'antidote', count: 3, flag: 'item_midoro_antidote' }],

  npcs: [
    {
      // ネオ社 はつとうじょう
      id: 'neo_grunt_1',
      sprite: 'villager_b',
      x: 14,
      y: 7,
      dir: 'left',
      trainer: 'neo_grunt_1',
      sight: 4,
      script: [
        {
          t: 'if',
          flag: 'neo_event_1',
          then: [
            { t: 'say', lines: ['ネオ社員「……この しつげんの ことは わすれろ。」'] },
          ],
          else: [{ t: 'say', lines: ['ネオ社員「みるな。ここは たちいりきんしだ。」'] }],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'ネオ社員「くっ……」',
            'ネオ社員「われわれ ネオ社は、モンスターに たよる じだいを おわらせる。」',
            'ネオ社員「この しつげんの みずも、そのための ぎせいに すぎない。」',
          ],
        },
        { t: 'setFlag', flag: 'neo_event_1' },
        {
          t: 'say',
          lines: [
            'ネオ社員は クロガネシティの ほうへ さっていった。',
            'あとには むらさきいろの みずだまりだけが のこった。',
          ],
        },
      ],
    },
    {
      id: 'swamp_trainer',
      sprite: 'boy',
      x: 6,
      y: 10,
      dir: 'up',
      trainer: 'burglar_1',
      sight: 4,
      script: [{ t: 'say', lines: ['どくタイプは じょうたいいじょうが やっかいだろ？'] }],
    },
  ],
};

// ================================================== クロガネシティ

export const kuroganeCity: MapData = {
  id: 'kurogane_city',
  name: 'クロガネシティ',
  bgm: 'village',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = 6ばんどうろ
    'T.......:..........T', // 1
    'T.YYYY..:.YYYY.....T', // 2
    'T.YYYY..:.YYYY.....T', // 3
    'T.WWDW..:.WWDW.....T', // 4
    'T...:...:...:......T', // 5
    'T...:...:...:......T', // 6
    '::::::::::::::::::.T', // 7  にし = ミドロしつげん
    'T...:.......:......T', // 8
    'T.S.:.......:..S...T', // 9
    'T...:.......:......T', // 10
    'T...:YYYYYY........T', // 11
    'T...:YYYYYY........T', // 12
    'T...:WWWDWW........T', // 13
    'T...::::::.........T', // 14
    'T..MMMM....MMMM....T', // 15 こうじょう
    'T..MMMM....MMMM....T', // 16
    'TTTTTTTTTTTTTTTTTTTT', // 17
  ],

  warps: [
    { x: 0, y: 7, toMap: 'midoro_swamp', toX: 18, toY: 14, toDir: 'left' },
    { x: 4, y: 4, toMap: 'kurogane_center', toX: 5, toY: 8, toDir: 'up' },
    { x: 12, y: 4, toMap: 'kurogane_shop', toX: 4, toY: 7, toDir: 'up' },
    { x: 8, y: 13, toMap: 'kurogane_gym', toX: 5, toY: 12, toDir: 'up' },
    { x: 8, y: 0, toMap: 'route6', toX: 8, toY: 14, toDir: 'up' },
  ],

  signs: [
    {
      x: 2,
      y: 9,
      lines: ['「クロガネシティ ── てつと けむりの まち」', 'こうじょうの おおくは ネオ社の もちものだ。'],
    },
    {
      x: 15,
      y: 9,
      lines: ['「クロガネジム  ジムリーダー ドクマ」', '「どくそのものに ぜんあくは ない」'],
    },
  ],

  npcs: [
    {
      id: 'kurogane_worker',
      sprite: 'villager_a',
      x: 6,
      y: 10,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: [
            'ドクマさんは あやしく みえるが、じつは しつげんの おせんを しらべてるんだ。',
            'ネオ社に たったひとりで たてついてるんだよ。',
          ],
        },
      ],
    },
    {
      id: 'kurogane_girl',
      sprite: 'girl',
      x: 14,
      y: 8,
      dir: 'down',
      move: 'random',
      script: [
        { t: 'say', lines: ['ジムの そうちは、いろの ちがう くすりを まぜて とびらを あけるの。'] },
      ],
    },
  ],
};

export const kuroganeCenter = makeCenter('kurogane', 'クロガネシティ', 'kurogane_city', 4, 5);
export const kuroganeShop = makeShop(
  'kurogane',
  'kurogane',
  'kurogane_city',
  12,
  5,
  'この まちでは どくけしが とぶように うれるよ。',
);

// ==================================================== クロガネジム

/** せいかいの くすり。かえたいときは ここだけ なおしてください */
const GYM3_ANSWER = 1; // 0=あか 1=あお 2=きいろ

export const kuroganeGym: MapData = {
  id: 'kurogane_gym',
  name: 'クロガネジム',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____==____|', // 1
    '|__________|', // 2  ジムリーダー ドクマ
    '|OOOOOOOOOO|', // 3  やくひんで ひらく とびら
    '|__________|', // 4
    '|_MM____MM_|', // 5
    '|_MM____MM_|', // 6
    '|__________|', // 7
    '|____LL____|', // 8  やくひん そうち
    '|__________|', // 9
    '|_MM____MM_|', // 10
    '|__________|', // 11
    '|____DD____|', // 12
    'WWWWWWWWWWWW', // 13
  ],

  variants: [
    {
      flag: 'gym3_gate',
      tiles: [
        { x: 5, y: 3, ch: 'g' },
        { x: 6, y: 3, ch: 'g' },
      ],
    },
  ],

  warps: [
    { x: 5, y: 12, toMap: 'kurogane_city', toX: 8, toY: 14, toDir: 'down' },
    { x: 6, y: 12, toMap: 'kurogane_city', toX: 8, toY: 14, toDir: 'down' },
  ],

  interacts: [
    {
      x: 5,
      y: 8,
      script: [
        {
          t: 'if',
          flag: 'gym3_gate',
          then: [{ t: 'say', lines: ['そうちは しずかに なっている。とびらは もう ひらいた。'] }],
          else: [
            {
              t: 'say',
              lines: [
                'そうちに 3つの くすりが セットされている。',
                'ただしい いろを えらぶと、おくの とびらが ひらくらしい。',
              ],
            },
            {
              t: 'choice',
              prompt: ['どの くすりを つかう？'],
              options: ['あかい くすり', 'あおい くすり', 'きいろい くすり'],
              branches: [
                [
                  { t: 'se', name: 'error' },
                  { t: 'say', lines: ['ぷしゅう！ どくガスが ふきだした！ あわてて とびのいた。'] },
                ],
                [
                  { t: 'se', name: 'evolve' },
                  { t: 'setFlag', flag: 'gym3_gate' },
                  { t: 'say', lines: ['カチリ。おくの とびらが ひらいた！'] },
                ],
                [
                  { t: 'se', name: 'error' },
                  { t: 'say', lines: ['ぷしゅう！ どくガスが ふきだした！ あわてて とびのいた。'] },
                ],
              ],
            },
          ],
        },
      ],
    },
    {
      x: 6,
      y: 8,
      script: [
        {
          t: 'if',
          flag: 'gym3_gate',
          then: [{ t: 'say', lines: ['そうちは しずかに なっている。とびらは もう ひらいた。'] }],
          else: [
            {
              t: 'say',
              lines: ['そうちの よこに メモが ある。', '「うみの いろを えらべ」と かいてある。'],
            },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'gym3_trainer_a',
      sprite: 'villager_a',
      x: 3,
      y: 9,
      dir: 'right',
      trainer: 'gym3_a',
      sight: 4,
      script: [{ t: 'say', lines: ['そうちの こたえは、そらでも つちでもない いろさ。'] }],
    },
    {
      id: 'gym3_trainer_b',
      sprite: 'boy',
      x: 8,
      y: 7,
      dir: 'left',
      trainer: 'gym3_b',
      sight: 4,
      script: [{ t: 'say', lines: ['どくけしを もってきたか？ もってないなら つらいぞ。'] }],
    },
    {
      id: 'dokuma',
      sprite: 'villager_b',
      x: 5,
      y: 2,
      dir: 'down',
      trainer: 'dokuma',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'badge_poison',
          then: [
            {
              t: 'say',
              lines: [
                'ドクマ「しつげんの みずは、まだ もとに もどらない。」',
                'ドクマ「だが しらべつづける。それが わたしの やりかただ。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ドクマ「……よく ここまで きたな。」',
                'ドクマ「わたしは ドクマ。もとは かがくけんきゅうしゃだ。」',
                'ドクマ「どくそのものに ぜんあくは ない。あつかう ものの もんだいだ。」',
              ],
            },
            { t: 'trainerBattle', id: 'dokuma' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'ドクマ「……なるほど。じょうたいいじょうにも まけなかったか。」',
            'ドクマ「きみは いい トレーナーだ。」',
          ],
        },
        { t: 'se', name: 'item' },
        { t: 'giveBadge', id: 'poison' },
        { t: 'setFlag', flag: 'badge_poison' },
        { t: 'say', lines: ['ドクバッジを てにいれた！'] },
        { t: 'giveItem', item: 'antidote', count: 5 },
        { t: 'say', lines: ['ドクマから どくけしを 5つ もらった！'] },
        {
          t: 'say',
          lines: [
            'ドクマ「ひとつ たのみが ある。」',
            'ドクマ「ネオ社を みかけたら、なにを しているか よく みておいてくれ。」',
            'ドクマ「わたしひとりでは、もう おいつかない。」',
          ],
        },
        { t: 'setFlag', flag: 'neo_watch_started' },
      ],
    },
  ],
};
