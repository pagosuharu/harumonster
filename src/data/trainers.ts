/**
 * トレーナーの データ。
 * ジムリーダーや 四天王も ここに ふやしていきます。
 */

export interface TrainerMon {
  no: number;
  level: number;
}

export interface TrainerData {
  id: string;
  name: string;
  sprite: string;
  /** かったときの しょうきん */
  money: number;
  intro: string[];
  defeat: string[];
  party: TrainerMon[];
  /**
   * true なら パーティーの さいごに
   * 「しゅじんこうの 御三家に つよい 御三家」が くわわります (ライバルせん)
   */
  useRivalStarter?: boolean;
  rivalStarterLevel?: number;
  /** ながれる BGM */
  bgm?: string;
  /** さいごの 1ぴきに なったとき に かわる BGM */
  finalBgm?: string;
  /** さいごの 1ぴきを だすときの セリフ */
  finalLine?: string[];
}

export const TRAINERS: Record<string, TrainerData> = {
  ren_1: {
    id: 'ren_1',
    name: 'ライバル レン',
    sprite: 'rival_ren',
    money: 300,
    bgm: 'battle_rival',
    intro: ['レン「よし、さっそく しょうぶだ！」', 'レン「どっちの えらんだ モンスターが つよいか、いま きめようぜ！」'],
    defeat: [
      'レン「うそだろ……」',
      'レン「まあ いい。つぎは まけないからな！」',
      'レン「おれは トーカイで いちばん つよい トレーナーに なるんだ。じゃあな！」',
    ],
    party: [],
    useRivalStarter: true,
    rivalStarterLevel: 5,
  },
};

// ------------------------------------------------------------ Phase 4

TRAINERS.bugcatcher_1 = {
  id: 'bugcatcher_1',
  name: 'むしとり ショウタ',
  sprite: 'boy',
  money: 200,
  bgm: 'battle_trainer',
  intro: ['ショウタ「あ！ その ボール、トレーナーだな！」', 'ショウタ「ぼくの むしたちと しょうぶだ！」'],
  defeat: ['ショウタ「うわあ、まけちゃった……」', 'ショウタ「もっと そだててから でなおすよ。」'],
  party: [
    { no: 15, level: 7 }, // ムシコ
    { no: 18, level: 8 }, // ツノム
  ],
};

TRAINERS.hiker_1 = {
  id: 'hiker_1',
  name: 'やまおとこ ゴロウ',
  sprite: 'villager_a',
  money: 500,
  bgm: 'battle_trainer',
  intro: ['ゴロウ「おっ、いい かおの トレーナーだな。」', 'ゴロウ「やまの きびしさを おしえてやる！」'],
  defeat: ['ゴロウ「がっはっは！ つよいな きみ。」', 'ゴロウ「ガンザンの ジムも いけるかもな。」'],
  party: [
    { no: 28, level: 10 }, // コイワ
    { no: 45, level: 11 }, // モグチ
  ],
};

TRAINERS.youngster_1 = {
  id: 'youngster_1',
  name: 'たんぱんこぞう ケン',
  sprite: 'boy',
  money: 300,
  bgm: 'battle_trainer',
  intro: ['ケン「ぼく、たんぱんが すきなんだ！」', 'ケン「しょうぶ しようよ！」'],
  defeat: ['ケン「ぼくの まけだ！」'],
  party: [
    { no: 13, level: 9 }, // コロチ
    { no: 10, level: 10 }, // ピルル
  ],
};

TRAINERS.gym1_a = {
  id: 'gym1_a',
  name: 'ジムトレーナー イサム',
  sprite: 'villager_a',
  money: 600,
  bgm: 'battle_trainer',
  intro: ['イサム「ゲンジさんに あいたければ、まず おれを たおしてみろ！」'],
  defeat: ['イサム「……いい こうげきだ。」'],
  party: [
    { no: 28, level: 11 }, // コイワ
    { no: 28, level: 11 },
  ],
};

