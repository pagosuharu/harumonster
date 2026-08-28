/**
 * だい7しょう : アストラかいどう と トーカイリーグ
 *
 *   アストラかいどう (まえはん / こうはん)
 *     → リーグゲート (ここで さいごの かいふく)
 *     → してんのう ゴウキ → サジン → ツバキ → リュウゲン
 *     → チャンピオン レン
 *     → でんどういり → エンディング
 *
 * してんのうの へやは 「はいったら もどれない」つくりです。
 * はいってきた ドアの ところは かべ (W) に なっていて、
 * かった ときだけ おくの とびらが ひらきます (variants)。
 */

import type { MapData } from '../../types';

// ================================================ アストラかいどう

export const astraRoad1: MapData = {
  id: 'astra_road1',
  name: 'アストラかいどう',
  bgm: 'cave',
  encounterTable: 'astra_road',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '#........::........#', // 1
    '#..TTTT..::..####..#', // 2
    '#..TTTT..::..####..#', // 3
    '#........::........#', // 4
    '#..##....::....##..#', // 5
    '#..##....::....##..#', // 6
    '#........::........#', // 7
    '#..~~~~..::..nnnn..#', // 8
    '#..~~~~..::..nnnn..#', // 9
    '#........::........#', // 10
    '#..####..::..TTTT..#', // 11
    '#..####..::..TTTT..#', // 12
    '#........::........#', // 13
    '#..##....::....##..#', // 14
    '#........::........#', // 15
    '########::##########', // 16 みなみ = アマツシティ
    '####################', // 17
  ],

  warps: [
    { x: 8, y: 16, toMap: 'amatsu_city', toX: 8, toY: 1, toDir: 'down' },
    { x: 9, y: 16, toMap: 'amatsu_city', toX: 8, toY: 1, toDir: 'down' },
    { x: 8, y: 1, toMap: 'astra_road2', toX: 8, toY: 16, toDir: 'up' },
    { x: 9, y: 1, toMap: 'astra_road2', toX: 9, toY: 16, toDir: 'up' },
  ],

  signs: [
    {
      x: 4,
      y: 2,
      lines: [
        '「アストラかいどう ── バッジ 5この トレーナーのみ つうこうを ゆるす」',
        'もりも、うみも、ゆきも、いわも、ここに ある。',
      ],
    },
  ],

  items: [{ x: 17, y: 15, item: 'full_restore', count: 2, flag: 'item_astra1_restore' }],

  npcs: [
    {
      id: 'astra_ace_1',
      sprite: 'villager_a',
      x: 7,
      y: 7,
      dir: 'right',
      trainer: 'ace_1',
      sight: 4,
      script: [{ t: 'say', lines: ['ここを とおれる トレーナーは、もう ひとにぎりだ。'] }],
    },
    {
      id: 'astra_ace_2',
      sprite: 'girl',
      x: 10,
      y: 13,
      dir: 'left',
      trainer: 'ace_2',
      sight: 4,
      script: [{ t: 'say', lines: ['リーグまでは まだ とおいわよ。'] }],
    },
  ],
};

