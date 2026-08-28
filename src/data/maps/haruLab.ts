/**
 * ハルけんきゅうじょ
 *
 * ここで 御三家を えらび、トーカイずかんを もらい、
 * そのまま ライバル レンと さいしょの バトルに なります。
 *
 * 御三家を かえたいときは starterBranch() の ばんごうを かえてください。
 *   1 = モクル (くさ) / 4 = ヒノコ (ほのお) / 7 = ミズチ (みず)
 */

import type { Command, MapData } from '../../types';

/** ほんぺんちゅうの ハルはかせの かいわ */
const STORY_SCRIPT: Command[] = [
        // はじめて あったとき の あいさつ
        {
          t: 'if',
          flag: 'met_professor',
          then: [],
          else: [
            { t: 'se', name: 'confirm' },
            {
              t: 'say',
              lines: [
                'ハルはかせ「おお、きてくれたか。」',
                'ハルはかせ「わしは ハル。この トーカイちほうの モンスターを けんきゅうしている。」',
                'ハルはかせ「この さきの みちには、まだ だれも しらない モンスターが たくさん いる。」',
              ],
            },
            { t: 'setFlag', flag: 'met_professor' },
          ],
        },
        // 御三家を えらぶ / えらんだあとの アドバイス
        {
          t: 'if',
          flag: 'starter_received',
          then: [
            {
              t: 'say',
              lines: [
                'ハルはかせ「くさむらで であった モンスターも、ちゃんと ずかんに きろくされるぞ。」',
                'ハルはかせ「HPを へらして、じょうたいいじょうに すると つかまえやすい。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'ハルはかせ「テーブルの うえに 3つの ボールが ある。」',
                'ハルはかせ「すきなものを 1つ えらびなさい。それが きみの さいしょの あいぼうだ。」',
              ],
            },
            {
              t: 'choice',
              prompt: ['どの モンスターに する？'],
              options: ['モクル', 'ヒノコ', 'ミズチ'],
              branches: [
                starterBranch(1, 'モクル'),
                starterBranch(4, 'ヒノコ'),
                starterBranch(7, 'ミズチ'),
              ],
            },
          ],
        },
];