TRAINERS.gym1_b = {
  id: 'gym1_b',
  name: 'ジムトレーナー タケ',
  sprite: 'boy',
  money: 700,
  bgm: 'battle_trainer',
  intro: ['タケ「いわは かたい。きみの モンスターは どうかな？」'],
  defeat: ['タケ「くだかれたか。」'],
  party: [
    { no: 31, level: 12 }, // コブシ
    { no: 29, level: 12 }, // ガンコ
  ],
};

TRAINERS.genji = {
  id: 'genji',
  name: 'ジムリーダー ゲンジ',
  sprite: 'villager_b',
  money: 1500,
  bgm: 'battle_rival',
  intro: ['ゲンジ「いくぞ。」'],
  defeat: ['ゲンジ「……たおれなかったのは、きみの ほうか。」'],
  party: [
    { no: 28, level: 11 }, // コイワ
    { no: 29, level: 13 }, // ガンコ
  ],
};

export function getTrainer(id: string): TrainerData {
  const t = TRAINERS[id];
  if (!t) throw new Error(`しらない トレーナー: ${id}`);
  return t;
}

// ------------------------------------------------------------ だい2しょう

TRAINERS.ren_2 = {
  id: 'ren_2',
  name: 'ライバル レン',
  sprite: 'rival_ren',
  money: 800,
  bgm: 'battle_rival',
  intro: ['レン「バッジ 1つで いい きに なるなよ。」'],
  defeat: ['レン「……つよく なったな、おまえ。」'],
  party: [
    { no: 10, level: 14 }, // ピルル
    { no: 13, level: 14 }, // コロチ
  ],
  useRivalStarter: true,
  rivalStarterLevel: 16,
};

TRAINERS.hiker_2 = {
  id: 'hiker_2',
  name: 'やまおとこ タツ',
  sprite: 'villager_a',
  money: 700,
  bgm: 'battle_trainer',
  intro: ['タツ「いわみちは あるきにくいだろう？」'],
  defeat: ['タツ「まいった まいった。」'],
  party: [
    { no: 28, level: 14 },
    { no: 29, level: 15 },
  ],
};

TRAINERS.picnicker_1 = {
  id: 'picnicker_1',
  name: 'ピクニックガール ミナ',
  sprite: 'girl',
  money: 500,
  bgm: 'battle_trainer',
  intro: ['ミナ「かわいい こだからって よわいと おもわないでね！」'],
  defeat: ['ミナ「うう、まけちゃった。」'],
  party: [
    { no: 23, level: 14 }, // メバナ
    { no: 15, level: 13 }, // ムシコ
  ],
};

TRAINERS.hiker_3 = {
  id: 'hiker_3',
  name: 'たんこうふ ゴンタ',
  sprite: 'villager_a',
  money: 900,
  bgm: 'battle_trainer',
  intro: ['ゴンタ「くらい どうくつは おれの にわだ！」'],
  defeat: ['ゴンタ「あかるい ところで やりなおしてぇ……」'],
  party: [
    { no: 26, level: 15 }, // バサミ
    { no: 45, level: 16 }, // モグチ
  ],
};

TRAINERS.swimmer_1 = {
  id: 'swimmer_1',
  name: 'すいえいパンツ カイ',
  sprite: 'girl',
  money: 800,
  bgm: 'battle_trainer',
  intro: ['カイ「うみの こは つよいんだから！」'],
  defeat: ['カイ「およぎなおしてくる……」'],
  party: [
    { no: 41, level: 16 }, // タマロ
    { no: 62, level: 17 }, // カニチ
  ],
};

TRAINERS.fisher_1 = {
  id: 'fisher_1',
  name: 'つりびと イサオ',
  sprite: 'villager_a',
  money: 900,
  bgm: 'battle_trainer',
  intro: ['イサオ「チビウオを ばかに するなよ。」'],
  defeat: ['イサオ「そだてかたが たりなかったか。」'],
  party: [
    { no: 39, level: 15 },
    { no: 39, level: 16 },
    { no: 40, level: 18 }, // ギョラン
  ],
};

