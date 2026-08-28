/**
 * わざの データ。
 *
 * power 0 = ダメージの ない わざ (へんかわざ)
 * kind  'physical' = こうげき / ぼうぎょ を つかう
 *       'special'  = とくしゅ を つかう
 * effect は ついかこうか。かくりつは chance (%)。
 */

import type { MonType } from './types';

export type MoveKind = 'physical' | 'special' | 'status';
/** のうりょくへんかの たいしょう */
export type StatName = 'atk' | 'def' | 'spc' | 'spd' | 'acc';
export type StatusName = 'poison' | 'paralysis' | 'sleep' | 'burn' | 'freeze';

export interface MoveData {
  id: string;
  name: string;
  type: MonType;
  power: number;
  accuracy: number;
  pp: number;
  kind: MoveKind;
  /** ついかこうか */
  effect?: {
    status?: StatusName;
    chance?: number;
    /** のうりょくへんか。stat を stages だけ あげさげする */
    stat?: StatName;
    stages?: number;
    /** だれに かけるか。かかなければ あいて */
    target?: 'self' | 'enemy';
  };
  desc: string;
}

function mv(
  id: string,
  name: string,
  type: MonType,
  power: number,
  accuracy: number,
  pp: number,
  kind: MoveKind,
  desc: string,
  effect?: MoveData['effect'],
): MoveData {
  return { id, name, type, power, accuracy, pp, kind, desc, effect };
}