export const astraRoad2: MapData = {
  id: 'astra_road2',
  name: 'アストラかいどう おく',
  bgm: 'cave',
  encounterTable: 'astra_road',
  encounterEverywhere: true,
  layout: [
    '####################', // 0
    '########::##########', // 1  きた = リーグゲート
    '#........::........#', // 2
    '#..nnnn..::..~~~~..#', // 3
    '#..nnnn..::..~~~~..#', // 4
    '#........::........#', // 5
    '#..####..::..####..#', // 6
    '#..####..::..####..#', // 7
    '#........::........#', // 8
    '#..TTTT..::..OOOO..#', // 9
    '#..TTTT..::..OOOO..#', // 10
    '#........::........#', // 11
    '#..##....::....##..#', // 12
    '#..##....::....##..#', // 13
    '#........::........#', // 14
    '#........::........#', // 15
    '########::##########', // 16 みなみ = アストラかいどう
    '####################', // 17
  ],

  warps: [
    { x: 8, y: 16, toMap: 'astra_road1', toX: 8, toY: 1, toDir: 'down' },
    { x: 9, y: 16, toMap: 'astra_road1', toX: 9, toY: 1, toDir: 'down' },
    { x: 8, y: 1, toMap: 'league_gate', toX: 5, toY: 9, toDir: 'up' },
    { x: 9, y: 1, toMap: 'league_gate', toX: 6, toY: 9, toDir: 'up' },
  ],

  items: [{ x: 2, y: 15, item: 'max_revive', count: 1, flag: 'item_astra2_revive' }],

  npcs: [
    {
      // さいごの でぐちの まえで ハルはかせが まっている
      id: 'prof_before_league',
      sprite: 'prof_haru',
      x: 7,
      y: 3,
      dir: 'right',
      script: [
        {
          t: 'if',
          flag: 'prof_league_talk',
          then: [
            {
              t: 'say',
              lines: ['ハルはかせ「いってきなさい。ここまで きたなら、あとは きみの ばんだ。」'],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ハルはかせ「やっと おいついた。」',
                'ハルはかせ「きみの ずかんを みせてくれ。」',
              ],
            },
            { t: 'se', name: 'item' },
            {
              t: 'say',
              lines: [
                'ハルはかせは しばらく ずかんを ながめていた。',
                'ハルはかせ「はじめて あったときより、ずいぶん ふえたな。」',
                'ハルはかせ「……でも ずかんを かんせいさせるのは あとで いい。」',
                'ハルはかせ「いまは きみじしんの たびを かんせいさせてこい。」',
              ],
            },
            { t: 'setFlag', flag: 'prof_league_talk' },
            { t: 'healParty' },
            { t: 'se', name: 'heal' },
            { t: 'say', lines: ['ハルはかせが てもちを かいふくしてくれた！'] },
          ],
        },
      ],
    },
    {
      id: 'astra_ace_3',
      sprite: 'boy',
      x: 10,
      y: 8,
      dir: 'left',
      trainer: 'ace_3',
      sight: 4,
      script: [{ t: 'say', lines: ['この さきは トーカイリーグだ。かくごは いいか？'] }],
    },
  ],
};

// ================================================== リーグゲート

export const leagueGate: MapData = {
  id: 'league_gate',
  name: 'トーカイリーグ',
  bgm: 'league',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|____WW____|', // 1  ← してんのう ①へ
    '|__________|', // 2
    '|___MMMM___|', // 3
    '|__________|', // 4
    '|__________|', // 5
    '|B__=__=__B|', // 6
    '|__________|', // 7
    '|__________|', // 8
    '|____DD____|', // 9  ← アストラかいどうへ
    'WWWWWWWWWWWW', // 10
  ],

  // バッジ 5こで してんのうへの とびらが ひらく
  variants: [
    {
      flag: 'league_unlocked',
      tiles: [
        { x: 5, y: 1, ch: 'D' },
        { x: 6, y: 1, ch: 'D' },
      ],
    },
  ],

  // リーグゲートに もどってくると、してんのうは さいしょから やりなおし
  onEnter: [
    { t: 'setFlag', flag: 'e4_gouki_cleared', value: false },
    { t: 'setFlag', flag: 'e4_sajin_cleared', value: false },
    { t: 'setFlag', flag: 'e4_tsubaki_cleared', value: false },
    { t: 'setFlag', flag: 'e4_ryugen_cleared', value: false },
  ],

  warps: [
    { x: 5, y: 9, toMap: 'astra_road2', toX: 8, toY: 2, toDir: 'down' },
    { x: 6, y: 9, toMap: 'astra_road2', toX: 9, toY: 2, toDir: 'down' },
    { x: 5, y: 1, toMap: 'e4_gouki', toX: 5, toY: 11, toDir: 'up', oneWay: true },
    { x: 6, y: 1, toMap: 'e4_gouki', toX: 6, toY: 11, toDir: 'up', oneWay: true },
  ],

  npcs: [
    {
      id: 'league_nurse',
      sprite: 'girl',
      x: 4,
      y: 4,
      dir: 'down',
      script: [
        {
          t: 'say',
          lines: ['ようこそ トーカイリーグへ。', 'モンスターを げんきに しますか？'],
        },
        { t: 'se', name: 'heal' },
        { t: 'healParty' },
        { t: 'setHealPoint', map: 'league_gate', x: 5, y: 5 },
        {
          t: 'say',
          lines: [
            'モンスターは すっかり げんきに なりました！',
            'このさきは、してんのう 4にんと れんぞくで たたかいます。',
            'とちゅうで ここへ もどることは できません。',
          ],
        },
      ],
    },
    {
      id: 'league_guide',
      sprite: 'villager_a',
      x: 8,
      y: 5,
      dir: 'left',
      script: [
        {
          t: 'say',
          lines: [
            'してんのうは ゴウキ、サジン、ツバキ、リュウゲンの じゅん。',
            'かいふくの どうぐは じゅうぶんに もっていったほうが いい。',
          ],
        },
      ],
    },
  ],
};