TRAINERS.gym2_a = {
  id: 'gym2_a',
  name: 'ジムトレーナー ウミ',
  sprite: 'girl',
  money: 1000,
  bgm: 'battle_trainer',
  intro: ['ウミ「ナギサさんの ところまでは いかせないよ！」'],
  defeat: ['ウミ「……うまいね。」'],
  party: [
    { no: 41, level: 18 },
    { no: 62, level: 18 },
  ],
};

TRAINERS.gym2_b = {
  id: 'gym2_b',
  name: 'ジムトレーナー ナミ',
  sprite: 'boy',
  money: 1100,
  bgm: 'battle_trainer',
  intro: ['ナミ「みずの ちからを みせてやる！」'],
  defeat: ['ナミ「ながされたか。」'],
  party: [
    { no: 39, level: 17 },
    { no: 52, level: 19 }, // クラゲラ
  ],
};

TRAINERS.nagisa = {
  id: 'nagisa',
  name: 'ジムリーダー ナギサ',
  sprite: 'girl',
  money: 2500,
  bgm: 'battle_rival',
  intro: ['ナギサ「いくよ！ うみの こわさを おしえてやる！」'],
  defeat: ['ナギサ「まいったね、これは。」'],
  party: [
    { no: 41, level: 20 }, // タマロ
    { no: 62, level: 21 }, // カニチ
    { no: 40, level: 23 }, // ギョラン
  ],
};

// ------------------------------------------------------------ だい3しょう

TRAINERS.ren_3 = {
  id: 'ren_3',
  name: 'ライバル レン',
  sprite: 'rival_ren',
  money: 1400,
  bgm: 'battle_rival',
  intro: ['レン「バッジ 2つか。だが おれの ほうが さきに いってるぞ。」'],
  defeat: ['レン「……くそっ。」'],
  party: [
    { no: 11, level: 21 }, // トビル
    { no: 33, level: 20 }, // ビリコ
    { no: 14, level: 21 }, // ガジロ
  ],
  useRivalStarter: true,
  rivalStarterLevel: 23,
};

TRAINERS.farmer_1 = {
  id: 'farmer_1',
  name: 'のうふ サブロウ',
  sprite: 'villager_a',
  money: 1200,
  bgm: 'battle_trainer',
  intro: ['サブロウ「はたけを あらすやつは ゆるさん！」'],
  defeat: ['サブロウ「つよいのう。」'],
  party: [
    { no: 66, level: 21 },
    { no: 50, level: 22 },
  ],
};

TRAINERS.picnicker_2 = {
  id: 'picnicker_2',
  name: 'ピクニックガール ユイ',
  sprite: 'girl',
  money: 1000,
  bgm: 'battle_trainer',
  intro: ['ユイ「おはなの モンスターが すきなの！」'],
  defeat: ['ユイ「もう すこし そだてるわ。」'],
  party: [
    { no: 24, level: 21 }, // ハナポ
    { no: 47, level: 21 }, // ホノミ
  ],
};

TRAINERS.neo_grunt_1 = {
  id: 'neo_grunt_1',
  name: 'ネオ社員',
  sprite: 'villager_b',
  money: 1500,
  bgm: 'battle_trainer',
  intro: ['ネオ社員「じゃまを するなら はいじょする。」'],
  defeat: ['ネオ社員「まさか こどもに……」'],
  party: [
    { no: 21, level: 23 }, // ヌラビ
    { no: 53, level: 24 }, // ドロク
  ],
};

TRAINERS.burglar_1 = {
  id: 'burglar_1',
  name: 'しつげんの トレーナー ヌマ',
  sprite: 'boy',
  money: 1300,
  bgm: 'battle_trainer',
  intro: ['ヌマ「どろの なかは おれの にわだ。」'],
  defeat: ['ヌマ「しずんだ……」'],
  party: [
    { no: 64, level: 23 },
    { no: 42, level: 24 },
  ],
};

TRAINERS.gym3_a = {
  id: 'gym3_a',
  name: 'ジムトレーナー ケミ',
  sprite: 'villager_a',
  money: 1800,
  bgm: 'battle_trainer',
  intro: ['ケミ「どくは じわじわ きくんだ。」'],
  defeat: ['ケミ「じかんぎれか。」'],
  party: [
    { no: 21, level: 26 },
    { no: 64, level: 26 },
  ],
};