export const MOVES: Record<string, MoveData> = Object.fromEntries(
  [
    // ------------------------------------------------ ノーマル
    mv('tackle', 'たいあたり', 'ノーマル', 35, 95, 35, 'physical', 'からだ ぜんたいで ぶつかる。'),
    mv('scratch', 'ひっかく', 'ノーマル', 40, 100, 35, 'physical', 'するどい つめで ひっかく。'),
    mv('growl', 'なきごえ', 'ノーマル', 0, 100, 40, 'status', 'かわいい こえで あいての こうげきを さげる。', {
      stat: 'atk',
      stages: -1,
    }),
    mv('quick', 'でんこうせっか', 'ノーマル', 40, 100, 30, 'physical', 'めにも とまらぬ はやさで とびかかる。'),
    mv('slam', 'のしかかり', 'ノーマル', 70, 100, 15, 'physical', 'おもい からだで おしつぶす。', {
      status: 'paralysis',
      chance: 20,
    }),
    mv('hyper', 'はかいこうせん', 'ノーマル', 110, 90, 5, 'special', 'すさまじい エネルギーを はなつ。'),

    // ------------------------------------------------ ほのお
    mv('ember', 'ひのこ', 'ほのお', 40, 100, 25, 'special', 'ちいさな ほのおを あびせる。', {
      status: 'burn',
      chance: 10,
    }),
    mv('flame', 'かえんほうしゃ', 'ほのお', 80, 100, 15, 'special', 'つよい ほのおを ふきつける。', {
      status: 'burn',
      chance: 15,
    }),
    mv('firefang', 'ひのきば', 'ほのお', 65, 95, 15, 'physical', 'ほのおを まとった きばで かみつく。'),

    // ------------------------------------------------ みず
    mv('bubble', 'あわ', 'みず', 40, 100, 30, 'special', 'たくさんの あわを ぶつける。'),
    mv('watergun', 'みずでっぽう', 'みず', 55, 100, 25, 'special', 'いきおいよく みずを はっしゃする。'),
    mv('surf', 'なみのり', 'みず', 85, 100, 15, 'special', 'おおきな なみで おそいかかる。'),

    // ------------------------------------------------ でんき
    mv('spark', 'でんげき', 'でんき', 40, 100, 30, 'special', 'よわい でんきを ながす。', {
      status: 'paralysis',
      chance: 15,
    }),
    mv('thunder', 'かみなり', 'でんき', 85, 90, 10, 'special', 'はげしい かみなりを おとす。', {
      status: 'paralysis',
      chance: 20,
    }),
    mv('thunderwave', 'でんじは', 'でんき', 0, 90, 20, 'status', 'あいてを まひ させる。', {
      status: 'paralysis',
      chance: 100,
    }),

    // ------------------------------------------------ くさ
    mv('vine', 'つるのムチ', 'くさ', 45, 100, 25, 'physical', 'つるで しばきつける。'),
    mv('leaf', 'はっぱカッター', 'くさ', 60, 95, 25, 'special', 'するどい はっぱを とばす。'),
    mv('solarleaf', 'グリーンブラスト', 'くさ', 90, 95, 10, 'special', 'たいようの ちからを はなつ。'),
    mv('spore', 'ねむりごな', 'くさ', 0, 75, 15, 'status', 'あいてを ねむらせる こなを まく。', {
      status: 'sleep',
      chance: 100,
    }),

    // ------------------------------------------------ こおり
    mv('icyshard', 'こおりのつぶて', 'こおり', 40, 100, 30, 'physical', 'こおりの かけらを ぶつける。'),
    mv('icebeam', 'れいとうビーム', 'こおり', 85, 100, 10, 'special', 'こごえる ひかりを はなつ。', {
      status: 'freeze',
      chance: 10,
    }),
    mv('blizzard', 'ふぶき', 'こおり', 100, 80, 5, 'special', 'はげしい ふぶきで こごえさせる。', {
      status: 'freeze',
      chance: 15,
    }),

    // ------------------------------------------------ かくとう
    mv('karate', 'からてチョップ', 'かくとう', 50, 100, 25, 'physical', 'てがたなで きりつける。'),
    mv('kick', 'とびげり', 'かくとう', 75, 95, 15, 'physical', 'とびあがって けりつける。'),
    mv('closecombat', 'れんぞくづき', 'かくとう', 90, 90, 10, 'physical', 'ちかづいて うちまくる。'),

    // ------------------------------------------------ どく
    mv('poisonsting', 'どくばり', 'どく', 35, 100, 35, 'physical', 'どくの はりで さす。', {
      status: 'poison',
      chance: 25,
    }),
    mv('sludge', 'ヘドロこうげき', 'どく', 65, 100, 20, 'special', 'きたない ヘドロを なげつける。', {
      status: 'poison',
      chance: 30,
    }),
    mv('poisonpowder', 'どくのこな', 'どく', 0, 80, 25, 'status', 'あいてを どくに する。', {
      status: 'poison',
      chance: 100,
    }),

    // ------------------------------------------------ じめん
    mv('sandattack', 'すなかけ', 'じめん', 0, 100, 20, 'status', 'すなを かけて あいての めいちゅうを さげる。', {
      stat: 'acc',
      stages: -1,
    }),
    mv('dig', 'あなをほる', 'じめん', 70, 100, 15, 'physical', 'ちちゅうから おそいかかる。'),
    mv('earthquake', 'じしん', 'じめん', 95, 100, 10, 'physical', 'じめんを ゆらして こうげきする。'),

    // ------------------------------------------------ ひこう
    mv('gust', 'かぜおこし', 'ひこう', 40, 100, 35, 'special', 'つばさで かぜを おこす。'),
    mv('wingattack', 'つばさでうつ', 'ひこう', 60, 100, 25, 'physical', 'おおきな つばさで たたく。'),
    mv('skyattack', 'そらをとぶ', 'ひこう', 85, 95, 15, 'physical', 'たかく とんでから きゅうこうかする。'),

    // ------------------------------------------------ エスパー
    mv('confusion', 'ねんりき', 'エスパー', 50, 100, 25, 'special', 'よわい ねんりきを ぶつける。'),
    mv('psybeam', 'サイケこうせん', 'エスパー', 65, 100, 20, 'special', 'ふしぎな ひかりを はなつ。'),
    mv('psychic', 'サイコキネシス', 'エスパー', 90, 100, 10, 'special', 'つよい ねんりきで おしつぶす。'),
    mv('hypnosis', 'さいみんじゅつ', 'エスパー', 0, 65, 20, 'status', 'あいてを ねむらせる。', {
      status: 'sleep',
      chance: 100,
    }),

    // ------------------------------------------------ むし
    mv('stringshot', 'いとをはく', 'むし', 0, 95, 40, 'status', 'いとで あいての すばやさを さげる。', {
      stat: 'spd',
      stages: -1,
    }),
    mv('bugbite', 'むしくい', 'むし', 55, 100, 20, 'physical', 'かみついて こうげきする。'),
    mv('megahorn', 'つのドリル', 'むし', 90, 90, 10, 'physical', 'するどい つのを つきさす。'),

    // ------------------------------------------------ いわ
    mv('rockthrow', 'いわおとし', 'いわ', 50, 90, 15, 'physical', 'おおきな いわを なげつける。'),
    mv('rockslide', 'いわなだれ', 'いわ', 75, 90, 10, 'physical', 'いわを くずして おそう。'),
    mv('harden', 'まるくなる', 'いわ', 0, 100, 30, 'status', 'からだを かたくして ぼうぎょを あげる。', {
      stat: 'def',
      stages: 1,
      target: 'self',
    }),

    // ------------------------------------------------ ゴースト
    mv('lick', 'したでなめる', 'ゴースト', 30, 100, 30, 'physical', 'ながい したで なめる。', {
      status: 'paralysis',
      chance: 30,
    }),
    mv('shadow', 'シャドーボール', 'ゴースト', 75, 100, 15, 'special', 'くろい かたまりを なげる。'),
    mv('nightmare', 'あくむ', 'ゴースト', 0, 100, 15, 'status', 'わるい ゆめを みせて あいての とくしゅを さげる。', {
      stat: 'spc',
      stages: -1,
    }),

    // ------------------------------------------------ ドラゴン
    mv('dragonbreath', 'りゅうのいぶき', 'ドラゴン', 60, 100, 20, 'special', 'つよい いきを はきつける。', {
      status: 'paralysis',
      chance: 20,
    }),
    mv('dragonclaw', 'りゅうのつめ', 'ドラゴン', 80, 100, 15, 'physical', 'するどい つめで きりさく。'),
    mv('dragonrage', 'げきりん', 'ドラゴン', 100, 95, 5, 'physical', 'あばれまわって こうげきする。'),
  ].map((m) => [m.id, m]),
);

