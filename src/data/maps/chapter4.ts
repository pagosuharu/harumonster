/**
 * だい4しょう : クロガネシティ → ユキシロむら
 *
 *   6ばんどうろ → カゼナキとうげ → シロガネゆきやま → ユキシロむら
 *
 * シロガネゆきやまでは、ごくまれに リュコ (ドラゴン) が でます。
 * ユキシロジムは こおりの ゆかを すべる しかけです。
 */

import { makeCenter, makeShop } from './templates';
import type { MapData } from '../../types';

// ===================================================== 6ばんどうろ

export const route6: MapData = {
  id: 'route6',
  name: '6ばんどうろ',
  bgm: 'field',
  encounterTable: 'route6',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = カゼナキとうげ
    'T..................T', // 1
    'T.ssss......ssss...T', // 2
    'T.""""......""""...T', // 3
    'T..................T', // 4
    'T....####...####...T', // 5
    'T....####...####...T', // 6
    'T..................T', // 7
    'T.""""......""""...T', // 8
    'T.ssss......ssss...T', // 9
    'T..................T', // 10
    'T....####...####...T', // 11
    'T..................T', // 12
    'T..................T', // 13
    'T.......:..........T', // 14
    'TTTTTTTT:TTTTTTTTTTT', // 15 みなみ = クロガネシティ
  ],

  warps: [
    { x: 8, y: 15, toMap: 'kurogane_city', toX: 8, toY: 2, toDir: 'down' },
    { x: 8, y: 0, toMap: 'kazenaki_pass', toX: 8, toY: 14, toDir: 'up' },
  ],

  signs: [{ x: 3, y: 12, lines: ['「6ばんどうろ ── きたは カゼナキとうげ」'] }],

  items: [{ x: 17, y: 8, item: 'hyper_potion', count: 1, flag: 'item_route6_potion' }],

  npcs: [
    {
      id: 'route6_hiker',
      sprite: 'villager_a',
      x: 8,
      y: 10,
      dir: 'down',
      trainer: 'hiker_4',
      sight: 4,
      script: [{ t: 'say', lines: ['きたの とうげは かぜが つよい。きをつけろよ。'] }],
    },
    {
      id: 'route6_boy',
      sprite: 'boy',
      x: 13,
      y: 4,
      dir: 'left',
      trainer: 'youngster_2',
      sight: 4,
      script: [{ t: 'say', lines: ['こうやの モンスターは タフだぞ！'] }],
    },
  ],
};

// =================================================== カゼナキとうげ

export const kazenakiPass: MapData = {
  id: 'kazenaki_pass',
  name: 'カゼナキとうげ',
  bgm: 'cave',
  encounterTable: 'kazenaki_pass',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = シロガネゆきやま
    '#..................#', // 1
    '#.####......####...#', // 2
    '#.####......####...#', // 3
    '#..................#', // 4
    '#....##......##....#', // 5
    '#....##......##....#', // 6
    '#..""..........""..#', // 7
    '#..""..........""..#', // 8
    '#..................#', // 9
    '#.####......####...#', // 10
    '#.####......####...#', // 11
    '#..................#', // 12
    '#..................#', // 13
    '#.......:..........#', // 14
    'TTTTTTTT:TTTTTTTTTTT', // 15 みなみ = 6ばんどうろ
  ],

  warps: [
    { x: 8, y: 15, toMap: 'route6', toX: 8, toY: 1, toDir: 'down' },
    { x: 8, y: 0, toMap: 'shirogane_mountain', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 3,
      y: 12,
      lines: ['「カゼナキとうげ ── らいうんの ひは イナズが あらわれるという」'],
    },
  ],

  items: [{ x: 16, y: 12, item: 'ball_super', count: 3, flag: 'item_kazenaki_balls' }],

  npcs: [
    {
      id: 'pass_hiker',
      sprite: 'villager_a',
      x: 12,
      y: 9,
      dir: 'left',
      trainer: 'hiker_5',
      sight: 4,
      script: [{ t: 'say', lines: ['とうげを こえれば ゆきやまだ。そうびは じゅうぶんか？'] }],
    },
    {
      id: 'pass_girl',
      sprite: 'girl',
      x: 5,
      y: 13,
      dir: 'up',
      trainer: 'picnicker_3',
      sight: 3,
      script: [{ t: 'say', lines: ['ここで イナズを みたことが あるの。すごく はやかった！'] }],
    },
  ],
};

// ================================================= シロガネゆきやま

