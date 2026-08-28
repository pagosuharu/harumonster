/**
 * つかう がぞうの いちらん。
 *
 * あたらしい じんぶつを ふやすときは
 *   public/assets/trainers/ に 128x16 の PNG をおく
 *   → ここの PEOPLE に なまえを たす
 * だけです。
 */

import { TILE } from './constants';
import { recolorImage } from './palette';

/** ひとの スプライトシート (16x16 が よこに 8まい) */
export const PEOPLE = [
  'player',
  'rival_ren',
  'prof_haru',
  'mom',
  'villager_a',
  'villager_b',
  'boy',
  'girl',
  'amatsuo',
] as const;

export type PersonKey = (typeof PEOPLE)[number];

/** モンスターの ドットえの おおきさ */
export const MONSTER_SIZE = 32;
export const MONSTER_COUNT = 77;

export interface SheetInfo {
  key: string;
  url: string;
  frameWidth: number;
  frameHeight: number;
}

/** base は vite の import.meta.env.BASE_URL (GitHub Pages たいさく) */
export function assetList(base: string): SheetInfo[] {
  const list: SheetInfo[] = [
    {
      key: 'tiles',
      url: `${base}assets/tiles/tileset.png`,
      frameWidth: TILE,
      frameHeight: TILE,
    },
  ];
  for (const p of PEOPLE) {
    list.push({
      key: `p_${p}`,
      url: `${base}assets/trainers/${p}.png`,
      frameWidth: TILE,
      frameHeight: TILE,
    });
  }
  list.push({
    key: 'ball',
    url: `${base}assets/ui/ball.png`,
    frameWidth: TILE,
    frameHeight: TILE,
  });
  // モンスター (32x32)。No.1 は m_1、No.77 は m_77 という なまえに なります。
  for (let no = 1; no <= MONSTER_COUNT; no++) {
    list.push({
      key: `m_${no}`,
      url: `${base}assets/monsters/monster_${String(no).padStart(3, '0')}.png`,
      frameWidth: MONSTER_SIZE,
      frameHeight: MONSTER_SIZE,
    });
  }
  return list;
}

export interface PreparedAsset extends SheetInfo {
  dataUrl: string;
}

/**
 * ぜんぶの がぞうを よみこみ、テーマの いろに ぬりかえてから かえす。
 * Phaser を はじめる まえに 1かいだけ よびます。
 */
export async function prepareAssets(
  base: string,
  onProgress?: (done: number, total: number) => void,
): Promise<PreparedAsset[]> {
  const list = assetList(base);
  const out: PreparedAsset[] = new Array(list.length);
  let done = 0;
  let next = 0;

  // ぜんぶ いちどに よみこむと iPhone では おもいので、
  // 6まいずつ じゅんばんに しょりします。
  const CONCURRENCY = 6;

  async function worker(): Promise<void> {
    for (;;) {
      const index = next++;
      if (index >= list.length) return;
      const info = list[index];
      try {
        out[index] = { ...info, dataUrl: await recolorImage(info.url) };
      } catch (e) {
        console.warn('がぞうを よみこめませんでした:', info.url, e);
        out[index] = { ...info, dataUrl: info.url };
      }
      done++;
      onProgress?.(done, list.length);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return out;
}

/** ひとの スプライトの フレームばんごう */
export const PERSON_FRAMES = {
  down: 0,
  up: 2,
  left: 4,
  right: 6,
} as const;
