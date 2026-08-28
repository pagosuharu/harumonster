/**
 * だい5しょう : ユキシロむら → アマツシティ
 * だい6しょう : ネオ社じけん と でんせつの モンスター
 *
 *   7ばんどうろ → アマツいせき → アマツシティ
 *   → (5つめの バッジご) ネオ社じけん → テンロウざん / つきかげこ
 *
 * アマツジムは ワープゆかの めいろです。
 */

import { makeCenter, makeShop } from './templates';
import type { MapData } from '../../types';

// ===================================================== 7ばんどうろ

export const route7: MapData = {
  id: 'route7',
  name: '7ばんどうろ',
  bgm: 'field',
  encounterTable: 'route7',
  layout: [
    'TTTTTTTTTTTTTTTTTTTT', // 0
    'n..................T', // 1
    'n.NNNN......""""...T', // 2
    'n.NNNN......""""...T', // 3
    'n..................T', // 4
    ':....####...####...T', // 5  にし = ユキシロむら
    'n....####...####...T', // 6
    'n..................T', // 7
    'T.""""......""""...T', // 8
    'T.""""......""""...T', // 9
    'T..................T', // 10
    'T....####...####...T', // 11
    'T....####...####...T', // 12
    'T..................T', // 13
    'T..................:', // 14 ひがし = アマツいせき
    'TTTTTTTTTTTTTTTTTTTT', // 15
  ],

  warps: [
    { x: 0, y: 5, toMap: 'yukishiro_village', toX: 18, toY: 7, toDir: 'left' },
    { x: 19, y: 14, toMap: 'amatsu_ruins', toX: 1, toY: 8, toDir: 'right' },
  ],

  signs: [
    { x: 3, y: 13, lines: ['「7ばんどうろ ── ひがしへ すすむと アマツいせき」'] },
  ],

  items: [{ x: 17, y: 2, item: 'full_restore', count: 1, flag: 'item_route7_restore' }],

  npcs: [
    {
      id: 'route7_psychic',
      sprite: 'girl',
      x: 8,
      y: 10,
      dir: 'down',
      trainer: 'psychic_1',
      sight: 4,
      script: [{ t: 'say', lines: ['あなたの かんがえ、すこしだけ よめるわ。'] }],
    },
    {
      id: 'route7_boy',
      sprite: 'boy',
      x: 14,
      y: 7,
      dir: 'left',
      trainer: 'youngster_3',
      sight: 4,
      script: [{ t: 'say', lines: ['この あたりの モンスターは もう つよいぞ！'] }],
    },
  ],
};

// ==================================================== アマツいせき

