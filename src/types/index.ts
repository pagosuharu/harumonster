/**
 * ゲームぜんたいで つかう かたのていぎ。
 * データファイルを かくときは ここを みると なにを かけるか わかります。
 */

export type Dir = 'down' | 'up' | 'left' | 'right';

// ------------------------------------------------------------------ タイル

export interface TileDef {
  /** ひょうじよう の なまえ */
  name: string;
  /** tileset.png のなかの ばんごう (0からはじまる) */
  index: number;
  /** true なら とおれない */
  solid: boolean;
  /** true なら くさむら (やせいモンスターが でる) */
  encounter?: boolean;
  /** true なら こおりの ゆか。かべに ぶつかるまで すべります */
  slippery?: boolean;
}

// ------------------------------------------------------------------ マップ

export interface NpcData {
  /** マップのなかで かぶらない なまえ */
  id: string;
  /** public/assets/trainers/ の ファイルめい (.png はいらない) */
  sprite: string;
  x: number;
  y: number;
  dir?: Dir;
  /** 'fixed' = うごかない / 'random' = ときどき むきをかえる */
  move?: 'fixed' | 'random';
  /** このフラグが true のとき このNPCは きえる */
  hideIfFlag?: string;
  /** このフラグが true のときだけ あらわれる */
  showIfFlag?: string;
  /** はなしかけたときに うごく スクリプト */
  script: Command[];
  /**
   * トレーナーの ID (src/data/trainers.ts)。
   * これを かくと、しやに はいった とき じどうで しょうぶを しかけてきます。
   */
  trainer?: string;
  /** しやの ながさ (マスすう)。かかなければ 4 */
  sight?: number;
  /** しょうぶに かったあと 1かいだけ うごく スクリプト (バッジを もらう など) */
  afterWin?: Command[];
}

/** レバーや かんばん など、はなしかけられる ばしょ */
export interface InteractData {
  x: number;
  y: number;
  script: Command[];
}

/** ゆかに おちている どうぐ */
export interface FieldItemData {
  x: number;
  y: number;
  item: string;
  count?: number;
  /** ひろったことを おぼえておく フラグ (かぶらない なまえ) */
  flag: string;
}

/**
 * フラグに よって マップの タイルを かきかえる しくみ。
 * (レバーで いわが どく、など)
 */
export interface MapVariant {
  flag: string;
  tiles: { x: number; y: number; ch: string }[];
}

export interface SignData {
  x: number;
  y: number;
  lines: string[];
}

export interface WarpData {
  /** このマスに のると いどうする */
  x: number;
  y: number;
  /** true なら かたみち (いきさきに もどりの ワープが なくても よい) */
  oneWay?: boolean;
  /** いきさきの マップID */
  toMap: string;
  toX: number;
  toY: number;
  toDir?: Dir;
}

export interface MapData {
  id: string;
  /** メニューなどに だす ちめい */
  name: string;
  /** ながれる BGM のなまえ (src/audio/tracks.ts) */
  bgm: string;
  /** たてもののなか なら true */
  indoor?: boolean;
  /**
   * マップの みため。1もじ = 1マス。
   * つかえる もじは src/data/tiles.ts を みてください。
   * どのぎょうも おなじ もじすう にしてください。
   */
  layout: string[];
  npcs?: NpcData[];
  signs?: SignData[];
  warps?: WarpData[];
  interacts?: InteractData[];
  items?: FieldItemData[];
  variants?: MapVariant[];
  /**
   * その マップに はいった ときに 1かい うごく スクリプト。
   * (フラグの リセットなど。セリフを かくと まいかい でるので ちゅうい)
   */
  onEnter?: Command[];
  /** くさむらに でる モンスターの ひょう (src/data/encounters.ts のキー) */
  encounterTable?: string;
  /** どうくつ など、くさむら いがいでも エンカウントする ばしょ */
  encounterEverywhere?: boolean;
}

// ------------------------------------------------------------ スクリプト

/**
 * イベントの めいれい。
 * NPC のセリフや フラグそうさを これで かきます。
 */
export type Command =
  /** メッセージをだす。1つの ようそが 1つの だんらく */
  | { t: 'say'; lines: string[] }
  /** ストーリーフラグを たてる / けす */
  | { t: 'setFlag'; flag: string; value?: boolean }
  /** フラグで えだわかれ */
  | { t: 'if'; flag: string; then: Command[]; else?: Command[] }
  /** はい / いいえ などの せんたくし */
  | { t: 'choice'; prompt: string[]; options: string[]; branches: Command[][] }
  /** べつのマップへ とばす */
  | { t: 'warp'; map: string; x: number; y: number; dir?: Dir }
  /** こうかおん */
  | { t: 'se'; name: string }
  /** ミリびょう まつ */
  | { t: 'wait'; ms: number }
  /** NPC のむきを かえる */
  | { t: 'face'; npc: string; dir: Dir }
  /** おかねを ふやす / へらす */
  | { t: 'money'; delta: number }
  /** モンスターを てもちに くわえる */
  | { t: 'giveMonster'; no: number; level: number }
  /** どうぐを わたす */
  | { t: 'giveItem'; item: string; count?: number }
  /** しゅじんこうの 御三家を きめる (レンの 御三家も じどうで きまる) */
  | { t: 'setStarter'; no: number }
  /** トレーナーせん */
  | { t: 'trainerBattle'; id: string }
  /** てもち ぜんかいふく */
  | { t: 'healParty' }
  /** すうちを おぼえる */
  | { t: 'setVar'; name: string; value: number }
  /** みせを ひらく (src/data/shops.ts のキー) */
  | { t: 'shop'; id: string }
  /** バッジを もらう */
  | { t: 'giveBadge'; id: string }
  /** ぜんめつしたときに もどる ばしょを きろくする */
  | { t: 'setHealPoint'; map: string; x: number; y: number }
  /** きまった やせいモンスターと たたかう (でんせつ など) */
  | { t: 'wildBattle'; no: number; level: number }
  /** その モンスターを つかまえて いるかで えだわかれ */
  | { t: 'ifCaught'; no: number; then: Command[]; else?: Command[] }
  /** でんどういり と エンディングを はじめる */
  | { t: 'ending' }
  /** どうぐを へらす */
  | { t: 'takeItem'; item: string; count?: number }
  /** どうぐを もっているかで えだわかれ */
  | { t: 'ifHasItem'; item: string; then: Command[]; else?: Command[] }
  /** ずかんが かんせいしているかで えだわかれ */
  | { t: 'ifDexComplete'; then: Command[]; else?: Command[] };

export interface ScriptContext {
  warp(map: string, x: number, y: number, dir?: Dir): void;
  faceNpc(id: string, dir: Dir): void;
  battle(trainerId: string): Promise<string>;
  wildBattle(no: number, level: number): Promise<string>;
  ending(): Promise<void>;
}