/** クリアごの ハルはかせの かいわ */
const POSTGAME_SCRIPT: Command[] = [
  {
    t: 'if',
    flag: 'amatsuo_captured',
    then: [
      {
        t: 'ifDexComplete',
        then: [
          {
            t: 'say',
            lines: [
              'ハルはかせは しばらく ずかんを ながめていた。',
              'ハルはかせ「77ひきか。」',
              'ハルはかせ「……でも きっと、せかいには まだ いるんだろうな。」',
            ],
          },
          {
            t: 'say',
            lines: [
              'まどの そとを 1ぴきの ピルルが とんでいった。',
              '',
              'トーカイずかん  77 / 77',
            ],
          },
          { t: 'se', name: 'catch' },
          { t: 'setFlag', flag: 'dex_completed' },
        ],
        else: [
          {
            t: 'say',
            lines: [
              'ハルはかせ「アマツオまで つかまえてきたか。たいしたものだ。」',
              'ハルはかせ「だが ずかんは まだ うまっていない ようだな。」',
              'ハルはかせ「よわいやつも、へんなやつも、ぜんぶ みてきてほしい。」',
            ],
          },
        ],
      },
    ],
    else: [
      {
        t: 'if',
        flag: 'amatsuo_quest_started',
        then: [
          {
            t: 'say',
            lines: [
              'ハルはかせ「てんがいどうの いりぐちは、アマツいせきの おくだ。」',
              'ハルはかせ「わしも いくが、おくまでは いけん。そこからは きみの ばんだ。」',
            ],
          },
        ],
        else: [
          {
            t: 'say',
            lines: [
              'ハルはかせ「きてくれたか。ちょっと みてほしい ものが ある。」',
              'ハルはかせ「アマツいせきから、あたらしい せきばんが みつかった。」',
            ],
          },
          {
            t: 'say',
            lines: [
              'せきばんには ソルガと ルネアが えがかれている。',
              'そして その 2ひきの うえに、ちいさな しろい りゅうが いた。',
              'ハルはかせ「こだいもじの かいどくにも せいこうした。」',
              'ハルはかせ「そこに かかれていた なまえが ── 『アマツオ』だ。」',
            ],
          },
          {
            t: 'say',
            lines: [
              'ハルはかせ「ずかんの さいごの くうらん。」',
              'ハルはかせ「たぶん、こいつだ。」',
              'ハルはかせ「ばしょも みとうが ついた。てんがいどう。」',
              'ハルはかせ「テンロウざんと つきかげこの ちょうど ちゅうかん、ちかふかくに ある。」',
            ],
          },
          { t: 'setFlag', flag: 'amatsuo_quest_started' },
          {
            t: 'say',
            lines: [
              'ハルはかせ「それと、これを わたしておこう。」',
              'ハルはかせ「あのあと、もういちど ツキカゲどうくつを ほってきたんだ。」',
            ],
          },
          { t: 'se', name: 'item' },
          {
            t: 'ifHasItem',
            item: 'fossil_fang',
            then: [
              { t: 'giveItem', item: 'fossil_wing', count: 1 },
              { t: 'say', lines: ['つばさのかせきを てにいれた！'] },
            ],
            else: [
              { t: 'giveItem', item: 'fossil_fang', count: 1 },
              { t: 'say', lines: ['きばのかせきを てにいれた！'] },
            ],
          },
          {
            t: 'say',
            lines: [
              'ハルはかせ「けんきゅうじょの そうちで よみがえらせられる。」',
              'ハルはかせ「では いこう。アマツいせきで まっている。」',
            ],
          },
        ],
      },
    ],
  },
];


/** 御三家を えらんだ あとの ながれ */
function starterBranch(no: number, name: string): Command[] {
  return [
    { t: 'setStarter', no },
    { t: 'se', name: 'item' },
    { t: 'giveMonster', no, level: 5 },
    { t: 'say', lines: [`${name}を てにいれた！`] },
    {
      t: 'say',
      lines: [
        'ハルはかせ「いい えらびかたを した。そいつを たいせつに するんだぞ。」',
        'ハルはかせ「そして これが トーカイずかんだ。」',
      ],
    },
    { t: 'se', name: 'item' },
    { t: 'giveItem', item: 'dex', count: 1 },
    { t: 'setFlag', flag: 'dex_received' },
    {
      t: 'say',
      lines: [
        'トーカイずかんを てにいれた！',
        'ハルはかせ「つよい モンスターを あつめるだけじゃ、ずかんは かんせいしない。」',
        'ハルはかせ「よわいやつも、へんなやつも、しんかしないやつも、ぜんぶ みてきてほしい。」',
      ],
    },
    { t: 'se', name: 'item' },
    { t: 'giveItem', item: 'ball', count: 5 },
    { t: 'say', lines: ['ハルボールを 5こ てにいれた！'] },
    { t: 'setFlag', flag: 'starter_received' },
    {
      t: 'say',
      lines: [
        'レン「おい まてよ。おれも もう えらんだぞ。」',
        'レン「どっちの モンスターが つよいか、ここで きめようぜ！」',
      ],
    },
    { t: 'trainerBattle', id: 'ren_1' },
    { t: 'setFlag', flag: 'first_rival_battle_done' },
    {
      t: 'say',
      lines: [
        'ハルはかせ「よし、これで じゅんびは できたな。」',
        'ハルはかせ「むらの きたから 1ばんどうろへ でられる。いってきなさい。」',
      ],
    },
  ];
}

