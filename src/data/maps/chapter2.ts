/**
 * だい2しょう : ガンザンシティ → ナギサシティ
 *
 *   3ばんどうろ → ツキカゲどうくつ → 4ばんどうろ → ナギサシティ
 *
 * このファイルには 4つの マップと 1つの ジムが はいっています。
 * 1つずつ さがすときは、したの「=====」の みだしを めやすに してください。
 */

import { makeCenter, makeShop } from './templates';
import type { MapData } from '../../types';

// ===================================================== 3ばんどうろ

export const route3: MapData = {
  id: 'route3',
  name: '3ばんどうろ',
  bgm: 'field',
  encounterTable: 'route3',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.####.....####....T', // 2
    'T.####.....####....T', // 3
    'T........#.........T', // 4
    ':.......##.........T', // 5  にし = ガンザンシティ
    'T.......##.........T', // 6
    'T..""...##...""""..T', // 7
    'T..""........""""..T', // 8
    'T..""........""""..T', // 9
    'T.........####.....T', // 10
    'T.........####.....T', // 11
    'T..................T', // 12
    'T.####.......####..T', // 13
    'T..................:', // 14 ひがし = ツキカゲどうくつ
    'TTTTTTTTTTTTTTTTTTTT', // 15
  ],

  warps: [
    { x: 0, y: 5, toMap: 'ganzan_city', toX: 18, toY: 7, toDir: 'left' },
    { x: 19, y: 14, toMap: 'tsukikage_cave', toX: 1, toY: 7, toDir: 'right' },
  ],

  signs: [
    { x: 2, y: 13, lines: ['「3ばんどうろ ── ひがしへ すすむと ツキカゲどうくつ」'] },
  ],

  items: [{ x: 17, y: 3, item: 'super_potion', count: 1, flag: 'item_route3_potion' }],

  npcs: [
    {
      id: 'route3_hiker',
      sprite: 'villager_a',
      x: 12,
      y: 12,
      dir: 'up',
      trainer: 'hiker_2',
      sight: 4,
      script: [{ t: 'say', lines: ['どうくつの なかは まっくらだ。きをつけて いけよ。'] }],
    },
    {
      id: 'route3_girl',
      sprite: 'girl',
      x: 4,
      y: 8,
      dir: 'right',
      trainer: 'picnicker_1',
      sight: 3,
      script: [{ t: 'say', lines: ['くさむらの モンスターも そだてれば つよくなるのよ。'] }],
    },
    {
      id: 'route3_villager',
      sprite: 'villager_b',
      x: 15,
      y: 12,
      dir: 'down',
      move: 'random',
      script: [
        {
          t: 'say',
          lines: [
            'ツキカゲどうくつの おくで、こだいの かせきが みつかったんだって。',
            'まだ だれも もっていっていないらしいよ。',
          ],
        },
      ],
    },
  ],
};

// ================================================== ツキカゲどうくつ

