/**
 * くさむらに でる モンスターの ひょう。
 *
 * rate は でやすさ。ぜんぶ たして 100 に なるように してください。
 * min/max は レベルの はんい。
 *
 * ここを かきかえるだけで、そのエリアに でる モンスターが かわります。
 */

export interface EncounterEntry {
  /** ずかんばんごう */
  no: number;
  rate: number;
  min: number;
  max: number;
}

export interface EncounterTable {
  /** 1ぽ あるくたびに エンカウントする かくりつ (%) */
  chance: number;
  entries: EncounterEntry[];
}

export const ENCOUNTERS: Record<string, EncounterTable> = {
  route1: {
    chance: 12,
    entries: [
      { no: 13, rate: 40, min: 2, max: 4 }, // コロチ
      { no: 10, rate: 35, min: 2, max: 4 }, // ピルル
      { no: 33, rate: 15, min: 3, max: 5 }, // ビリコ
      { no: 49, rate: 8, min: 3, max: 5 }, // ミャコ
      { no: 15, rate: 2, min: 3, max: 4 }, // ムシコ
    ],
  },

  komorebi_forest: {
    chance: 14,
    entries: [
      { no: 15, rate: 40, min: 4, max: 6 }, // ムシコ
      { no: 18, rate: 30, min: 4, max: 6 }, // ツノム
      { no: 23, rate: 20, min: 5, max: 7 }, // メバナ
      { no: 51, rate: 5, min: 6, max: 8 }, // カマギ
      { no: 10, rate: 5, min: 5, max: 7 }, // ピルル
    ],
  },

  route2: {
    chance: 14,
    entries: [
      { no: 28, rate: 30, min: 7, max: 10 }, // コイワ
      { no: 31, rate: 25, min: 7, max: 10 }, // コブシ
      { no: 10, rate: 20, min: 7, max: 9 }, // ピルル
      { no: 13, rate: 15, min: 7, max: 9 }, // コロチ
      { no: 45, rate: 8, min: 8, max: 10 }, // モグチ
      { no: 50, rate: 2, min: 9, max: 11 }, // ゴズラ
    ],
  },

  route3: {
    chance: 14,
    entries: [
      { no: 45, rate: 30, min: 10, max: 13 }, // モグチ
      { no: 21, rate: 25, min: 10, max: 13 }, // ヌラビ
      { no: 26, rate: 20, min: 10, max: 12 }, // バサミ
      { no: 28, rate: 15, min: 11, max: 13 }, // コイワ
      { no: 13, rate: 10, min: 10, max: 12 }, // コロチ
    ],
  },

  tsukikage_cave: {
    chance: 11,
    entries: [
      { no: 26, rate: 45, min: 12, max: 15 }, // バサミ
      { no: 28, rate: 25, min: 12, max: 15 }, // コイワ
      { no: 45, rate: 20, min: 12, max: 15 }, // モグチ
      { no: 37, rate: 8, min: 13, max: 16 }, // ユララ
      { no: 31, rate: 2, min: 14, max: 16 }, // コブシ
    ],
  },

  route4: {
    chance: 14,
    entries: [
      { no: 62, rate: 35, min: 14, max: 17 }, // カニチ
      { no: 39, rate: 25, min: 13, max: 16 }, // チビウオ
      { no: 41, rate: 20, min: 14, max: 17 }, // タマロ
      { no: 10, rate: 15, min: 14, max: 16 }, // ピルル
      { no: 52, rate: 5, min: 15, max: 18 }, // クラゲラ
    ],
  },

  route5: {
    chance: 14,
    entries: [
      { no: 66, rate: 30, min: 18, max: 21 }, // ノコマ
      { no: 47, rate: 25, min: 18, max: 21 }, // ホノミ
      { no: 33, rate: 20, min: 18, max: 20 }, // ビリコ
      { no: 13, rate: 15, min: 17, max: 20 }, // コロチ
      { no: 49, rate: 10, min: 18, max: 21 }, // ミャコ
    ],
  },

  midoro_swamp: {
    chance: 15,
    entries: [
      { no: 21, rate: 28, min: 21, max: 24 }, // ヌラビ
      { no: 41, rate: 22, min: 21, max: 24 }, // タマロ
      { no: 64, rate: 20, min: 21, max: 24 }, // ケムリ
      { no: 52, rate: 13, min: 22, max: 25 }, // クラゲラ
      { no: 42, rate: 9, min: 24, max: 26 }, // ケロド
      { no: 53, rate: 8, min: 23, max: 26 }, // ドロク
    ],
  },

  route6: {
    chance: 14,
    entries: [
      { no: 66, rate: 30, min: 25, max: 28 }, // ノコマ
      { no: 74, rate: 25, min: 25, max: 28 }, // ツチバリ
      { no: 50, rate: 20, min: 26, max: 29 }, // ゴズラ
      { no: 45, rate: 15, min: 25, max: 28 }, // モグチ
      { no: 14, rate: 10, min: 25, max: 28 }, // ガジロ
    ],
  },

  kazenaki_pass: {
    chance: 15,
    entries: [
      { no: 26, rate: 30, min: 28, max: 31 }, // バサミ
      { no: 29, rate: 25, min: 28, max: 31 }, // ガンコ
      { no: 31, rate: 20, min: 28, max: 31 }, // コブシ
      { no: 32, rate: 15, min: 30, max: 33 }, // ランカク
      { no: 46, rate: 8, min: 29, max: 32 }, // ドリモ
      { no: 68, rate: 2, min: 30, max: 33 }, // イナズ (きしょう)
    ],
  },

  shirogane_mountain: {
    chance: 16,
    entries: [
      { no: 43, rate: 35, min: 31, max: 34 }, // ユキラ
      { no: 70, rate: 25, min: 31, max: 34 }, // シロネ
      { no: 37, rate: 20, min: 31, max: 34 }, // ユララ
      { no: 44, rate: 12, min: 33, max: 36 }, // ヒョウガ
      { no: 26, rate: 7, min: 30, max: 33 }, // バサミ
      { no: 59, rate: 1, min: 32, max: 35 }, // リュコ (ごくまれ)
    ],
  },

  route7: {
    chance: 14,
    entries: [
      { no: 34, rate: 25, min: 33, max: 36 }, // ライジ
      { no: 47, rate: 25, min: 33, max: 36 }, // ホノミ
      { no: 35, rate: 20, min: 33, max: 36 }, // ネムラ
      { no: 36, rate: 15, min: 35, max: 38 }, // ヨミラ
      { no: 48, rate: 10, min: 35, max: 38 }, // キツエン
      { no: 51, rate: 5, min: 35, max: 38 }, // カマギ
    ],
  },

  amatsu_ruins: {
    chance: 12,
    entries: [
      { no: 71, rate: 35, min: 36, max: 39 }, // ココラ
      { no: 54, rate: 25, min: 36, max: 39 }, // ユメン
      { no: 37, rate: 20, min: 36, max: 39 }, // ユララ
      { no: 72, rate: 15, min: 38, max: 41 }, // サトラン
      { no: 38, rate: 5, min: 38, max: 41 }, // オンビ
    ],
  },

  tenrou_mountain: {
    chance: 13,
    entries: [
      { no: 47, rate: 30, min: 40, max: 44 }, // ホノミ
      { no: 48, rate: 25, min: 42, max: 46 }, // キツエン
      { no: 29, rate: 20, min: 41, max: 45 }, // ガンコ
      { no: 46, rate: 15, min: 41, max: 45 }, // ドリモ
      { no: 30, rate: 10, min: 43, max: 47 }, // イワドン
    ],
  },

  tsukikage_lake: {
    chance: 13,
    entries: [
      { no: 43, rate: 30, min: 40, max: 44 }, // ユキラ
      { no: 70, rate: 25, min: 41, max: 45 }, // シロネ
      { no: 44, rate: 20, min: 42, max: 46 }, // ヒョウガ
      { no: 37, rate: 15, min: 41, max: 45 }, // ユララ
      { no: 38, rate: 10, min: 43, max: 47 }, // オンビ
    ],
  },

  astra_road: {
    chance: 13,
    entries: [
      { no: 27, rate: 20, min: 44, max: 48 }, // ヤミバ
      { no: 32, rate: 18, min: 44, max: 48 }, // ランカク
      { no: 20, rate: 15, min: 44, max: 48 }, // ゴウツノ
      { no: 22, rate: 15, min: 45, max: 49 }, // ドクジャ
      { no: 44, rate: 12, min: 45, max: 49 }, // ヒョウガ
      { no: 25, rate: 10, min: 45, max: 49 }, // ラフラ
      { no: 60, rate: 6, min: 46, max: 50 }, // ガリュウ
      { no: 61, rate: 4, min: 50, max: 54 }, // テンリュウ
    ],
  },

  /** クリアごの ダンジョン。レベルが たかい */
  tengai_dou: {
    chance: 12,
    entries: [
      { no: 44, rate: 20, min: 52, max: 56 }, // ヒョウガ
      { no: 48, rate: 18, min: 52, max: 56 }, // キツエン
      { no: 38, rate: 16, min: 52, max: 56 }, // オンビ
      { no: 30, rate: 15, min: 53, max: 57 }, // イワドン
      { no: 73, rate: 12, min: 54, max: 58 }, // ミコガ
      { no: 69, rate: 10, min: 52, max: 56 }, // ウミボ
      { no: 61, rate: 9, min: 55, max: 60 }, // テンリュウ
    ],
  },
};

export function getEncounterTable(id: string | undefined): EncounterTable | null {
  if (!id) return null;
  return ENCOUNTERS[id] ?? null;
}

/** ひょうから 1ぴき えらぶ */
export function rollEncounter(
  table: EncounterTable,
  rng: () => number = Math.random,
): { no: number; level: number } | null {
  const total = table.entries.reduce((n, e) => n + e.rate, 0);
  if (total <= 0) return null;
  let roll = rng() * total;
  for (const e of table.entries) {
    roll -= e.rate;
    if (roll <= 0) {
      const level = e.min + Math.floor(rng() * (e.max - e.min + 1));
      return { no: e.no, level };
    }
  }
  const last = table.entries[table.entries.length - 1];
  return { no: last.no, level: last.min };
}
