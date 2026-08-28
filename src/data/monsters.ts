/**
 * トーカイずかん 全77ひき。
 *
 * base は [HP, こうげき, ぼうぎょ, とくしゅ, すばやさ] の じゅんばん。
 * catchRate は おおきいほど つかまえやすい (255 が さいだい)。
 * evo は しんか。{ to: つぎのばんごう, lv: ひつような レベル }
 *
 * モンスターを つよくしたい / よわくしたい ときは base を、
 * つかまえやすさを かえたいときは catchRate を いじってください。
 * baseExp と growth は かかなければ じどうで きまります。
 */

import { DEFAULT_LEARNSETS } from './moves';
import type { MonType } from './types';

export type GrowthRate = 'fast' | 'medium' | 'slow';

/**
 * 御三家の わざリスト。
 * 3ひきとも おなじ いりょくの わざで はじまるので、
 * さいしょの ライバルせんが かたっぽうだけ ふりに なりません。
 */
const STARTER_LEARNSET: Record<'grass' | 'fire' | 'water', [number, string][]> = {
  grass: [
    [1, 'tackle'],
    [1, 'growl'],
    [8, 'vine'],
    [16, 'spore'],
    [28, 'leaf'],
    [44, 'solarleaf'],
  ],
  fire: [
    [1, 'tackle'],
    [1, 'growl'],
    [7, 'ember'],
    [20, 'firefang'],
    [32, 'flame'],
    [46, 'hyper'],
  ],
  water: [
    [1, 'tackle'],
    [1, 'growl'],
    [7, 'bubble'],
    [18, 'watergun'],
    [32, 'surf'],
    [46, 'hyper'],
  ],
};

interface RawSpecies {
  no: number;
  name: string;
  types: MonType[];
  base: [number, number, number, number, number];
  catchRate: number;
  evo?: { to: number; lv?: number; item?: string };
  desc: string;
  area: string;
  baseExp?: number;
  growth?: GrowthRate;
  /** かかなければ タイプの ひょうじゅんリストが つかわれます */
  learnset?: [number, string][];
}

export interface Species {
  no: number;
  name: string;
  types: MonType[];
  base: { hp: number; atk: number; def: number; spc: number; spd: number };
  catchRate: number;
  baseExp: number;
  growth: GrowthRate;
  evo?: { to: number; lv?: number; item?: string };
  desc: string;
  area: string;
  learnset: [number, string][];
}