TRAINERS.gym3_b = {
  id: 'gym3_b',
  name: 'ジムトレーナー ガス',
  sprite: 'boy',
  money: 1900,
  bgm: 'battle_trainer',
  intro: ['ガス「どくけしは じゅうぶん もってるかい？」'],
  defeat: ['ガス「そなえが よかったな。」'],
  party: [
    { no: 53, level: 27 }, // ドロク
    { no: 65, level: 27 }, // ドクガ
  ],
};

TRAINERS.dokuma = {
  id: 'dokuma',
  name: 'ジムリーダー ドクマ',
  sprite: 'villager_b',
  money: 3500,
  bgm: 'battle_rival',
  intro: ['ドクマ「みせてもらおう。きみの そなえを。」'],
  defeat: ['ドクマ「……みごとだ。」'],
  party: [
    { no: 21, level: 28 }, // ヌラビ
    { no: 53, level: 29 }, // ドロク
    { no: 65, level: 30 }, // ドクガ
    { no: 22, level: 32 }, // ドクジャ
  ],
};

// ------------------------------------------------------------ だい4しょう

TRAINERS.hiker_4 = {
  id: 'hiker_4',
  name: 'やまおとこ イワオ',
  sprite: 'villager_a',
  money: 1600,
  bgm: 'battle_trainer',
  intro: ['イワオ「こうやを あるくのは たいへんだろう。」'],
  defeat: ['イワオ「たいしたものだ。」'],
  party: [
    { no: 67, level: 27 }, // バンバ
    { no: 74, level: 28 }, // ツチバリ
  ],
};

TRAINERS.youngster_2 = {
  id: 'youngster_2',
  name: 'たんぱんこぞう ヒロ',
  sprite: 'boy',
  money: 1400,
  bgm: 'battle_trainer',
  intro: ['ヒロ「こうやの モンスターは タフだぞ！」'],
  defeat: ['ヒロ「まいった！」'],
  party: [
    { no: 14, level: 27 },
    { no: 50, level: 28 },
  ],
};

TRAINERS.hiker_5 = {
  id: 'hiker_5',
  name: 'とざんか ゲン',
  sprite: 'villager_a',
  money: 2000,
  bgm: 'battle_trainer',
  intro: ['ゲン「とうげを こえるなら、まず おれを こえてみろ。」'],
  defeat: ['ゲン「いってこい。」'],
  party: [
    { no: 29, level: 30 },
    { no: 32, level: 31 }, // ランカク
  ],
};

TRAINERS.picnicker_3 = {
  id: 'picnicker_3',
  name: 'ピクニックガール アオイ',
  sprite: 'girl',
  money: 1500,
  bgm: 'battle_trainer',
  intro: ['アオイ「かぜが つよいから きをつけてね！」'],
  defeat: ['アオイ「つよいのね。」'],
  party: [
    { no: 11, level: 29 },
    { no: 34, level: 30 }, // ライジ
  ],
};

TRAINERS.ren_4 = {
  id: 'ren_4',
  name: 'ライバル レン',
  sprite: 'rival_ren',
  money: 2800,
  bgm: 'battle_rival',
  intro: ['レン「4つめの バッジは とったのか？」', 'レン「おれは もう とった。いくぞ！」'],
  defeat: ['レン「……なんでだよ。」'],
  party: [
    { no: 12, level: 33 }, // ハヤガ
    { no: 34, level: 33 }, // ライジ
    { no: 56, level: 34 }, // ガンキバ
    { no: 32, level: 34 }, // ランカク
  ],
  useRivalStarter: true,
  rivalStarterLevel: 36,
};

TRAINERS.skier_1 = {
  id: 'skier_1',
  name: 'スキーヤー フブキ',
  sprite: 'villager_a',
  money: 2200,
  bgm: 'battle_trainer',
  intro: ['フブキ「ゆきやまを なめるなよ。」'],
  defeat: ['フブキ「あたたかい ところで やすむよ。」'],
  party: [
    { no: 43, level: 33 },
    { no: 70, level: 34 },
  ],
};