export function getMove(id: string): MoveData {
  const m = MOVES[id];
  if (!m) throw new Error(`しらない わざ: ${id}`);
  return m;
}

/**
 * タイプごとの ひょうじゅん わざおぼえリスト。
 * [レベル, わざID]
 * モンスターに learnset を かかなければ これが つかわれます。
 */
export const DEFAULT_LEARNSETS: Record<MonType, [number, string][]> = {
  ノーマル: [
    [1, 'tackle'],
    [5, 'growl'],
    [12, 'quick'],
    [22, 'slam'],
    [40, 'hyper'],
  ],
  ほのお: [
    [1, 'scratch'],
    [7, 'ember'],
    [20, 'firefang'],
    [32, 'flame'],
    [46, 'hyper'],
  ],
  みず: [
    [1, 'tackle'],
    [7, 'bubble'],
    [18, 'watergun'],
    [32, 'surf'],
    [46, 'hyper'],
  ],
  でんき: [
    [1, 'tackle'],
    [8, 'spark'],
    [18, 'thunderwave'],
    [30, 'quick'],
    [42, 'thunder'],
  ],
  くさ: [
    [1, 'tackle'],
    [8, 'vine'],
    [16, 'spore'],
    [28, 'leaf'],
    [44, 'solarleaf'],
  ],
  こおり: [
    [1, 'tackle'],
    [9, 'icyshard'],
    [24, 'harden'],
    [36, 'icebeam'],
    [48, 'blizzard'],
  ],
  かくとう: [
    [1, 'scratch'],
    [8, 'karate'],
    [20, 'quick'],
    [32, 'kick'],
    [44, 'closecombat'],
  ],
  どく: [
    [1, 'tackle'],
    [8, 'poisonsting'],
    [18, 'poisonpowder'],
    [30, 'sludge'],
    [44, 'hyper'],
  ],
  じめん: [
    [1, 'tackle'],
    [8, 'sandattack'],
    [18, 'rockthrow'],
    [30, 'dig'],
    [44, 'earthquake'],
  ],
  ひこう: [
    [1, 'tackle'],
    [7, 'gust'],
    [18, 'quick'],
    [30, 'wingattack'],
    [44, 'skyattack'],
  ],
  エスパー: [
    [1, 'tackle'],
    [8, 'confusion'],
    [20, 'hypnosis'],
    [32, 'psybeam'],
    [46, 'psychic'],
  ],
  むし: [
    [1, 'tackle'],
    [6, 'stringshot'],
    [16, 'bugbite'],
    [30, 'poisonsting'],
    [44, 'megahorn'],
  ],
  いわ: [
    [1, 'tackle'],
    [8, 'harden'],
    [16, 'rockthrow'],
    [30, 'dig'],
    [44, 'rockslide'],
  ],
  ゴースト: [
    [1, 'lick'],
    [10, 'confusion'],
    [22, 'nightmare'],
    [34, 'shadow'],
    [46, 'psychic'],
  ],
  ドラゴン: [
    [1, 'tackle'],
    [10, 'dragonbreath'],
    [26, 'slam'],
    [38, 'dragonclaw'],
    [50, 'dragonrage'],
  ],
};
