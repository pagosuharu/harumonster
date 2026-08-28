/**
 * セーブデータの かたち と バージョンアップ しょり。
 *
 * データを ふやしたいときは
 *   1. SAVE_VERSION を +1
 *   2. SaveData に こうもくを たす
 *   3. migrate() に「まえの バージョンから の うめかた」を たす
 * この 3つ だけで ふるい セーブデータも こわれません。
 */

import type { Dir } from '../types';

export const SAVE_VERSION = 1;
export const SAVE_SLOT = 'slot0';

/** てもち / BOX の モンスター (Phase 2 から つかいます) */
export interface StoredMonster {
  /** ずかんばんごう */
  speciesId: number;
  nickname?: string;
  level: number;
  exp: number;
  hp: number;
  /** 'poison' | 'paralysis' | 'sleep' | 'burn' | 'freeze' | null */
  status: string | null;
  /** ねむりの のこりターン */
  statusTurns?: number;
  moves: { id: string; pp: number }[];
  /** こたいごとの のうりょくの のび (Phase 3) */
  statExp?: number[];
}

/** でんどういりの きろく */
export interface HallOfFameRecord {
  /** きろくした ひづけ */
  date: number;
  party: { no: number; name: string; level: number }[];
}

export interface SaveData {
  version: number;
  savedAt: number;
  playTimeMs: number;

  player: {
    name: string;
    mapId: string;
    x: number;
    y: number;
    dir: Dir;
    money: number;
    starter: number | null;
    rivalStarter: number | null;
    /** ぜんめつしたときに もどる ばしょ */
    healMap: string;
    healX: number;
    healY: number;
  };

  flags: Record<string, boolean>;
  vars: Record<string, number>;

  party: StoredMonster[];
  box: StoredMonster[];

  /** アイテムID -> こすう */
  items: Record<string, number>;
  badges: string[];
  /** ずかんばんごう -> 'seen' | 'caught' */
  dex: Record<string, 'seen' | 'caught'>;
  defeatedTrainers: string[];
  hallOfFame: HallOfFameRecord[];
}

export function createNewSave(name = 'ハル'): SaveData {
  return {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    playTimeMs: 0,
    player: {
      name,
      mapId: 'player_house',
      x: 4,
      y: 4,
      dir: 'down',
      money: 3000,
      starter: null,
      rivalStarter: null,
      healMap: 'player_house',
      healX: 4,
      healY: 4,
    },
    flags: {},
    vars: {},
    party: [],
    box: [],
    items: {},
    badges: [],
    dex: {},
    defeatedTrainers: [],
    hallOfFame: [],
  };
}

/** よくわからない データを あんぜんに いまの かたちへ そろえる */
export function migrate(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<SaveData> & { version?: number };
  if (typeof data.version !== 'number') return null;

  // --- ここに バージョンごとの へんかんを たしていきます ---
  // if (data.version < 2) { ...v1 -> v2... ; data.version = 2; }

  const base = createNewSave();
  const merged: SaveData = {
    ...base,
    ...data,
    version: SAVE_VERSION,
    player: { ...base.player, ...(data.player ?? {}) },
    flags: { ...(data.flags ?? {}) },
    vars: { ...(data.vars ?? {}) },
    party: Array.isArray(data.party) ? data.party : [],
    box: Array.isArray(data.box) ? data.box : [],
    items: { ...(data.items ?? {}) },
    badges: Array.isArray(data.badges) ? data.badges : [],
    dex: { ...(data.dex ?? {}) },
    defeatedTrainers: Array.isArray(data.defeatedTrainers) ? data.defeatedTrainers : [],
    hallOfFame: Array.isArray(data.hallOfFame) ? data.hallOfFame : [],
    playTimeMs: typeof data.playTimeMs === 'number' ? data.playTimeMs : 0,
    savedAt: typeof data.savedAt === 'number' ? data.savedAt : Date.now(),
  };
  return merged;
}

/** 12:34 のような ひょうじ */
export function formatPlayTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