const RAW: RawSpecies[] = [
  // ---------------------------------------------------------- 御三家
  { no: 1, name: 'モクル', types: ['くさ'], base: [50, 49, 55, 49, 47], catchRate: 45, growth: 'slow', evo: { to: 2, lv: 16 }, desc: 'あたまから ちいさな めを はやした よつあしの けもの。', area: 'ハルけんきゅうじょ' , learnset: STARTER_LEARNSET.grass },
  { no: 2, name: 'モクーン', types: ['くさ'], base: [65, 62, 68, 64, 60], catchRate: 45, growth: 'slow', evo: { to: 3, lv: 32 }, desc: 'せなかの めが ていぼくに そだった すがた。', area: 'しんか' , learnset: STARTER_LEARNSET.grass },
  { no: 3, name: 'ジュモラ', types: ['くさ', 'どく'], base: [80, 82, 88, 100, 80], catchRate: 45, growth: 'slow', desc: 'せなかに きょだいな はなの きを はやした しんりんの けもの。', area: 'しんか' , learnset: STARTER_LEARNSET.grass },
  { no: 4, name: 'ヒノコ', types: ['ほのお'], base: [42, 55, 45, 50, 58], catchRate: 45, growth: 'slow', evo: { to: 5, lv: 16 }, desc: 'しっぽの さきから ちいさな ほのおを だす ヤギのような けもの。', area: 'ハルけんきゅうじょ' , learnset: STARTER_LEARNSET.fire },
  { no: 5, name: 'バクヒ', types: ['ほのお'], base: [58, 68, 55, 65, 72], catchRate: 45, growth: 'slow', evo: { to: 6, lv: 32 }, desc: 'つのの ないぶで ほのおを ねんしょうさせている。', area: 'しんか' , learnset: STARTER_LEARNSET.fire },
  { no: 6, name: 'ゴウガ', types: ['ほのお', 'かくとう'], base: [78, 100, 72, 80, 95], catchRate: 45, growth: 'slow', desc: 'きょだいな つのと きょうじんな こうきゃくを もつ ほのおの とうじゅう。', area: 'しんか' , learnset: STARTER_LEARNSET.fire },
  { no: 7, name: 'ミズチ', types: ['みず'], base: [48, 50, 55, 52, 45], catchRate: 45, growth: 'slow', evo: { to: 8, lv: 16 }, desc: 'かわべに すむ あおい こがた はちゅうるい。', area: 'ハルけんきゅうじょ' , learnset: STARTER_LEARNSET.water },
  { no: 8, name: 'ナギラ', types: ['みず'], base: [63, 63, 70, 66, 58], catchRate: 45, growth: 'slow', evo: { to: 9, lv: 32 }, desc: 'おを ふることで すいりゅうを じざいに あやつる。', area: 'しんか' , learnset: STARTER_LEARNSET.water },
  { no: 9, name: 'シオロン', types: ['みず', 'こおり'], base: [85, 80, 95, 90, 70], catchRate: 45, growth: 'slow', desc: 'しろい うろこに おおわれた きょだいな すいりゅう。', area: 'しんか' , learnset: STARTER_LEARNSET.water },

  // ---------------------------------------------------------- 序盤
  { no: 10, name: 'ピルル', types: ['ノーマル', 'ひこう'], base: [40, 45, 40, 35, 56], catchRate: 255, growth: 'fast', evo: { to: 11, lv: 18 }, desc: 'そうげんや まちなかで よく みかける ことり。', area: '1ばんどうろ' },
  { no: 11, name: 'トビル', types: ['ノーマル', 'ひこう'], base: [55, 60, 50, 45, 71], catchRate: 120, growth: 'fast', evo: { to: 12, lv: 36 }, desc: 'むれを つくって こうそくで とぶ。', area: '3ばんどうろ' },
  { no: 12, name: 'ハヤガ', types: ['ひこう'], base: [75, 85, 70, 60, 101], catchRate: 45, growth: 'fast', desc: 'ほそながい つばさを もつ もうきんがた。くうちゅうせんでは むてき。', area: 'アストラかいどう' },
  { no: 13, name: 'コロチ', types: ['ノーマル'], base: [38, 50, 38, 28, 55], catchRate: 255, growth: 'fast', evo: { to: 14, lv: 20 }, desc: 'このみを あつめる こがた ほにゅうるい。', area: '1ばんどうろ' },
  { no: 14, name: 'ガジロ', types: ['ノーマル'], base: [60, 85, 60, 45, 72], catchRate: 127, growth: 'fast', desc: 'ひじょうに おおきな まえばを もち、いわでも かじる。', area: '5ばんどうろ' },
  { no: 15, name: 'ムシコ', types: ['むし'], base: [45, 30, 35, 20, 45], catchRate: 255, growth: 'fast', evo: { to: 16, lv: 7 }, desc: 'もりの はを たべる ちいさな ようちゅう。', area: 'コモレビもり' },
  { no: 16, name: 'サナギ', types: ['むし'], base: [50, 25, 55, 25, 30], catchRate: 120, growth: 'fast', evo: { to: 17, lv: 10 }, desc: 'ほとんど うごかない かたい まゆ。', area: 'コモレビもり' },
  { no: 17, name: 'ハネラ', types: ['むし', 'ひこう'], base: [60, 45, 50, 80, 70], catchRate: 45, growth: 'fast', desc: 'とうめいな はねを もつ おおがた こんちゅう。', area: 'コモレビもり' },
  { no: 18, name: 'ツノム', types: ['むし'], base: [40, 45, 40, 20, 35], catchRate: 255, growth: 'fast', evo: { to: 19, lv: 7 }, desc: 'ひたいに ちいさな つのが ある ようちゅう。', area: 'コモレビもり' },
  { no: 19, name: 'カブロ', types: ['むし'], base: [50, 35, 60, 25, 30], catchRate: 120, growth: 'fast', evo: { to: 20, lv: 10 }, desc: 'ひじょうに かたい こうかくを もつ。', area: 'コモレビもり' },
  { no: 20, name: 'ゴウツノ', types: ['むし', 'かくとう'], base: [65, 90, 70, 45, 75], catchRate: 45, growth: 'fast', desc: 'じぶんの たいじゅうの すうじゅうばいの いわを もちあげる。', area: 'コモレビもり' },
  { no: 21, name: 'ヌラビ', types: ['どく'], base: [35, 60, 44, 40, 55], catchRate: 255, evo: { to: 22, lv: 22 }, desc: 'しっちたいに せいそくする ちいさな へび。', area: 'ミドロしつげん' },
  { no: 22, name: 'ドクジャ', types: ['どく', 'じめん'], base: [60, 95, 69, 65, 80], catchRate: 90, desc: 'つちのなかに もぐり、えものを まちぶせする きょだい どくへび。', area: 'ミドロしつげん' },
  { no: 23, name: 'メバナ', types: ['くさ'], base: [45, 50, 55, 45, 30], catchRate: 255, evo: { to: 24, lv: 21 }, desc: 'あたまに はっぱを いちまいだけ はやしている。', area: 'コモレビもり' },
  { no: 24, name: 'ハナポ', types: ['くさ', 'どく'], base: [60, 65, 70, 85, 40], catchRate: 120, evo: { to: 25, lv: 36 }, desc: 'かふんに びりょうの どくを ふくむ。', area: '5ばんどうろ' },
  { no: 25, name: 'ラフラ', types: ['くさ', 'どく'], base: [75, 80, 85, 100, 50], catchRate: 45, desc: 'きょだいな はなを さかせ、あまい かおりで えものを さそう。', area: 'アストラかいどう' },
  { no: 26, name: 'バサミ', types: ['ひこう'], base: [40, 45, 35, 30, 55], catchRate: 255, evo: { to: 27, lv: 22 }, desc: 'くらい どうくつに たいりょうに せいそくする。', area: 'ツキカゲどうくつ' },
  { no: 27, name: 'ヤミバ', types: ['ひこう', 'どく'], base: [75, 80, 70, 45, 90], catchRate: 90, desc: 'ちょうおんぱで えものの いちを はあくする。', area: 'ツキカゲどうくつ' },
  { no: 28, name: 'コイワ', types: ['いわ'], base: [40, 80, 100, 30, 20], catchRate: 255, evo: { to: 29, lv: 25 }, desc: 'いしを もった ちいさな いわ。', area: '2ばんどうろ' },
  { no: 29, name: 'ガンコ', types: ['いわ', 'じめん'], base: [55, 95, 115, 45, 35], catchRate: 120, evo: { to: 30, lv: 36 }, desc: 'がんばんの なかを ゆっくり いどうする。', area: 'カゼナキとうげ' },
  { no: 30, name: 'イワドン', types: ['いわ', 'じめん'], base: [80, 110, 145, 55, 45], catchRate: 45, desc: 'きょだいな いわやまの ような すがた。ぼうぎょは トップクラス。', area: 'アストラかいどう' },
  { no: 31, name: 'コブシ', types: ['かくとう'], base: [45, 70, 45, 35, 55], catchRate: 180, evo: { to: 32, lv: 28 }, desc: 'こぶしの ような まえあしを もつ こがたの さる。', area: '2ばんどうろ' },
  { no: 32, name: 'ランカク', types: ['かくとう'], base: [70, 105, 70, 50, 90], catchRate: 45, desc: 'こぶしだけでなく けりわざも みにつけた ぶとうざる。', area: 'カゼナキとうげ' },
  { no: 33, name: 'ビリコ', types: ['でんき'], base: [35, 55, 35, 50, 90], catchRate: 190, evo: { to: 34, lv: 26 }, desc: 'ほほに でんきを たくわえる しょうどうぶつ。', area: '1ばんどうろ' },
  { no: 34, name: 'ライジ', types: ['でんき'], base: [60, 85, 55, 80, 110], catchRate: 75, desc: 'ぜんしんの けを さかだてて らいげきを はなつ。', area: '7ばんどうろ' },
  { no: 35, name: 'ネムラ', types: ['エスパー'], base: [40, 35, 30, 80, 45], catchRate: 190, evo: { to: 36, lv: 30 }, desc: 'つねに はんぶん ねむっている ような かおを している。', area: '7ばんどうろ' },
  { no: 36, name: 'ヨミラ', types: ['エスパー'], base: [60, 50, 45, 110, 85], catchRate: 75, desc: 'みらいを すうびょうだけ さきよみする のうりょくを もつ。', area: '7ばんどうろ' },
  { no: 37, name: 'ユララ', types: ['ゴースト'], base: [35, 35, 30, 70, 60], catchRate: 190, evo: { to: 38, lv: 28 }, desc: 'ぼちの しゅうへんを ただよう ちいさな れい。', area: 'ツキカゲどうくつ' },
  { no: 38, name: 'オンビ', types: ['ゴースト', 'どく'], base: [55, 60, 45, 95, 90], catchRate: 90, desc: 'くろい きりのような からだを もち、せいめいりょくを すいとる。', area: 'てんがいどう' },
  { no: 39, name: 'チビウオ', types: ['みず'], base: [20, 15, 25, 20, 50], catchRate: 255, evo: { to: 40, lv: 20 }, desc: 'ひじょうに よわい こざかな。', area: '4ばんどうろ' },
  { no: 40, name: 'ギョラン', types: ['みず'], base: [95, 110, 60, 50, 70], catchRate: 45, desc: 'しんかすると いってん きょだいな にくしょくぎょと なる。', area: 'ナギサシティ' },
  { no: 41, name: 'タマロ', types: ['みず'], base: [50, 45, 40, 45, 40], catchRate: 190, evo: { to: 42, lv: 25 }, desc: 'オタマジャクシの ような すがた。', area: '4ばんどうろ' },
  { no: 42, name: 'ケロド', types: ['みず', 'どく'], base: [80, 75, 60, 70, 55], catchRate: 90, desc: 'せなかから どくえきを ぶんぴつする きょだいガエル。', area: 'ミドロしつげん' },
  { no: 43, name: 'ユキラ', types: ['こおり'], base: [50, 45, 50, 45, 40], catchRate: 190, evo: { to: 44, lv: 30 }, desc: 'ゆきだまの ような しろい しょうどうぶつ。', area: 'シロガネゆきやま' },
  { no: 44, name: 'ヒョウガ', types: ['こおり'], base: [80, 90, 75, 65, 75], catchRate: 60, desc: 'つららの きばを もつ おおがたじゅう。ふぶきの よるに かつどうする。', area: 'シロガネゆきやま' },
  { no: 45, name: 'モグチ', types: ['じめん'], base: [30, 60, 40, 25, 60], catchRate: 255, evo: { to: 46, lv: 26 }, desc: 'ちちゅうに くらす ちいさな モンスター。', area: '3ばんどうろ' },
  { no: 46, name: 'ドリモ', types: ['じめん'], base: [50, 90, 55, 40, 95], catchRate: 90, desc: 'きょだいな つめを こうそく かいてんさせて じめんを ほる。', area: 'カゼナキとうげ' },
  { no: 47, name: 'ホノミ', types: ['ほのお'], base: [38, 45, 40, 60, 65], catchRate: 190, evo: { to: 48, lv: 30 }, desc: 'しっぽから あおじろい ひばなを だす こがたじゅう。', area: '5ばんどうろ' },
  { no: 48, name: 'キツエン', types: ['ほのお', 'エスパー'], base: [65, 70, 55, 100, 95], catchRate: 75, desc: 'げんかくを みせる ほのおを あやつる きつねがた。', area: '7ばんどうろ' },

  // ---------------------------------------------------------- 単独種
  { no: 49, name: 'ミャコ', types: ['ノーマル'], base: [55, 60, 50, 50, 85], catchRate: 150, desc: 'ひじょうに きまぐれな ねこがた モンスター。', area: 'ハジメむら' },
  { no: 50, name: 'ゴズラ', types: ['ノーマル'], base: [90, 95, 75, 40, 55], catchRate: 90, desc: 'きょだいな つのを もつ うしがた。とっしんりょくは ずばぬけている。', area: '6ばんどうろ' },
  { no: 51, name: 'カマギ', types: ['むし', 'ひこう'], base: [70, 110, 80, 55, 105], catchRate: 45, desc: 'かまのような りょううでを もつ おおがた こんちゅう。きしょうしゅ。', area: 'コモレビもり' },
  { no: 52, name: 'クラゲラ', types: ['みず', 'どく'], base: [80, 50, 45, 85, 60], catchRate: 90, desc: 'がいようを ただよう きょだいクラゲ。', area: 'ミドロしつげん' },
  { no: 53, name: 'ドロク', types: ['どく'], base: [85, 80, 50, 55, 25], catchRate: 90, desc: 'こうじょうあとなどに せいそくする ねんえきじょう モンスター。', area: 'クロガネシティ' },
  { no: 54, name: 'ユメン', types: ['エスパー'], base: [65, 50, 45, 95, 45], catchRate: 90, desc: 'にんげんが ねむるあいだに みる ゆめを たべる。', area: 'アマツシティ' },

  // ---------------------------------------------------------- 化石
  { no: 55, name: 'キバラ', types: ['いわ'], base: [50, 70, 80, 40, 35], catchRate: 45, growth: 'slow', evo: { to: 56, lv: 35 }, desc: 'ぜつめつした こだいの にくしょくじゅう。', area: 'きばの かせき' },
  { no: 56, name: 'ガンキバ', types: ['いわ', 'じめん'], base: [70, 105, 110, 50, 55], catchRate: 45, growth: 'slow', desc: 'せきかした きょだいな きばで がんばんを くだく。', area: 'しんか' },
  { no: 57, name: 'ハネセキ', types: ['いわ', 'ひこう'], base: [50, 65, 70, 55, 70], catchRate: 45, growth: 'slow', evo: { to: 58, lv: 35 }, desc: 'げんしてきな うもうを もつ こだいせいぶつ。', area: 'つばさの かせき' },
  { no: 58, name: 'ソラガン', types: ['いわ', 'ひこう'], base: [70, 90, 80, 70, 95], catchRate: 45, growth: 'slow', desc: 'すうせんまんねんまえの そらの ちょうてんに たっていた こだいよくりゅう。', area: 'しんか' },

  // ---------------------------------------------------------- ドラゴン
  { no: 59, name: 'リュコ', types: ['ドラゴン'], base: [41, 64, 45, 50, 50], catchRate: 45, growth: 'slow', evo: { to: 60, lv: 30 }, desc: 'みずうみの おくふかくに せいそくする めずらしい ようりゅう。', area: 'シロガネゆきやま' },
  { no: 60, name: 'ガリュウ', types: ['ドラゴン'], base: [61, 84, 65, 70, 70], catchRate: 45, growth: 'slow', evo: { to: 61, lv: 55 }, desc: 'ながい からだを つかい すいちゅうと ちじょうを いどうする。', area: 'アストラかいどう' },
  { no: 61, name: 'テンリュウ', types: ['ドラゴン', 'ひこう'], base: [91, 134, 95, 100, 80], catchRate: 45, growth: 'slow', desc: 'つうじょうの モンスターでは さいこうクラスの のうりょくを もつ てんくうりゅう。', area: 'てんがいどう' },

  // ---------------------------------------------------------- そのた
  { no: 62, name: 'カニチ', types: ['みず'], base: [30, 105, 90, 25, 50], catchRate: 225, evo: { to: 63, lv: 28 }, desc: 'かたほうの ハサミだけが おおきい こがた こうかくるい。', area: '4ばんどうろ' },
  { no: 63, name: 'ガニオ', types: ['みず', 'かくとう'], base: [55, 130, 115, 50, 55], catchRate: 60, desc: 'きょだいな りょうハサミで いわを くだく。', area: 'ナギサシティ' },
  { no: 64, name: 'ケムリ', types: ['むし', 'どく'], base: [40, 35, 30, 20, 50], catchRate: 255, growth: 'fast', evo: { to: 65, lv: 24 }, desc: 'どくせいの ある けを もつ けむし。', area: 'ミドロしつげん' },
  { no: 65, name: 'ドクガ', types: ['むし', 'どく'], base: [70, 65, 60, 90, 90], catchRate: 75, growth: 'fast', desc: 'むらさきいろの どくりんぷんを まきちらす きょだいが。', area: 'ミドロしつげん' },
  { no: 66, name: 'ノコマ', types: ['じめん'], base: [50, 60, 45, 35, 80], catchRate: 190, evo: { to: 67, lv: 30 }, desc: 'かんそうした こうやを はしる こがたの うま。', area: '5ばんどうろ' },
  { no: 67, name: 'バンバ', types: ['じめん'], base: [80, 95, 70, 50, 105], catchRate: 75, desc: 'じめんを けるだけで すなあらしを おこす おおがたうま。', area: '6ばんどうろ' },
  { no: 68, name: 'イナズ', types: ['でんき'], base: [65, 70, 60, 90, 130], catchRate: 30, desc: 'らいうんが はっせいした ばしょに とつぜん すがたを あらわす。', area: 'カゼナキとうげ' },
  { no: 69, name: 'ウミボ', types: ['みず'], base: [100, 60, 60, 75, 40], catchRate: 60, desc: 'しんかいに すむ まるい きょだいぎょ。めったに かいめんへ あがらない。', area: 'ナギサシティ' },
  { no: 70, name: 'シロネ', types: ['みず', 'こおり'], base: [85, 70, 80, 70, 60], catchRate: 75, desc: 'りゅうひょうの うえで せいかつする しろい かいじゅう。', area: 'シロガネゆきやま' },
  { no: 71, name: 'ココラ', types: ['エスパー'], base: [35, 25, 25, 75, 60], catchRate: 200, growth: 'slow', evo: { to: 72, lv: 22 }, desc: 'たしゃの かんじょうを ぼんやり かんじとる。', area: 'アマツいせき' },
  { no: 72, name: 'サトラン', types: ['エスパー'], base: [45, 35, 30, 95, 85], catchRate: 100, growth: 'slow', evo: { to: 73, lv: 40 }, desc: 'たしゃの かんがえていることを だんぺんてきに よむ。', area: 'アマツいせき' },
  { no: 73, name: 'ミコガ', types: ['エスパー'], base: [60, 50, 45, 135, 110], catchRate: 45, growth: 'slow', desc: 'ひじょうに たかい ちのうを もつ じんがた。ねんりきで いわを うかせる。', area: 'てんがいどう' },
  { no: 74, name: 'ツチバリ', types: ['じめん', 'どく'], base: [65, 90, 80, 45, 65], catchRate: 90, desc: 'きょだいな おばりを もつ サソリがた。すなちゅうに みを かくす。', area: '6ばんどうろ' },

  // ---------------------------------------------------------- 伝説・幻
  { no: 75, name: 'ソルガ', types: ['ほのお', 'ひこう'], base: [95, 110, 85, 110, 100], catchRate: 3, growth: 'slow', desc: 'たいようを しょうちょうする でんせつ。そらを よこぎると あさが おとずれる。', area: 'テンロウざん' },
  { no: 76, name: 'ルネア', types: ['こおり', 'エスパー'], base: [95, 90, 105, 115, 90], catchRate: 3, growth: 'slow', desc: 'つきを しょうちょうする でんせつ。みずうみを ひとばんで こおらせる。', area: 'つきかげこ' },
  { no: 77, name: 'アマツオ', types: ['ドラゴン', 'エスパー'], base: [100, 110, 90, 130, 105], catchRate: 3, growth: 'slow', desc: 'すべての モンスターは アマツオが おとした ひとつぶの せいめいから うまれた という。', area: 'てんがいどう' },
];