TRAINERS.gym4_a = {
  id: 'gym4_a',
  name: 'ジムトレーナー コオリ',
  sprite: 'girl',
  money: 2400,
  bgm: 'battle_trainer',
  intro: ['コオリ「すべる ゆかで れいせいで いられる？」'],
  defeat: ['コオリ「おちついてたね。」'],
  party: [
    { no: 43, level: 34 },
    { no: 43, level: 35 },
  ],
};

TRAINERS.gym4_b = {
  id: 'gym4_b',
  name: 'ジムトレーナー シモ',
  sprite: 'boy',
  money: 2600,
  bgm: 'battle_trainer',
  intro: ['シモ「こおりは こうげきも ぼうぎょも するどいぞ。」'],
  defeat: ['シモ「とけたか。」'],
  party: [
    { no: 70, level: 35 },
    { no: 44, level: 36 }, // ヒョウガ
  ],
};

TRAINERS.fuyuka = {
  id: 'fuyuka',
  name: 'ジムリーダー フユカ',
  sprite: 'mom',
  money: 4500,
  bgm: 'battle_rival',
  intro: ['フユカ「では、いきましょうか。」'],
  defeat: ['フユカ「……あなたの かちね。」'],
  party: [
    { no: 43, level: 36 }, // ユキラ
    { no: 70, level: 37 }, // シロネ
    { no: 44, level: 40 }, // ヒョウガ
  ],
};

// ------------------------------------------------------ だい5・6しょう

TRAINERS.psychic_1 = {
  id: 'psychic_1',
  name: 'ねんりきつかい サヤ',
  sprite: 'girl',
  money: 2600,
  bgm: 'battle_trainer',
  intro: ['サヤ「あなたの つぎの てが みえるわ。」'],
  defeat: ['サヤ「……みえなかった。」'],
  party: [
    { no: 35, level: 36 }, // ネムラ
    { no: 36, level: 37 }, // ヨミラ
  ],
};

TRAINERS.youngster_3 = {
  id: 'youngster_3',
  name: 'たんぱんこぞう ソウ',
  sprite: 'boy',
  money: 2400,
  bgm: 'battle_trainer',
  intro: ['ソウ「ここまで こられたなら つよいはずだ！」'],
  defeat: ['ソウ「やっぱりな。」'],
  party: [
    { no: 34, level: 36 },
    { no: 51, level: 37 }, // カマギ
  ],
};

TRAINERS.psychic_2 = {
  id: 'psychic_2',
  name: 'こうこがくしゃ ルリ',
  sprite: 'girl',
  money: 3000,
  bgm: 'battle_trainer',
  intro: ['ルリ「いせきを あらすものは とおさない。」'],
  defeat: ['ルリ「……あなたは ちがうようね。」'],
  party: [
    { no: 71, level: 38 }, // ココラ
    { no: 72, level: 40 }, // サトラン
  ],
};

TRAINERS.gym5_a = {
  id: 'gym5_a',
  name: 'ジムトレーナー ソラ',
  sprite: 'girl',
  money: 3200,
  bgm: 'battle_trainer',
  intro: ['ソラ「こころの ちからを みせるわ。」'],
  defeat: ['ソラ「みごと。」'],
  party: [
    { no: 35, level: 40 },
    { no: 54, level: 41 }, // ユメン
  ],
};

TRAINERS.gym5_b = {
  id: 'gym5_b',
  name: 'ジムトレーナー ハクア',
  sprite: 'boy',
  money: 3400,
  bgm: 'battle_trainer',
  intro: ['ハクア「ミコトさまには あわせない。」'],
  defeat: ['ハクア「……とおるがいい。」'],
  party: [
    { no: 36, level: 41 },
    { no: 72, level: 42 },
  ],
};