// =================================================== してんのう

/** してんのうの へやは かたちが おなじなので ひながたで つくります */
function makeEliteRoom(
  id: string,
  name: string,
  leaderId: string,
  leaderSprite: string,
  nextMap: string,
  clearedFlag: string,
  intro: string[],
  after: string[],
): MapData {
  return {
    id,
    name,
    bgm: 'league',
    indoor: true,
    layout: [
      '||||||||||||', // 0
      '|____WW____|', // 1  ← つぎの へやへ (かつと ひらく)
      '|__________|', // 2
      '|__________|', // 3
      '|____==____|', // 4
      '|__________|', // 5  ← してんのう (5,5)
      '|__________|', // 6
      '|_MM____MM_|', // 7
      '|_MM____MM_|', // 8
      '|__________|', // 9
      '|__________|', // 10
      '|__________|', // 11
      '|WWWWWWWWWW|', // 12 ← もどれない
      'WWWWWWWWWWWW', // 13
    ],
    variants: [
      {
        flag: clearedFlag,
        tiles: [
          { x: 5, y: 1, ch: 'D' },
          { x: 6, y: 1, ch: 'D' },
        ],
      },
    ],
    warps: [
      { x: 5, y: 1, toMap: nextMap, toX: 5, toY: 11, toDir: 'up', oneWay: true },
      { x: 6, y: 1, toMap: nextMap, toX: 6, toY: 11, toDir: 'up', oneWay: true },
    ],
    npcs: [
      {
        id: leaderId,
        sprite: leaderSprite,
        x: 5,
        y: 5,
        dir: 'down',
        trainer: leaderId,
        sight: 0,
        script: [
          {
            t: 'if',
            flag: clearedFlag,
            then: [{ t: 'say', lines: [after[after.length - 1]] }],
            else: [{ t: 'say', lines: intro }, { t: 'trainerBattle', id: leaderId }],
          },
        ],
        afterWin: [
          { t: 'say', lines: after },
          { t: 'setFlag', flag: clearedFlag },
          { t: 'se', name: 'evolve' },
          { t: 'say', lines: ['おくの とびらが ひらいた！'] },
        ],
      },
    ],
  };
}

export const e4Gouki = makeEliteRoom(
  'e4_gouki',
  'してんのう ゴウキ',
  'gouki',
  'villager_a',
  'e4_sajin',
  'e4_gouki_cleared',
  [
    'ゴウキ「はっはっは！ よく きた！」',
    'ゴウキ「してんのうの いちばんて、ゴウキだ。」',
    'ゴウキ「かんがえるのも いい！ だが さいごは、じぶんの モンスターを しんじて なぐりあえ！」',
  ],
  [
    'ゴウキ「がっはっは！ すがすがしい まけっぷりだ！」',
    'ゴウキ「いけ！ つぎは サジンだ。あいつは おれとは まるで ちがうぞ。」',
  ],
);

export const e4Sajin = makeEliteRoom(
  'e4_sajin',
  'してんのう サジン',
  'sajin',
  'girl',
  'e4_tsubaki',
  'e4_sajin_cleared',
  [
    'サジン「ゴウキを たおしましたか。」',
    'サジン「わたしは サジン。ちしつを けんきゅうしています。」',
    'サジン「ちけいは うそを つきません。あなたの さくせんは どうでしょう。」',
  ],
  [
    'サジン「……データが たりませんでした。」',
    'サジン「つぎは ツバキ。そらの ひとです。じめんの じょうしきは つうじません。」',
  ],
);

