/**
 * マップに たいする しつもん を まとめた ばしょ。
 * 「そこは とおれる？」「そこに ワープは ある？」など。
 */

import { tileOf } from '../data/tiles';
import type {
  Dir,
  FieldItemData,
  InteractData,
  MapData,
  NpcData,
  SignData,
  TileDef,
  WarpData,
} from '../types';

export function mapWidth(map: MapData): number {
  return map.layout.reduce((w, row) => Math.max(w, row.length), 0);
}

export function mapHeight(map: MapData): number {
  return map.layout.length;
}

export function charAt(map: MapData, x: number, y: number): string | null {
  if (y < 0 || y >= map.layout.length) return null;
  const row = map.layout[y];
  if (x < 0 || x >= row.length) return null;
  return row[x];
}

export function tileAt(map: MapData, x: number, y: number): TileDef | null {
  const ch = charAt(map, x, y);
  return ch === null ? null : tileOf(ch);
}

/** マップの もじすうが そろっているか しらべる (バグよぼう) */
export function validateMap(map: MapData): string[] {
  const problems: string[] = [];
  const w = map.layout[0]?.length ?? 0;
  map.layout.forEach((row, y) => {
    if (row.length !== w) {
      problems.push(`${map.id}: ${y}ぎょうめ の ながさが ${row.length} (ほかは ${w})`);
    }
  });
  for (const warp of map.warps ?? []) {
    if (tileAt(map, warp.x, warp.y) === null) {
      problems.push(`${map.id}: ワープ (${warp.x},${warp.y}) が マップの そとです`);
    }
  }
  for (const npc of map.npcs ?? []) {
    if (tileAt(map, npc.x, npc.y) === null) {
      problems.push(`${map.id}: NPC ${npc.id} (${npc.x},${npc.y}) が マップの そとです`);
    }
  }
  for (const it of map.interacts ?? []) {
    if (tileAt(map, it.x, it.y) === null) {
      problems.push(`${map.id}: しかけ (${it.x},${it.y}) が マップの そとです`);
    }
  }
  for (const it of map.items ?? []) {
    if (tileAt(map, it.x, it.y) === null) {
      problems.push(`${map.id}: どうぐ (${it.x},${it.y}) が マップの そとです`);
    }
  }
  for (const v of map.variants ?? []) {
    for (const t of v.tiles) {
      if (tileAt(map, t.x, t.y) === null) {
        problems.push(`${map.id}: variant (${t.x},${t.y}) が マップの そとです`);
      }
    }
  }
  return problems;
}

/** タイルだけを みた とおれるか はんてい (NPC は べつ) */
export function isTilePassable(map: MapData, x: number, y: number): boolean {
  const t = tileAt(map, x, y);
  if (!t) return false;
  return !t.solid;
}

export function isEncounterTile(map: MapData, x: number, y: number): boolean {
  return tileAt(map, x, y)?.encounter === true;
}

export function warpAt(map: MapData, x: number, y: number): WarpData | null {
  return (map.warps ?? []).find((w) => w.x === x && w.y === y) ?? null;
}

export function signAt(map: MapData, x: number, y: number): SignData | null {
  return (map.signs ?? []).find((s) => s.x === x && s.y === y) ?? null;
}

export function npcAt(npcs: NpcData[], x: number, y: number): NpcData | null {
  return npcs.find((n) => n.x === x && n.y === y) ?? null;
}

export function interactAt(map: MapData, x: number, y: number): InteractData | null {
  return (map.interacts ?? []).find((i) => i.x === x && i.y === y) ?? null;
}

export function fieldItemAt(map: MapData, x: number, y: number): FieldItemData | null {
  return (map.items ?? []).find((i) => i.x === x && i.y === y) ?? null;
}

/**
 * フラグに おうじて タイルを かきかえた マップを かえす。
 * (レバーを ひくと いわが どく、など)
 * もとの データは かえません。
 */
export function applyVariants(map: MapData, hasFlag: (flag: string) => boolean): MapData {
  const variants = map.variants ?? [];
  const active = variants.filter((v) => hasFlag(v.flag));
  if (active.length === 0) return map;
  const layout = map.layout.slice();
  for (const v of active) {
    for (const t of v.tiles) {
      const row = layout[t.y];
      if (row === undefined || t.x < 0 || t.x >= row.length) continue;
      layout[t.y] = row.slice(0, t.x) + t.ch + row.slice(t.x + 1);
    }
  }
  return { ...map, layout };
}

export const DIR_VECTOR: Record<Dir, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function stepFrom(x: number, y: number, dir: Dir): { x: number; y: number } {
  const v = DIR_VECTOR[dir];
  return { x: x + v.dx, y: y + v.dy };
}

export function oppositeDir(dir: Dir): Dir {
  return dir === 'up' ? 'down' : dir === 'down' ? 'up' : dir === 'left' ? 'right' : 'left';
}