export const amatsuRuins: MapData = {
  id: 'amatsu_ruins',
  name: 'アマツいせき',
  bgm: 'cave',
  encounterTable: 'amatsu_ruins',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '#....#...OO...#....#', // 1  ← まんなかは クリアごに ひらく
    '#.OO.#........#.OO.#', // 2  ← イベントで ひらく (ひだり=テンロウざん みぎ=つきかげこ)
    '#....#........#....#', // 3
    '#..................#', // 4
    '#.####........####.#', // 5
    '#.####........####.#', // 6
    '#..................#', // 7
    ':..................#', // 8  にし = 7ばんどうろ
    '#....########......#', // 9
    '#....########......#', // 10
    '#..................#', // 11
    '#.####........####.#', // 12
    '#.####........####.#', // 13
    '#..................#', // 14
    '#..................:', // 15 ひがし = アマツシティ
    '####################', // 16
  ],

  // ネオ社じけんの あと、いせきの おくの みちが ひらく
  variants: [
    {
      flag: 'legend_event_done',
      tiles: [
        { x: 2, y: 2, ch: '.' },
        { x: 3, y: 2, ch: '.' },
        { x: 16, y: 2, ch: '.' },
        { x: 17, y: 2, ch: '.' },
      ],
    },
    {
      // クリアご、ハルはかせと てんがいどうへ むかう みちが ひらく
      flag: 'amatsuo_quest_started',
      tiles: [
        { x: 9, y: 1, ch: '.' },
        { x: 10, y: 1, ch: '.' },
      ],
    },
  ],

  warps: [
    { x: 0, y: 8, toMap: 'route7', toX: 18, toY: 14, toDir: 'left' },
    { x: 19, y: 15, toMap: 'amatsu_city', toX: 1, toY: 7, toDir: 'right' },
    { x: 2, y: 1, toMap: 'tenrou_mountain', toX: 8, toY: 14, toDir: 'up' },
    { x: 17, y: 1, toMap: 'tsukikage_lake', toX: 8, toY: 14, toDir: 'up' },
    { x: 9, y: 1, toMap: 'tengai_dou', toX: 8, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 5,
      y: 5,
      lines: [
        'かべに 2ひきの きょだいな モンスターが えがかれている。',
        'ひとつは ひの とり。ひとつは つきの けもの。',
      ],
    },
    {
      x: 14,
      y: 12,
      lines: [
        'えの いちばん うえに、なまえの ない しろい いきものが えがかれている。',
        'もじは けずられていて よめない。',
      ],
    },
  ],

  items: [{ x: 18, y: 4, item: 'max_revive', count: 1, flag: 'item_ruins_revive' }],

  npcs: [
    {
      // ネオ社じけんの クライマックス
      id: 'shidou',
      sprite: 'villager_b',
      x: 9,
      y: 4,
      dir: 'down',
      showIfFlag: 'badge_psychic',
      hideIfFlag: 'legend_event_done',
      trainer: 'shidou',
      sight: 4,
      script: [
        {
          t: 'say',
          lines: [
            'シドウ「きみか。ミコトから きいているよ。」',
            'シドウ「わたしは ネオ社の しゃちょう、シドウだ。」',
            'シドウ「にんげんが モンスターに たよる じだいを、わたしは おわらせたい。」',
            'シドウ「ソルガと ルネアの エネルギーを きょうめいさせれば、えいきゅうろが かんせいする。」',
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'シドウ「……そんな。そうちが。」',
            'シドウ「まて、とめろ！ きょうめいが ぼうそうして……！」',
          ],
        },
        { t: 'se', name: 'encounter' },
        {
          t: 'say',
          lines: [
            'いせきの ゆかが はげしく ゆれた。',
            'てんじょうを つきやぶり、あかがねいろの とりと ぎんいろの けものが とびだしていった！',
            'ソルガは テンロウざんへ。ルネアは つきかげこへ。',
          ],
        },
        {
          t: 'say',
          lines: [
            'そこへ レンが かけこんできた。',
            'レン「なんだ いまの……！」',
            'レン「どっちが つよいとか、いまは どうでもいい。あれを とめるぞ。」',
            'レン「おれが つきかげこへ いく。おまえは テンロウざんだ。」',
          ],
        },
        { t: 'setFlag', flag: 'legend_event_done' },
        { t: 'setFlag', flag: 'neo_company_defeated' },
        {
          t: 'say',
          lines: [
            'シドウは かけつけた けいさつに つれていかれた。',
            'いせきの おくへ つづく みちが 2つ ひらいている。',
          ],
        },
      ],
    },
    {
      id: 'ruins_researcher',
      sprite: 'prof_haru',
      x: 15,
      y: 8,
      dir: 'left',
      script: [
        {
          t: 'if',
          flag: 'legend_event_done',
          then: [
            {
              t: 'say',
              lines: [
                'あの 2ひきは それぞれの ばしょへ かえっていった。',
                'いせきの おくの みちが ひらいたままだ。いってみるかね？',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'こだいの トーカイでは、ソルガが ひるを はこび、ルネアが よるを はこぶと しんじられていた。',
                'だが、その 2ひきの うえに もう 1つ なにかが えがかれておる。',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ruins_trainer',
      sprite: 'girl',
      x: 6,
      y: 11,
      dir: 'right',
      trainer: 'psychic_2',
      sight: 4,
      script: [{ t: 'say', lines: ['この いせきは、まちより ずっと ふるいの。'] }],
    },
  ],
};

// ==================================================== アマツシティ

export const amatsuCity: MapData = {
  id: 'amatsu_city',
  name: 'アマツシティ',
  bgm: 'village',
  layout: [
    'TTTTTTTT:TTTTTTTTTTT', // 0  きた = アストラかいどう (バッジ5こ ひつよう)
    'T..................T', // 1
    'T.YYYY....YYYY.....T', // 2
    'T.YYYY....YYYY.....T', // 3
    'T.WWDW....WWDW.....T', // 4
    'T...:.......:......T', // 5
    'T...:.......:......T', // 6
    '::::::::::::::::::.T', // 7  にし = アマツいせき
    'T...:.......:......T', // 8
    'T.S.:.......:..S...T', // 9
    'T...:.......:......T', // 10
    'T...:YYYYYY........T', // 11
    'T...:YYYYYY........T', // 12
    'T...:WWWDWW........T', // 13
    'T...::::::.........T', // 14
    'T..MMMM....MMMM....T', // 15 こうそうビル
    'T..MMMM....MMMM....T', // 16
    'TTTTTTTTTTTTTTTTTTTT', // 17
  ],

  warps: [
    { x: 0, y: 7, toMap: 'amatsu_ruins', toX: 18, toY: 15, toDir: 'left' },
    { x: 4, y: 4, toMap: 'amatsu_center', toX: 5, toY: 8, toDir: 'up' },
    { x: 12, y: 4, toMap: 'amatsu_shop', toX: 4, toY: 7, toDir: 'up' },
    { x: 8, y: 13, toMap: 'amatsu_gym', toX: 5, toY: 11, toDir: 'up' },
    { x: 8, y: 0, toMap: 'astra_road1', toX: 8, toY: 15, toDir: 'up' },
  ],

  signs: [
    {
      x: 2,
      y: 9,
      lines: ['「アマツシティ ── こだいの うえに たつ しゅと」'],
    },
    {
      x: 15,
      y: 9,
      lines: ['「アマツジム  ジムリーダー ミコト」', '「しんがん ── しんじつを みる め」'],
    },
  ],

  npcs: [
    {
      // ライバルせん (5) : じけんの あと
      id: 'rival_amatsu',
      sprite: 'rival_ren',
      x: 14,
      y: 8,
      dir: 'down',
      showIfFlag: 'legend_event_done',
      trainer: 'ren_5',
      sight: 3,
      script: [
        {
          t: 'if',
          flag: 'rival5_done',
          then: [
            {
              t: 'say',
              lines: [
                'レン「おれ、リーグに いくわ。」',
                'レン「けっきょくさ。おまえに かてないまま おわるの、やっぱ いやなんだよ。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'レン「ルネアは なんとか しずめた。おまえも やったんだな。」',
                'レン「……なあ。さいごに 1かい だけ やろうぜ。」',
              ],
            },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'レン「……やっぱり かてないか。」',
            'レン「おれ、リーグに いくわ。」',
            'レン「けっきょくさ。おまえに かてないまま おわるの、やっぱ いやなんだよ。」',
            'レン「さきに いってるからな。」',
          ],
        },
        { t: 'setFlag', flag: 'rival5_done' },
      ],
    },
    {
      // バッジが 5こ そろうまで アストラかいどうへ いけない
      id: 'league_guard',
      sprite: 'villager_a',
      x: 8,
      y: 1,
      dir: 'down',
      hideIfFlag: 'league_unlocked',
      script: [
        {
          t: 'say',
          lines: [
            'この さきは アストラかいどう。トーカイリーグへ つづく みちだ。',
            'バッジを 5こ あつめた トレーナーしか とおせない。',
          ],
        },
      ],
    },
    {
      id: 'amatsu_citizen',
      sprite: 'villager_a',
      x: 6,
      y: 10,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: [
            'この まちの したには、すうせんねんまえの いしづくりの たてものが そのまま のこってるんだ。',
            'ミコトさんは それを けんきゅうしてる。',
          ],
        },
      ],
    },
    {
      id: 'amatsu_girl',
      sprite: 'girl',
      x: 10,
      y: 6,
      dir: 'down',
      move: 'random',
      script: [{ t: 'say', lines: ['ジムの ゆかは ワープするの。じゅんばんを まちがえると もどされるわ。'] }],
    },
  ],
};

export const amatsuCenter = makeCenter('amatsu', 'アマツシティ', 'amatsu_city', 4, 5);
export const amatsuShop = makeShop(
  'amatsu',
  'amatsu',
  'amatsu_city',
  12,
  5,
  'しゅとの ショップは しなぞろえが いちばん いいよ。',
);

// ===================================================== アマツジム

export const amatsuGym: MapData = {
  id: 'amatsu_gym',
  name: 'アマツジム',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____==____|', // 1
    '|__________|', // 2  ジムリーダー ミコト
    '|OOOOOOOOOO|', // 3
    '|__p____p__|', // 4  ワープゆか
    '|__________|', // 5
    '|OOOOOOOOOO|', // 6
    '|__________|', // 7
    '|__p____p__|', // 8  ワープゆか
    '|__________|', // 9
    '|__________|', // 10
    '|____DD____|', // 11
    'WWWWWWWWWWWW', // 12
    'WWWWWWWWWWWW', // 13
  ],

  warps: [
    { x: 5, y: 11, toMap: 'amatsu_city', toX: 8, toY: 14, toDir: 'down' },
    { x: 6, y: 11, toMap: 'amatsu_city', toX: 8, toY: 14, toDir: 'down' },
    // ワープゆか (おなじ マップの なかを とぶ)
    { x: 8, y: 8, toMap: 'amatsu_gym', toX: 3, toY: 4, toDir: 'down' },
    { x: 3, y: 8, toMap: 'amatsu_gym', toX: 8, toY: 4, toDir: 'down' },
    { x: 8, y: 4, toMap: 'amatsu_gym', toX: 3, toY: 8, toDir: 'down' },
    { x: 3, y: 4, toMap: 'amatsu_gym', toX: 5, toY: 2, toDir: 'down' },
  ],

  signs: [
    {
      x: 1,
      y: 6,
      lines: ['かべの こだいもじ: 「みぎの ゆかは、ひだりへ みちびく」'],
    },
    {
      x: 10,
      y: 6,
      lines: ['かべの こだいもじ: 「ひだりの ゆかは、みぎへ もどす」'],
    },
  ],

  npcs: [
    {
      id: 'gym5_trainer_a',
      sprite: 'girl',
      x: 2,
      y: 10,
      dir: 'right',
      trainer: 'gym5_a',
      sight: 4,
      script: [{ t: 'say', lines: ['ゆかの じゅんばんを まちがえると、ここへ もどされるわ。'] }],
    },
    {
      id: 'gym5_trainer_b',
      sprite: 'boy',
      x: 9,
      y: 9,
      dir: 'left',
      trainer: 'gym5_b',
      sight: 4,
      script: [{ t: 'say', lines: ['かべの こだいもじを よめば、じゅんばんが わかるぞ。'] }],
    },
    {
      id: 'mikoto',
      sprite: 'girl',
      x: 5,
      y: 2,
      dir: 'down',
      trainer: 'mikoto',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'badge_psychic',
          then: [
            {
              t: 'say',
              lines: [
                'ミコト「……いせきの ことが きになるなら、にしへ いくといい。」',
                'ミコト「あなたなら、あそこで なにかを みるでしょう。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ミコト「よく ここまで きましたね。」',
                'ミコト「わたしは ミコト。こだいもじを けんきゅうしています。」',
                'ミコト「ハルはかせとは しりあいです。あなたの ことも きいています。」',
                'ミコト「……あなたの モンスターは、あなたを しんじている。いい かんけいですね。」',
              ],
            },
            { t: 'trainerBattle', id: 'mikoto' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'ミコト「……みえました。あなたの つよさの りゆうが。」',
            'ミコト「これを どうぞ。」',
          ],
        },
        { t: 'se', name: 'item' },
        { t: 'giveBadge', id: 'psychic' },
        { t: 'setFlag', flag: 'badge_psychic' },
        { t: 'say', lines: ['シンガンバッジを てにいれた！'] },
        { t: 'giveItem', item: 'full_restore', count: 2 },
        { t: 'say', lines: ['ミコトから かいふくのくすりを 2つ もらった！'] },
        {
          t: 'say',
          lines: [
            'ミコト「これで バッジは 5つ。リーグへ いく しかくが あります。」',
            'ミコト「……ですが、その まえに。」',
            'ミコト「にしの アマツいせきで、ネオ社が なにかを はじめています。」',
            'ミコト「いって、たしかめてきてください。」',
          ],
        },
        { t: 'setFlag', flag: 'league_unlocked' },
      ],
    },
  ],
};