TRAINERS.mikoto = {
  id: 'mikoto',
  name: 'ジムリーダー ミコト',
  sprite: 'girl',
  money: 6000,
  bgm: 'battle_rival',
  intro: ['ミコト「……はじめましょう。」'],
  defeat: ['ミコト「……みえました。」'],
  party: [
    { no: 35, level: 43 }, // ネムラ
    { no: 54, level: 44 }, // ユメン
    { no: 36, level: 45 }, // ヨミラ
    { no: 73, level: 48 }, // ミコガ
  ],
};

TRAINERS.shidou = {
  id: 'shidou',
  name: 'ネオ社しゃちょう シドウ',
  sprite: 'villager_b',
  money: 8000,
  bgm: 'battle_rival',
  intro: [
    'シドウ「わたしは まちがっていない。」',
    'シドウ「たしょうの ぎせいより、じんるい ぜんたいの りえきを ゆうせんする。」',
  ],
  defeat: ['シドウ「……わたしは、なにを していたのだ。」'],
  party: [
    { no: 53, level: 44 }, // ドロク
    { no: 22, level: 45 }, // ドクジャ
    { no: 38, level: 45 }, // オンビ
    { no: 58, level: 47 }, // ソラガン
  ],
};

TRAINERS.ren_5 = {
  id: 'ren_5',
  name: 'ライバル レン',
  sprite: 'rival_ren',
  money: 5000,
  bgm: 'battle_rival',
  intro: ['レン「さいごに 1かいだ。ぜんりょくで こい。」'],
  defeat: ['レン「……やっぱり かてないか。」'],
  party: [
    { no: 12, level: 45 }, // ハヤガ
    { no: 34, level: 45 }, // ライジ
    { no: 56, level: 46 }, // ガンキバ
    { no: 48, level: 46 }, // キツエン
    { no: 65, level: 46 }, // ドクガ
  ],
  useRivalStarter: true,
  rivalStarterLevel: 48,
};

TRAINERS.hiker_6 = {
  id: 'hiker_6',
  name: 'かざんちょうさいん ホムラ',
  sprite: 'villager_a',
  money: 3600,
  bgm: 'battle_trainer',
  intro: ['ホムラ「ここは あぶない。ひきかえせ！」'],
  defeat: ['ホムラ「……とめられんか。」'],
  party: [
    { no: 48, level: 44 },
    { no: 30, level: 45 },
  ],
};

TRAINERS.skier_2 = {
  id: 'skier_2',
  name: 'スキーヤー ミゾレ',
  sprite: 'girl',
  money: 3600,
  bgm: 'battle_trainer',
  intro: ['ミゾレ「みずうみが ようすが おかしいの。」'],
  defeat: ['ミゾレ「きをつけてね。」'],
  party: [
    { no: 44, level: 44 },
    { no: 70, level: 45 },
  ],
};

// ------------------------------------------------------ アストラかいどう

TRAINERS.ace_1 = {
  id: 'ace_1',
  name: 'エリートトレーナー ハヤテ',
  sprite: 'villager_a',
  money: 4200,
  bgm: 'battle_trainer',
  intro: ['ハヤテ「ここを とおるなら、じつりょくを みせてもらう。」'],
  defeat: ['ハヤテ「……とおるがいい。」'],
  party: [
    { no: 12, level: 46 }, // ハヤガ
    { no: 30, level: 47 }, // イワドン
  ],
};

TRAINERS.ace_2 = {
  id: 'ace_2',
  name: 'エリートトレーナー シズカ',
  sprite: 'girl',
  money: 4400,
  bgm: 'battle_trainer',
  intro: ['シズカ「リーグは そんなに あまくないわよ。」'],
  defeat: ['シズカ「……あまく なかったのは わたしの ほうね。」'],
  party: [
    { no: 25, level: 46 }, // ラフラ
    { no: 73, level: 47 }, // ミコガ
  ],
};