function build(raw: RawSpecies): Species {
  const total = raw.base.reduce((a, b) => a + b, 0);
  return {
    no: raw.no,
    name: raw.name,
    types: raw.types,
    base: {
      hp: raw.base[0],
      atk: raw.base[1],
      def: raw.base[2],
      spc: raw.base[3],
      spd: raw.base[4],
    },
    catchRate: raw.catchRate,
    baseExp: raw.baseExp ?? Math.max(20, Math.round(total / 4)),
    growth: raw.growth ?? 'medium',
    evo: raw.evo,
    desc: raw.desc,
    area: raw.area,
    learnset: raw.learnset ?? DEFAULT_LEARNSETS[raw.types[0]],
  };
}

export const SPECIES: Species[] = RAW.map(build);
export const SPECIES_BY_NO: Record<number, Species> = Object.fromEntries(
  SPECIES.map((s) => [s.no, s]),
);

export const DEX_TOTAL = 77;

export function getSpecies(no: number): Species {
  const s = SPECIES_BY_NO[no];
  if (!s) throw new Error(`しらない モンスター No.${no}`);
  return s;
}

/** 御三家の ずかんばんごう */
export const STARTERS = { grass: 1, fire: 4, water: 7 } as const;

/**
 * ライバル レンは しゅじんこうの 御三家に つよい タイプを えらぶ。
 * モクル(くさ) -> ヒノコ(ほのお) / ヒノコ -> ミズチ / ミズチ -> モクル
 */
export const RIVAL_COUNTER: Record<number, number> = { 1: 4, 4: 7, 7: 1 };