export const haruLab: MapData = {
  id: 'haru_lab',
  name: 'ハルけんきゅうじょ',
  bgm: 'indoor',
  indoor: true,
  layout: [
    '||||||||||||', // 0
    '|BBBB__BBBB|', // 1
    '|__________|', // 2
    '|____==____|', // 3  ← 御三家の テーブル
    '|__________|', // 4
    '|_MM____MM_|', // 5
    '|_MM____MM_|', // 6
    '|__________|', // 7
    '|____DD____|', // 8
    'WWWWWWWWWWWW', // 9
  ],

  warps: [
    { x: 5, y: 8, toMap: 'hajime_village', toX: 8, toY: 15, toDir: 'down' },
    { x: 6, y: 8, toMap: 'hajime_village', toX: 8, toY: 15, toDir: 'down' },
  ],

  interacts: [
    {
      // かせきふくげん そうち
      x: 2,
      y: 5,
      script: [
        {
          t: 'ifHasItem',
          item: 'fossil_fang',
          then: [
            {
              t: 'say',
              lines: ['そうちに きばのかせきを セットした。', 'ごとごとと おとが して……'],
            },
            { t: 'takeItem', item: 'fossil_fang', count: 1 },
            { t: 'se', name: 'evolve' },
            { t: 'giveMonster', no: 55, level: 30 },
            { t: 'say', lines: ['かせきが よみがえった！ キバラを てにいれた！'] },
          ],
          else: [
            {
              t: 'ifHasItem',
              item: 'fossil_wing',
              then: [
                {
                  t: 'say',
                  lines: ['そうちに つばさのかせきを セットした。', 'ごとごとと おとが して……'],
                },
                { t: 'takeItem', item: 'fossil_wing', count: 1 },
                { t: 'se', name: 'evolve' },
                { t: 'giveMonster', no: 57, level: 30 },
                { t: 'say', lines: ['かせきが よみがえった！ ハネセキを てにいれた！'] },
              ],
              else: [
                {
                  t: 'say',
                  lines: [
                    'こだいの かせきを よみがえらせる そうちだ。',
                    'いまは かせきを もっていない。',
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],

  signs: [
    { x: 5, y: 3, lines: ['テーブルの うえに モンスターボールが ならんでいる。'] },
    { x: 6, y: 3, lines: ['テーブルの うえに モンスターボールが ならんでいる。'] },
    { x: 2, y: 1, lines: ['トーカイずかん No.001 〜 No.076 の しりょうが ならんでいる。'] },
    {
      x: 8,
      y: 1,
      lines: [
        'ファイルの いちばん うしろに、なにも かかれていない ページが ある。',
        'No.077 …… なまえも すがたも くうはくの ままだ。',
      ],
    },
  ],

  npcs: [
    {
      id: 'prof_haru',
      sprite: 'prof_haru',
      x: 5,
      y: 2,
      dir: 'down',
      script: [
        {
          t: 'if',
          flag: 'game_cleared',
          then: POSTGAME_SCRIPT,
          else: STORY_SCRIPT,
        },
      ],
    },
    {
      id: 'rival_ren',
      sprite: 'rival_ren',
      x: 8,
      y: 4,
      dir: 'left',
      script: [
        {
          t: 'if',
          flag: 'first_rival_battle_done',
          then: [
            {
              t: 'say',
              lines: [
                'レン「おれは さきに いくからな。」',
                'レン「ずかんなんて はかせに まかせとけば いい。おれは トーカイで いちばん つよい トレーナーに なる。」',
              ],
            },
          ],
          else: [
            {
              t: 'say',
              lines: [
                'レン「おそいぞ ハル。」',
                'レン「はやく はかせに はなしかけて、モンスターを えらべよ。」',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'lab_assistant',
      sprite: 'villager_a',
      x: 2,
      y: 7,
      dir: 'up',
      script: [
        {
          t: 'say',
          lines: ['はかせは ずっと「モンスターの きょうつうの そせん」を さがしているんだ。'],
        },
      ],
    },
  ],
};
