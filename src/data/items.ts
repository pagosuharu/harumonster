/**
 * アイテムの データ。
 * なまえや ねだんを かえたいときは ここだけ なおせば OK です。
 */

export type ItemKind = 'ball' | 'heal' | 'cure' | 'revive' | 'key' | 'other';

export interface ItemData {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  desc: string;
  /** ball のとき: おおきいほど つかまえやすい */
  ballBonus?: number;
  /** heal のとき: かいふくする HP (999 = ぜんかい) */
  healHp?: number;
  /** cure のとき: なおす じょうたいいじょう */
  cures?: ('poison' | 'paralysis' | 'sleep' | 'burn' | 'freeze')[];
  /** せんとうちゅうに つかえるか */
  usableInBattle: boolean;
}

function it(d: ItemData): [string, ItemData] {
  return [d.id, d];
}

export const ITEMS: Record<string, ItemData> = Object.fromEntries([
  it({
    id: 'ball',
    name: 'ハルボール',
    kind: 'ball',
    price: 200,
    ballBonus: 1,
    desc: 'やせいの モンスターを つかまえる ための どうぐ。',
    usableInBattle: true,
  }),
  it({
    id: 'ball_super',
    name: 'ハルボールスーパー',
    kind: 'ball',
    price: 600,
    ballBonus: 1.5,
    desc: 'ハルボールより つかまえやすい。',
    usableInBattle: true,
  }),
  it({
    id: 'ball_hyper',
    name: 'ハルボールハイパー',
    kind: 'ball',
    price: 1200,
    ballBonus: 2,
    desc: 'さらに つかまえやすい ボール。',
    usableInBattle: true,
  }),
  it({
    id: 'ball_master',
    name: 'ハルボールマスター',
    kind: 'ball',
    price: 0,
    ballBonus: 255,
    desc: 'かならず つかまえられる ゆめの ボール。',
    usableInBattle: true,
  }),
  it({
    id: 'potion',
    name: 'きずぐすり',
    kind: 'heal',
    price: 300,
    healHp: 20,
    desc: 'HPを 20 かいふくする。',
    usableInBattle: true,
  }),
  it({
    id: 'super_potion',
    name: 'いいきずぐすり',
    kind: 'heal',
    price: 700,
    healHp: 50,
    desc: 'HPを 50 かいふくする。',
    usableInBattle: true,
  }),
  it({
    id: 'hyper_potion',
    name: 'すごいきずぐすり',
    kind: 'heal',
    price: 1200,
    healHp: 120,
    desc: 'HPを 120 かいふくする。',
    usableInBattle: true,
  }),
  it({
    id: 'full_restore',
    name: 'かいふくのくすり',
    kind: 'heal',
    price: 3000,
    healHp: 999,
    cures: ['poison', 'paralysis', 'sleep', 'burn', 'freeze'],
    desc: 'HPと じょうたいいじょうを すべて なおす。',
    usableInBattle: true,
  }),
  it({
    id: 'antidote',
    name: 'どくけし',
    kind: 'cure',
    price: 100,
    cures: ['poison'],
    desc: 'どくを なおす。',
    usableInBattle: true,
  }),
  it({
    id: 'paralyze_heal',
    name: 'まひなおし',
    kind: 'cure',
    price: 200,
    cures: ['paralysis'],
    desc: 'まひを なおす。',
    usableInBattle: true,
  }),
  it({
    id: 'awakening',
    name: 'ねむけざまし',
    kind: 'cure',
    price: 250,
    cures: ['sleep'],
    desc: 'ねむりを さます。',
    usableInBattle: true,
  }),
  it({
    id: 'burn_heal',
    name: 'やけどなおし',
    kind: 'cure',
    price: 250,
    cures: ['burn'],
    desc: 'やけどを なおす。',
    usableInBattle: true,
  }),
  it({
    id: 'ice_heal',
    name: 'こおりなおし',
    kind: 'cure',
    price: 250,
    cures: ['freeze'],
    desc: 'こおりを とかす。',
    usableInBattle: true,
  }),
  it({
    id: 'revive',
    name: 'げんきのかけら',
    kind: 'revive',
    price: 1500,
    desc: 'ひんしの モンスターを HPはんぶんで ふっかつさせる。',
    usableInBattle: true,
  }),
  it({
    id: 'max_revive',
    name: 'げんきのかたまり',
    kind: 'revive',
    price: 4000,
    desc: 'ひんしの モンスターを HPぜんかいで ふっかつさせる。',
    usableInBattle: true,
  }),
  it({
    id: 'fossil_fang',
    name: 'きばのかせき',
    kind: 'key',
    price: 0,
    desc: 'こだいモンスターの きばの かせき。',
    usableInBattle: false,
  }),
  it({
    id: 'fossil_wing',
    name: 'つばさのかせき',
    kind: 'key',
    price: 0,
    desc: 'こだいモンスターの つばさの かせき。',
    usableInBattle: false,
  }),
  it({
    id: 'dex',
    name: 'トーカイずかん',
    kind: 'key',
    price: 0,
    desc: 'であった モンスターが きろくされる ハイテクどうぐ。',
    usableInBattle: false,
  }),
]);

export function getItem(id: string): ItemData {
  const i = ITEMS[id];
  if (!i) throw new Error(`しらない どうぐ: ${id}`);
  return i;
}

export const BALL_IDS = ['ball', 'ball_super', 'ball_hyper', 'ball_master'];