TRAINERS.ace_3 = {
  id: 'ace_3',
  name: 'エリートトレーナー ゴウ',
  sprite: 'boy',
  money: 4800,
  bgm: 'battle_trainer',
  intro: ['ゴウ「この さきは トーカイリーグ。かくごは いいか？」'],
  defeat: ['ゴウ「いってこい。」'],
  party: [
    { no: 20, level: 47 }, // ゴウツノ
    { no: 63, level: 47 }, // ガニオ
    { no: 60, level: 48 }, // ガリュウ
  ],
};

// ------------------------------------------------------------ してんのう

TRAINERS.gouki = {
  id: 'gouki',
  name: 'してんのう ゴウキ',
  sprite: 'villager_a',
  money: 12000,
  bgm: 'battle_elite',
  intro: ['ゴウキ「いくぞ！ ぜんりょくで こい！」'],
  defeat: ['ゴウキ「がっはっは！ みごとだ！」'],
  party: [
    { no: 31, level: 49 }, // コブシ
    { no: 63, level: 50 }, // ガニオ
    { no: 20, level: 51 }, // ゴウツノ
    { no: 32, level: 53 }, // ランカク (きりふだ)
  ],
};

TRAINERS.sajin = {
  id: 'sajin',
  name: 'してんのう サジン',
  sprite: 'girl',
  money: 13000,
  bgm: 'battle_elite',
  intro: ['サジン「では、はじめましょう。」'],
  defeat: ['サジン「けいさんちがい でした。」'],
  party: [
    { no: 46, level: 51 }, // ドリモ
    { no: 22, level: 52 }, // ドクジャ
    { no: 67, level: 52 }, // バンバ
    { no: 56, level: 53 }, // ガンキバ
    { no: 30, level: 55 }, // イワドン (きりふだ)
  ],
};

TRAINERS.tsubaki = {
  id: 'tsubaki',
  name: 'してんのう ツバキ',
  sprite: 'girl',
  money: 14000,
  bgm: 'battle_elite',
  intro: ['ツバキ「じゃ、とぼうか！」'],
  defeat: ['ツバキ「あはは！ まけた まけた！」'],
  party: [
    { no: 27, level: 53 }, // ヤミバ
    { no: 17, level: 53 }, // ハネラ
    { no: 51, level: 54 }, // カマギ
    { no: 58, level: 55 }, // ソラガン
    { no: 12, level: 57 }, // ハヤガ (きりふだ)
  ],
};

TRAINERS.ryugen = {
  id: 'ryugen',
  name: 'してんのう リュウゲン',
  sprite: 'villager_b',
  money: 16000,
  bgm: 'battle_elite',
  finalBgm: 'battle_champion',
  finalLine: ['リュウゲン「……いいだろう。ほんきを だそう。」'],
  intro: ['リュウゲン「ドラゴンの ちからを みせよう。」'],
  defeat: ['リュウゲン「わたしを たおした ものは ひさしぶりだ。」'],
  party: [
    { no: 58, level: 55 }, // ソラガン
    { no: 60, level: 56 }, // ガリュウ
    { no: 60, level: 56 }, // ガリュウ
    { no: 12, level: 57 }, // ハヤガ
    { no: 61, level: 59 }, // テンリュウ (きりふだ)
  ],
};

// ---------------------------------------------------------- チャンピオン

TRAINERS.ren_champion = {
  id: 'ren_champion',
  name: 'チャンピオン レン',
  sprite: 'rival_ren',
  money: 25000,
  bgm: 'battle_champion',
  // さいごの 1ぴき (御三家) で、はじめて たたかった ときの メロディーに かわる
  finalBgm: 'battle_champion_final',
  finalLine: ['レン「こいつと はじめたんだ。」', 'レン「だから さいごも、こいつで いく。」'],
  intro: ['レン「いくぞ。ぜんぶ ぶつけてこい。」'],
  defeat: ['レン「……また まけた。」'],
  party: [
    { no: 12, level: 58 }, // ハヤガ
    { no: 34, level: 59 }, // ライジ
    { no: 56, level: 59 }, // ガンキバ
    { no: 48, level: 60 }, // キツエン
    { no: 65, level: 60 }, // ドクガ
  ],
  useRivalStarter: true,
  rivalStarterLevel: 63,
};