// ================================================ でんせつの ばしょ

export const tenrouMountain: MapData = {
  id: 'tenrou_mountain',
  name: 'テンロウざん',
  bgm: 'cave',
  encounterTable: 'tenrou_mountain',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '#........##........#', // 1
    '#..####..##..####..#', // 2
    '#..####..##..####..#', // 3
    '#........##........#', // 4
    '#..##..........##..#', // 5
    '#..##..........##..#', // 6
    '#..................#', // 7
    '#....##########....#', // 8
    '#....##########....#', // 9
    '#..................#', // 10
    '#..####......####..#', // 11
    '#..####......####..#', // 12
    '#..................#', // 13
    '########:###########', // 14 みなみ = アマツいせき
    '####################', // 15
  ],

  warps: [{ x: 8, y: 14, toMap: 'amatsu_ruins', toX: 2, toY: 3, toDir: 'down' }],

  signs: [
    { x: 9, y: 5, lines: ['かこうから ねっぷうが ふきあげてくる。'] },
  ],

  items: [{ x: 17, y: 1, item: 'ball_hyper', count: 3, flag: 'item_tenrou_balls' }],

  interacts: [
    {
      x: 9,
      y: 1,
      script: [
        {
          t: 'ifCaught',
          no: 75,
          then: [
            { t: 'say', lines: ['かこうは しずかに なっている。ソルガは もう ここには いない。'] },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'かこうの うえに、あかがねいろの おおきな とりが うかんでいる。',
                'ソルガだ。こちらを じっと みている。',
              ],
            },
            { t: 'se', name: 'encounter' },
            { t: 'wildBattle', no: 75, level: 50 },
            {
              t: 'say',
              lines: ['やまの ゆれが おさまった。ソルガは しずかに なった。'],
            },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'tenrou_hiker',
      sprite: 'villager_a',
      x: 6,
      y: 10,
      dir: 'right',
      trainer: 'hiker_6',
      sight: 4,
      script: [{ t: 'say', lines: ['あんな とり、みたことが ない……。'] }],
    },
  ],
};