export const shiroganeMountain: MapData = {
  id: 'shirogane_mountain',
  name: 'シロガネゆきやま',
  bgm: 'cave',
  encounterTable: 'shirogane_mountain',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = ユキシロむら
    'nnnnnnnnnnnnnnnnnnnn', // 1
    'n.NNNN......NNNN...n', // 2
    'n.NNNN......NNNN...n', // 3
    'n..................n', // 4
    'n....####...####...n', // 5
    'n....####...####...n', // 6
    'n..................n', // 7
    'n..NNNN....NNNN....n', // 8
    'n..NNNN....NNNN....n', // 9
    'n..................n', // 10
    'n...####....####...n', // 11
    'n...####....####...n', // 12
    'n..................n', // 13
    'n..NNNN....NNNN....n', // 14
    'n..................n', // 15
    'n.......:..........n', // 16
    'TTTTTTTT:TTTTTTTTTTT', // 17 みなみ = カゼナキとうげ
  ],

  warps: [
    { x: 8, y: 17, toMap: 'kazenaki_pass', toX: 8, toY: 1, toDir: 'down' },
    { x: 8, y: 0, toMap: 'yukishiro_village', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 3,
      y: 15,
      lines: [
        '「シロガネゆきやま ── いそぐ ものほど、やまでは しぬ」',
        'ふもとの おかみの ことばだ という。',
      ],
    },
  ],

  items: [{ x: 17, y: 4, item: 'ice_heal', count: 3, flag: 'item_shirogane_iceheal' }],

  npcs: [
    {
      // ライバルせん (4) : ゆきやまの ちょうじょう
      id: 'rival_snow',
      sprite: 'rival_ren',
      x: 8,
      y: 4,
      dir: 'down',
      showIfFlag: 'badge_poison',
      trainer: 'ren_4',
      sight: 3,
      script: [
        {
          t: 'if',
          flag: 'rival4_done',
          then: [
            {
              t: 'say',
              lines: [
                'レン「……なんでだよ。」',
                'レン「おれの ほうが ずっと バトルしてるのに……」',
              ],
            },
          ],
          else: [{ t: 'say', lines: ['レン「ここで あうとはな。ちょうど いい。」'] }],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'レン「……なんでだよ。」',
            'レン「おれの ほうが ずっと バトルしてるのに……」',
            'レン「……わるい。いまのは なしだ。」',
            'レン「おれは 5つめの ジムへ いく。じゃあな。」',
          ],
        },
        { t: 'setFlag', flag: 'rival4_done' },
      ],
    },
    {
      id: 'snow_hiker',
      sprite: 'villager_a',
      x: 13,
      y: 10,
      dir: 'left',
      trainer: 'skier_1',
      sight: 4,
      script: [{ t: 'say', lines: ['ふぶきの なかでも モンスターは たたかえるんだ。'] }],
    },
    {
      id: 'snow_researcher',
      sprite: 'prof_haru',
      x: 4,
      y: 7,
      dir: 'right',
      script: [
        {
          t: 'say',
          lines: [
            'この やまの おくで、りゅうの ような モンスターを みた という はなしが ある。',
            'リュコ、というらしい。めったに でてこないがな。',
          ],
        },
      ],
    },
  ],
};

// ==================================================== ユキシロむら

export const yukishiroVillage: MapData = {
  id: 'yukishiro_village',
  name: 'ユキシロむら',
  bgm: 'village',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'n..................n', // 1
    'n.YYYY....YYYY.....n', // 2
    'n.YYYY....YYYY.....n', // 3
    'n.WWDW....WWDW.....n', // 4
    'n...:.......:......n', // 5
    'n...:.......:......n', // 6
    'n:::::::::::::::::::', // 7  ひがし = 7ばんどうろ
    'n...:.......:......n', // 8
    'n.S.:.......:..S...n', // 9
    'n...:.......:......n', // 10
    'n...:YYYYYY........n', // 11
    'n...:YYYYYY........n', // 12
    'n...:WWWDWW........n', // 13
    'n...::::::.........n', // 14
    'n..................n', // 15
    'n.......:..........n', // 16
    'TTTTTTTT:TTTTTTTTTTT', // 17 みなみ = シロガネゆきやま
  ],

  warps: [
    { x: 8, y: 17, toMap: 'shirogane_mountain', toX: 8, toY: 1, toDir: 'down' },
    { x: 4, y: 4, toMap: 'yukishiro_center', toX: 5, toY: 8, toDir: 'up' },
    { x: 12, y: 4, toMap: 'yukishiro_shop', toX: 4, toY: 7, toDir: 'up' },
    { x: 8, y: 13, toMap: 'yukishiro_gym', toX: 5, toY: 12, toDir: 'up' },
    { x: 19, y: 7, toMap: 'route7', toX: 1, toY: 5, toDir: 'right' },
  ],

  signs: [
    { x: 2, y: 9, lines: ['「ユキシロむら ── おんせんと ゆきの さと」'] },
    {
      x: 15,
      y: 9,
      lines: ['「ユキシロジム  ジムリーダー フユカ」', '「いそぐ ものほど、やまでは しぬ」'],
    },
  ],

  npcs: [
    {
      id: 'yukishiro_old',
      sprite: 'villager_a',
      x: 6,
      y: 8,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: [
            'フユカさんは わかいころ、でんせつの モンスターを さがして この やまを なんども こえたそうだ。',
            'いまは おんせんりょかんの おかみさ。',
          ],
        },
      ],
    },
    {
      id: 'yukishiro_girl',
      sprite: 'girl',
      x: 14,
      y: 7,
      dir: 'down',
      move: 'random',
      script: [
        { t: 'say', lines: ['ジムの ゆかは こおってるの。すべりだしたら とまれないよ。'] },
      ],
    },
  ],
};