export const e4Tsubaki = makeEliteRoom(
  'e4_tsubaki',
  'してんのう ツバキ',
  'tsubaki',
  'girl',
  'e4_ryugen',
  'e4_tsubaki_cleared',
  [
    'ツバキ「へえ、ここまで きたんだ。」',
    'ツバキ「あたしは ツバキ。むかしは ひこうていに のってた。」',
    'ツバキ「つよいやつほど じめんに しばられてる。あんたは どう？」',
  ],
  [
    'ツバキ「あはは！ あんた、ちゃんと とんでたよ。」',
    'ツバキ「つぎは リュウゲン。してんのう さいきょうだ。」',
  ],
);

export const e4Ryugen = makeEliteRoom(
  'e4_ryugen',
  'してんのう リュウゲン',
  'ryugen',
  'villager_b',
  'champion_room',
  'e4_ryugen_cleared',
  [
    'リュウゲン「ここまで きたか。」',
    'リュウゲン「わたしは リュウゲン。せかいじゅうの ドラゴンを おってきた。」',
    'リュウゲン「ドラゴンは めったに いない。だからこそ、そだてる いみが ある。」',
  ],
  [
    'リュウゲン「わたしを たおした ものは ひさしぶりだ。」',
    'リュウゲン「……だが ざんねんだが、まだ おわりではない。」',
    'リュウゲン「いけ。さいごの へやが まっている。」',
  ],
);

// ================================================== チャンピオン

export const championRoom: MapData = {
  id: 'champion_room',
  name: 'チャンピオンのま',
  bgm: 'league',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|__________|', // 1
    '|___cccc___|', // 2
    '|___cccc___|', // 3
    '|____==____|', // 4
    '|__________|', // 5  ← レン (5,5)
    '|__________|', // 6
    '|_MM____MM_|', // 7
    '|_MM____MM_|', // 8
    '|__________|', // 9
    '|__________|', // 10
    '|__________|', // 11
    '|WWWWWWWWWW|', // 12
    'WWWWWWWWWWWW', // 13
  ],

  npcs: [
    {
      id: 'ren_champion',
      sprite: 'rival_ren',
      x: 5,
      y: 5,
      dir: 'down',
      trainer: 'ren_champion',
      sight: 0,
      script: [
        {
          t: 'if',
          flag: 'champion_defeated',
          then: [
            {
              t: 'say',
              lines: [
                'レン「よう。」',
                'レン「おまえが チャンピオンだ。おれは その つぎで いい。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'レン「おそかったな。」',
                'レン「おれ、かったぞ。してんのう、ぜんぶ たおした。」',
              ],
            },
            {
              t: 'say',
              lines: [
                'レン「……だから こんどこそ きめようぜ。」',
                'レン「どっちが トーカイで いちばん つよいか。」',
              ],
            },
            { t: 'trainerBattle', id: 'ren_champion' },
          ],
        },
      ],
      afterWin: [
        {
          t: 'say',
          lines: [
            'レンは しばらく だまっていた。',
            'レン「……また まけた。」',
            'レン「……ふっ。つよいな、おまえ。」',
          ],
        },
        {
          t: 'say',
          lines: [
            'そこへ ハルはかせが はいってきた。',
            'ハルはかせ「レン。」',
            'レン「わかってるよ。おれの まけだ。」',
            'ハルはかせ「いや、それじゃない。」',
          ],
        },
        {
          t: 'say',
          lines: [
            'ハルはかせ「チャンピオンに なったこと、おめでとう。」',
            'レンは おどろいた かおを した。',
            'ほんの すうふんとはいえ、レンも まちがいなく トーカイちほうの チャンピオンだった。',
          ],
        },
        {
          t: 'say',
          lines: [
            'ハルはかせは しゅじんこうの ほうを むいた。',
            'ハルはかせ「そして きみが、あたらしい チャンピオンだ。」',
          ],
        },
        { t: 'setFlag', flag: 'elite_four_cleared' },
        { t: 'setFlag', flag: 'champion_defeated' },
        { t: 'setFlag', flag: 'game_cleared' },
        { t: 'ending' },
        { t: 'warp', map: 'player_house', x: 4, y: 4, dir: 'down' },
      ],
    },
  ],
};