export const tsukikageLake: MapData = {
  id: 'tsukikage_lake',
  name: 'つきかげこ',
  bgm: 'cave',
  encounterTable: 'tsukikage_lake',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '#........#n........#', // 1
    '#..~~~~..nn..~~~~..#', // 2
    '#..~~~~..nn..~~~~..#', // 3
    '#........nn........#', // 4
    '#..nn..........nn..#', // 5
    '#..nn..........nn..#', // 6
    '#..................#', // 7
    '#....~~~~~~~~~~....#', // 8
    '#....~~~~~~~~~~....#', // 9
    '#..................#', // 10
    '#..NNNN......NNNN..#', // 11
    '#..NNNN......NNNN..#', // 12
    '#..................#', // 13
    '########:###########', // 14 みなみ = アマツいせき
    '####################', // 15
  ],

  warps: [{ x: 8, y: 14, toMap: 'amatsu_ruins', toX: 17, toY: 3, toDir: 'down' }],

  signs: [{ x: 9, y: 5, lines: ['こおりついた みずうみが、つきの ひかりを かえしている。'] }],

  items: [{ x: 17, y: 1, item: 'ball_hyper', count: 3, flag: 'item_lake_balls' }],

  interacts: [
    {
      x: 9,
      y: 1,
      script: [
        {
          t: 'ifCaught',
          no: 76,
          then: [
            { t: 'say', lines: ['みずうみは しずかだ。ルネアは もう ここには いない。'] },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'こおりの うえに、ぎんいろの つのを もつ しろい けものが たっている。',
                'ルネアだ。あたりの くうきが きんと つめたい。',
              ],
            },
            { t: 'se', name: 'encounter' },
            { t: 'wildBattle', no: 76, level: 50 },
            { t: 'say', lines: ['こおりの きしみが おさまった。ルネアは しずかに なった。'] },
          ],
        },
      ],
    },
  ],

  npcs: [
    {
      id: 'lake_trainer',
      sprite: 'girl',
      x: 6,
      y: 10,
      dir: 'right',
      trainer: 'skier_2',
      sight: 4,
      script: [{ t: 'say', lines: ['みずうみが ひとばんで こおってしまったの……。'] }],
    },
  ],
};