export const yukishiroCenter = makeCenter('yukishiro', 'ユキシロむら', 'yukishiro_village', 4, 5);
export const yukishiroShop = makeShop(
  'yukishiro',
  'yukishiro',
  'yukishiro_village',
  12,
  5,
  'ゆきやまでは こおりなおしが やくに たつよ。',
);

// ==================================================== ユキシロジム

export const yukishiroGym: MapData = {
  id: 'yukishiro_gym',
  name: 'ユキシロジム',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____==____|', // 1
    '|__________|', // 2  ジムリーダー フユカ
    '|__________|', // 3
    '|iiiiiiiiii|', // 4  こおりの ゆか
    '|iiOOOOOOii|', // 5
    '|iiiiiiiiii|', // 6
    '|iiOOOOOOii|', // 7
    '|iiiiiiiiii|', // 8
    '|__________|', // 9
    '|__________|', // 10
    '|__________|', // 11
    '|____DD____|', // 12
    'WWWWWWWWWWWW', // 13
  ],

  warps: [
    { x: 5, y: 12, toMap: 'yukishiro_village', toX: 8, toY: 14, toDir: 'down' },
    { x: 6, y: 12, toMap: 'yukishiro_village', toX: 8, toY: 14, toDir: 'down' },
  ],

  npcs: [
    {
      id: 'gym4_trainer_a',
      sprite: 'girl',
      x: 2,
      y: 10,
      dir: 'right',
      trainer: 'gym4_a',
      sight: 4,
      script: [{ t: 'say', lines: ['こおりの ゆかは、かべに ぶつかるまで とまれないよ。'] }],
    },
    {
      id: 'gym4_trainer_b',
      sprite: 'boy',
      x: 9,
      y: 3,
      dir: 'left',
      trainer: 'gym4_b',
      sight: 4,
      script: [{ t: 'say', lines: ['いわの いちを よく みてから すべるんだ。'] }],
    },
    {
      id: 'fuyuka',
      sprite: 'mom',
      x: 5,
      y: 2,
      dir: 'down',
      trainer: 'fuyuka',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'badge_ice',
          then: [
            {
              t: 'say',
              lines: [
                'フユカ「いそぐ ものほど、やまでは しぬ。」',
                'フユカ「あなたは ちゃんと たちどまれる こだね。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'フユカ「よく すべらずに こられたね。」',
                'フユカ「わたしは フユカ。この さとで りょかんを やっている。」',
                'フユカ「いそぐ ものほど、やまでは しぬ。おぼえておきなさい。」',
              ],
            },
            { t: 'trainerBattle', id: 'fuyuka' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'フユカ「……あなたは あわてなかった。」',
            'フユカ「それが いちばん むずかしいことなのよ。」',
          ],
        },
        { t: 'se', name: 'item' },
        { t: 'giveBadge', id: 'ice' },
        { t: 'setFlag', flag: 'badge_ice' },
        { t: 'say', lines: ['シラユキバッジを てにいれた！'] },
        { t: 'giveItem', item: 'hyper_potion', count: 2 },
        { t: 'say', lines: ['フユカから すごいきずぐすりを 2つ もらった！'] },
        {
          t: 'say',
          lines: [
            'フユカ「つぎは アマツシティだね。」',
            'フユカ「あの まちの したには、ふるい ふるい ものが ねむっている。」',
          ],
        },
      ],
    },
  ],
};