export const tsukikageCave: MapData = {
  id: 'tsukikage_cave',
  name: 'ツキカゲどうくつ',
  bgm: 'cave',
  encounterTable: 'tsukikage_cave',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '#..................#', // 1
    '#.####.......####..#', // 2
    '#.####.......####..#', // 3
    '#..................#', // 4
    '#......####........#', // 5
    '#......####........#', // 6
    ':..................#', // 7  にし = 3ばんどうろ
    '#..........####....#', // 8
    '#..........####....#', // 9
    '#..................#', // 10
    '#.####........###..#', // 11
    '#.####........###..#', // 12
    '#..................#', // 13
    '#..................:', // 14 ひがし = 4ばんどうろ
    '####################', // 15
  ],

  warps: [
    { x: 0, y: 7, toMap: 'route3', toX: 18, toY: 14, toDir: 'left' },
    { x: 19, y: 14, toMap: 'route4', toX: 1, toY: 4, toDir: 'right' },
  ],

  items: [{ x: 3, y: 13, item: 'ball', count: 5, flag: 'item_cave_balls' }],

  // かせきを えらぶ イベント (どちらか 1つだけ)
  interacts: [
    {
      x: 13,
      y: 2,
      script: [
        {
          t: 'if',
          flag: 'fossil_taken',
          then: [{ t: 'say', lines: ['いわの くぼみだ。もう なにも のこっていない。'] }],
          else: [
            {
              t: 'say',
              lines: [
                'いわの くぼみに 2つの かせきが うまっている。',
                'もちだせるのは どちらか かたほう だけ のようだ。',
              ],
            },
            {
              t: 'choice',
              prompt: ['どちらの かせきを もっていく？'],
              options: ['きばのかせき', 'つばさのかせき', 'やめておく'],
              branches: [
                [
                  { t: 'se', name: 'item' },
                  { t: 'giveItem', item: 'fossil_fang', count: 1 },
                  { t: 'setFlag', flag: 'fossil_taken' },
                  {
                    t: 'say',
                    lines: [
                      'きばのかせきを てにいれた！',
                      'いつか どこかで、これを よみがえらせる ばしょが あるかもしれない。',
                    ],
                  },
                ],
                [
                  { t: 'se', name: 'item' },
                  { t: 'giveItem', item: 'fossil_wing', count: 1 },
                  { t: 'setFlag', flag: 'fossil_taken' },
                  {
                    t: 'say',
                    lines: [
                      'つばさのかせきを てにいれた！',
                      'いつか どこかで、これを よみがえらせる ばしょが あるかもしれない。',
                    ],
                  },
                ],
                [{ t: 'say', lines: ['かせきは いわの なかに のこしておいた。'] }],
              ],
            },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'cave_hiker',
      sprite: 'villager_a',
      x: 8,
      y: 10,
      dir: 'right',
      trainer: 'hiker_3',
      sight: 4,
      script: [{ t: 'say', lines: ['この どうくつは バサミだらけだ。'] }],
    },
    {
      id: 'cave_scientist',
      sprite: 'prof_haru',
      x: 16,
      y: 4,
      dir: 'down',
      script: [
        {
          t: 'if',
          flag: 'fossil_taken',
          then: [
            {
              t: 'say',
              lines: ['その かせき、いつか よみがえらせられる ひが くるかもしれんな。'],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'この おくの いわに、こだいモンスターの かせきが 2つ うまっておる。',
                'もちだせるのは かたほう だけだ。よく かんがえて えらびなさい。',
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ===================================================== 4ばんどうろ

export const route4: MapData = {
  id: 'route4',
  name: '4ばんどうろ',
  bgm: 'field',
  encounterTable: 'route4',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'T..................T', // 1
    'T.""""......sss....T', // 2
    'T.""""......sss....T', // 3
    ':...........sss....T', // 4  にし = ツキカゲどうくつ
    'T...........sss~~~~T', // 5
    'T..####.....sss~~~~T', // 6
    'T..####.....sss~~~~T', // 7
    'T...........sss~~~~T', // 8
    'T.""""......sss~~~~T', // 9
    'T.""""......sss~~~~T', // 10
    'T...........sss....T', // 11
    'T.........:........T', // 12
    'TTTTTTTTTT:TTTTTTTTT', // 13 みなみ = ナギサシティ
  ],

  warps: [
    { x: 0, y: 4, toMap: 'tsukikage_cave', toX: 18, toY: 14, toDir: 'left' },
    { x: 10, y: 13, toMap: 'nagisa_city', toX: 8, toY: 1, toDir: 'down' },
  ],

  signs: [{ x: 2, y: 12, lines: ['「4ばんどうろ ── みなみへ すすむと ナギサシティ」'] }],

  npcs: [
    {
      id: 'route4_swimmer',
      sprite: 'girl',
      x: 13,
      y: 8,
      dir: 'left',
      trainer: 'swimmer_1',
      sight: 4,
      script: [{ t: 'say', lines: ['うみの モンスターは でんきに よわいのよ。'] }],
    },
    {
      id: 'route4_fisher',
      sprite: 'villager_a',
      x: 6,
      y: 11,
      dir: 'up',
      trainer: 'fisher_1',
      sight: 4,
      script: [{ t: 'say', lines: ['チビウオは よわいが、そだてると とんでもなく なるぞ。'] }],
    },
  ],
};

// =================================================== ナギサシティ

export const nagisaCity: MapData = {
  id: 'nagisa_city',
  name: 'ナギサシティ',
  bgm: 'village',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = 4ばんどうろ
    'T..................T', // 1
    'T.YYYY....YYYY.....T', // 2
    'T.YYYY....YYYY.....T', // 3
    'T.WWDW....WWDW.....T', // 4
    'T...:.......:......T', // 5
    'T,,,:,,,,,,,:,,,,,,T', // 6
    'T:::::::::::::::::::', // 7  ひがし = 5ばんどうろ
    'T...:.......:......T', // 8
    'T.S.:.......:..S...T', // 9
    'T...:.......:......T', // 10
    'T...:YYYYYY....~~~~T', // 11
    'T...:YYYYYY....~~~~T', // 12
    'T...:WWWDWW....~~~~T', // 13
    'T...::::::.....~~~~T', // 14
    'T..............~~~~T', // 15
    'T..............~~~~T', // 16
    'TTTTTTTTTTTTTTTTTTTT', // 17
  ],

  warps: [
    { x: 8, y: 0, toMap: 'route4', toX: 10, toY: 12, toDir: 'up' },
    { x: 4, y: 4, toMap: 'nagisa_center', toX: 5, toY: 8, toDir: 'up' },
    { x: 12, y: 4, toMap: 'nagisa_shop', toX: 4, toY: 7, toDir: 'up' },
    { x: 8, y: 13, toMap: 'nagisa_gym', toX: 5, toY: 12, toDir: 'up' },
    { x: 19, y: 7, toMap: 'route5', toX: 1, toY: 7, toDir: 'right' },
  ],

  signs: [
    { x: 2, y: 9, lines: ['「ナギサシティ ── うみと ともに いきる みなとまち」'] },
    {
      x: 15,
      y: 9,
      lines: ['「ナギサジム  ジムリーダー ナギサ」', '「うみでは よていどおりに なんて いかない」'],
    },
  ],

  npcs: [
    {
      id: 'nagisa_sailor',
      sprite: 'villager_a',
      x: 13,
      y: 15,
      dir: 'left',
      script: [
        {
          t: 'say',
          lines: [
            'ナギサは りょうしの むすめでな。ふねも じぶんで あやつるんだ。',
            'たたかいかたも うみみたいに よみにくいぞ。',
          ],
        },
      ],
    },
    {
      // ライバルせん (3) : ふなつきば
      id: 'rival_nagisa',
      sprite: 'rival_ren',
      x: 12,
      y: 16,
      dir: 'up',
      showIfFlag: 'badge_water',
      trainer: 'ren_3',
      sight: 3,
      script: [
        {
          t: 'if',
          flag: 'rival3_done',
          then: [{ t: 'say', lines: ['レン「つぎは まけない。ぜったいにな。」'] }],
          else: [{ t: 'say', lines: ['レン「ちょうど いいところに きたな。やるぞ。」'] }],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'レン「……なんで だよ。」',
            'レン「おれの ほうが ずっと バトルしてるのに。」',
            'レン「……いや、なんでもない。さきに いくぞ。」',
          ],
        },
        { t: 'setFlag', flag: 'rival3_done' },
      ],
    },
    {
      id: 'nagisa_girl',
      sprite: 'girl',
      x: 14,
      y: 7,
      dir: 'down',
      move: 'random',
      script: [
        {
          t: 'if',
          flag: 'rival3_done',
          then: [{ t: 'say', lines: ['あの レンって こ、ふなつきばから でていったよ。'] }],
          else: [{ t: 'say', lines: ['ふなつきばに、なんだか あせってる こが いたよ。'] }],
        },
      ],
    },
  ],
};

export const nagisaCenter = makeCenter('nagisa', 'ナギサシティ', 'nagisa_city', 4, 5);
export const nagisaShop = makeShop(
  'nagisa',
  'nagisa',
  'nagisa_city',
  12,
  5,
  'いいきずぐすりは たかいけど、そのぶん よく きくよ。',
);

// ===================================================== ナギサジム

export const nagisaGym: MapData = {
  id: 'nagisa_gym',
  name: 'ナギサジム',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____==____|', // 1
    '|__________|', // 2  ジムリーダー ナギサ
    '|~~~~~~~~~~|', // 3  すいめん (すいもん 2つで さがる)
    '|__________|', // 4
    '|~~~~__~~~~|', // 5
    '|~~~~__~~~~|', // 6
    '|__________|', // 7
    '|_L______L_|', // 8  すいもん レバー
    '|__________|', // 9
    '|~~~~__~~~~|', // 10
    '|__________|', // 11
    '|____DD____|', // 12
    'WWWWWWWWWWWW', // 13
  ],

  variants: [
    {
      flag: 'gym2_gate',
      tiles: [
        { x: 4, y: 3, ch: '_' },
        { x: 5, y: 3, ch: '_' },
        { x: 6, y: 3, ch: '_' },
        { x: 7, y: 3, ch: '_' },
      ],
    },
  ],

  warps: [
    { x: 5, y: 12, toMap: 'nagisa_city', toX: 8, toY: 14, toDir: 'down' },
    { x: 6, y: 12, toMap: 'nagisa_city', toX: 8, toY: 14, toDir: 'down' },
  ],

  interacts: [
    {
      x: 2,
      y: 8,
      script: [
        {
          t: 'if',
          flag: 'gym2_lever_a',
          then: [{ t: 'say', lines: ['ひだりの すいもんは すでに ひらいている。'] }],
          else: [
            { t: 'se', name: 'confirm' },
            { t: 'setFlag', flag: 'gym2_lever_a' },
            { t: 'say', lines: ['ひだりの すいもんを ひらいた！ みずが ながれだす おと。'] },
            {
              t: 'if',
              flag: 'gym2_lever_b',
              then: [
                { t: 'se', name: 'evolve' },
                { t: 'setFlag', flag: 'gym2_gate' },
                { t: 'say', lines: ['おくの すいめんが さがって、みちが あらわれた！'] },
              ],
              else: [{ t: 'say', lines: ['すいもんは もう 1つ あるようだ。'] }],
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
          flag: 'gym2_lever_b',
          then: [{ t: 'say', lines: ['みぎの すいもんは すでに ひらいている。'] }],
          else: [
            { t: 'se', name: 'confirm' },
            { t: 'setFlag', flag: 'gym2_lever_b' },
            { t: 'say', lines: ['みぎの すいもんを ひらいた！ みずが ながれだす おと。'] },
            {
              t: 'if',
              flag: 'gym2_lever_a',
              then: [
                { t: 'se', name: 'evolve' },
                { t: 'setFlag', flag: 'gym2_gate' },
                { t: 'say', lines: ['おくの すいめんが さがって、みちが あらわれた！'] },
              ],
              else: [{ t: 'say', lines: ['すいもんは もう 1つ あるようだ。'] }],
            },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'gym2_trainer_a',
      sprite: 'girl',
      x: 3,
      y: 9,
      dir: 'right',
      trainer: 'gym2_a',
      sight: 4,
      script: [{ t: 'say', lines: ['みずの ながれは よめないよ！'] }],
    },
    {
      id: 'gym2_trainer_b',
      sprite: 'boy',
      x: 8,
      y: 7,
      dir: 'left',
      trainer: 'gym2_b',
      sight: 4,
      script: [{ t: 'say', lines: ['すいもんを りょうほう ひらかないと おくへは いけないぞ。'] }],
    },
    {
      id: 'nagisa_leader',
      sprite: 'girl',
      x: 5,
      y: 2,
      dir: 'down',
      trainer: 'nagisa',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'badge_water',
          then: [
            {
              t: 'say',
              lines: [
                'ナギサ「また きたのかい！ いつでも あいてに なるよ。」',
                'ナギサ「うみでは よていどおりに なんて いかないんだ。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ナギサ「よく きたね！ あたしが ナギサだ。」',
                'ナギサ「うみでは よていどおりに なんて いかない。」',
                'ナギサ「あんたの さくせん、どこまで つうじるかな？」',
              ],
            },
            { t: 'trainerBattle', id: 'nagisa' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'ナギサ「はっはっは！ みごとに よみきられたね。」',
            'ナギサ「あんた、いい めを してるよ。」',
          ],
        },
        { t: 'se', name: 'item' },
        { t: 'giveBadge', id: 'water' },
        { t: 'setFlag', flag: 'badge_water' },
        { t: 'say', lines: ['シオサイバッジを てにいれた！'] },
        { t: 'giveItem', item: 'super_potion', count: 2 },
        { t: 'say', lines: ['ナギサから いいきずぐすりを 2つ もらった！'] },
        {
          t: 'say',
          lines: [
            'ナギサ「つぎは ひがしの クロガネシティかい。」',
            'ナギサ「あそこの みずは……あまり きれいじゃない。きをつけな。」',
          ],
        },
      ],
    },
  ],
};
