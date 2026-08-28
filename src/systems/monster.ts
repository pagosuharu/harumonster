/**
 * モンスター 1ぴきの けいさん。
 *
 * のうりょくは 5つ: HP / こうげき / ぼうぎょ / とくしゅ / すばやさ
 * (むかしの RPG らしく「とくこう」と「とくぼう」は わけません)
 */

import { getSpecies, type GrowthRate, type Species } from '../data/monsters';
import { getMove } from '../data/moves';
import { MAX_LEVEL } from '../game/constants';
import type { StoredMonster } from '../save/SaveData';

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spc: number;
  spd: number;
}

/** レベル n に なるまでに ひつような そうけいけんち */
export function expForLevel(level: number, growth: GrowthRate): number {
  const n = Math.max(1, Math.min(MAX_LEVEL, level));
  const cube = n * n * n;
  if (growth === 'fast') return Math.floor(0.8 * cube);
  if (growth === 'slow') return Math.floor(1.25 * cube);
  return cube;
}

/** そうけいけんちから レベルを もとめる */
export function levelFromExp(exp: number, growth: GrowthRate): number {
  let lv = 1;
  while (lv < MAX_LEVEL && exp >= expForLevel(lv + 1, growth)) lv++;
  return lv;
}

/** レベルアップまでの のこり けいけんち */
export function expToNextLevel(m: StoredMonster): number {
  const sp = getSpecies(m.speciesId);
  if (m.level >= MAX_LEVEL) return 0;
  return Math.max(0, expForLevel(m.level + 1, sp.growth) - m.exp);
}

export function calcStats(species: Species, level: number): Stats {
  const b = species.base;
  const f = (base: number) => Math.floor((base * 2 * level) / 100) + 5;
  return {
    hp: Math.floor((b.hp * 2 * level) / 100) + level + 10,
    atk: f(b.atk),
    def: f(b.def),
    spc: f(b.spc),
    spd: f(b.spd),
  };
}

export function statsOf(m: StoredMonster): Stats {
  return calcStats(getSpecies(m.speciesId), m.level);
}

export function maxHpOf(m: StoredMonster): number {
  return statsOf(m).hp;
}

export function nameOf(m: StoredMonster): string {
  return m.nickname ?? getSpecies(m.speciesId).name;
}

export function isFainted(m: StoredMonster): boolean {
  return m.hp <= 0;
}

/** そのレベルまでに おぼえる わざ (さいご の 4つ) */
export function movesAtLevel(species: Species, level: number): string[] {
  const learned = species.learnset.filter(([lv]) => lv <= level).map(([, id]) => id);
  const unique = [...new Set(learned)];
  return unique.slice(-4);
}

/** レベルアップで あたらしく おぼえる わざ */
export function movesLearnedAt(species: Species, level: number): string[] {
  return species.learnset.filter(([lv]) => lv === level).map(([, id]) => id);
}

export function createMonster(no: number, level: number, nickname?: string): StoredMonster {
  const sp = getSpecies(no);
  const stats = calcStats(sp, level);
  const moves = movesAtLevel(sp, level).map((id) => ({ id, pp: getMove(id).pp }));
  if (moves.length === 0) moves.push({ id: sp.learnset[0][1], pp: getMove(sp.learnset[0][1]).pp });
  return {
    speciesId: no,
    nickname,
    level,
    exp: expForLevel(level, sp.growth),
    hp: stats.hp,
    status: null,
    moves,
  };
}

export function healFull(m: StoredMonster): void {
  m.hp = maxHpOf(m);
  m.status = null;
  for (const mv of m.moves) mv.pp = getMove(mv.id).pp;
}

/** たおした ときに もらえる けいけんち */
export function expGain(defeated: StoredMonster, isTrainer: boolean): number {
  const sp = getSpecies(defeated.speciesId);
  const base = Math.floor((sp.baseExp * defeated.level) / 7);
  return Math.max(1, isTrainer ? Math.floor(base * 1.5) : base);
}

/**
 * けいけんちを あたえて、あがった レベルの はいれつを かえす。
 * HP の さいだいちが ふえたぶんは そのまま HP にも たします。
 */
export function giveExp(m: StoredMonster, amount: number): number[] {
  const sp = getSpecies(m.speciesId);
  const levelsGained: number[] = [];
  if (m.level >= MAX_LEVEL) return levelsGained;
  const beforeMax = maxHpOf(m);
  m.exp += amount;
  const capped = expForLevel(MAX_LEVEL, sp.growth);
  if (m.exp > capped) m.exp = capped;
  const newLevel = levelFromExp(m.exp, sp.growth);
  while (m.level < newLevel) {
    m.level++;
    levelsGained.push(m.level);
  }
  if (levelsGained.length > 0) {
    const afterMax = maxHpOf(m);
    m.hp = Math.min(afterMax, m.hp + (afterMax - beforeMax));
  }
  return levelsGained;
}

/** わざを おぼえる。4つ うまっていたら false */
export function tryLearnMove(m: StoredMonster, moveId: string): boolean {
  if (m.moves.some((x) => x.id === moveId)) return false;
  if (m.moves.length >= 4) return false;
  m.moves.push({ id: moveId, pp: getMove(moveId).pp });
  return true;
}

/**
 * しんかできるか しらべる。
 * item を わたすと 「とくべつな どうぐ」による しんかも はんていします。
 */
export function evolutionTarget(m: StoredMonster, item?: string): number | null {
  const sp = getSpecies(m.speciesId);
  if (!sp.evo) return null;
  if (sp.evo.item) {
    return item && item === sp.evo.item ? sp.evo.to : null;
  }
  if (sp.evo.lv !== undefined && m.level >= sp.evo.lv) return sp.evo.to;
  return null;
}

/**
 * しんかさせる。
 * HP の さいだいちが ふえたぶんは いまの HP にも たします。
 * しんかさきで あたらしく おぼえる わざが あれば (あきがあれば) おぼえます。
 */
export function evolveMonster(m: StoredMonster, toNo: number): string[] {
  const beforeMax = maxHpOf(m);
  m.speciesId = toNo;
  const afterMax = maxHpOf(m);
  m.hp = Math.min(afterMax, Math.max(1, m.hp + (afterMax - beforeMax)));

  const sp = getSpecies(toNo);
  const learned: string[] = [];
  for (const id of movesAtLevel(sp, m.level)) {
    if (m.moves.some((x) => x.id === id)) continue;
    if (m.moves.length >= 4) break;
    m.moves.push({ id, pp: getMove(id).pp });
    learned.push(id);
  }
  return learned;
}

/** わざを いれかえる */
export function replaceMove(m: StoredMonster, slot: number, moveId: string): void {
  if (slot < 0 || slot >= m.moves.length) return;
  m.moves[slot] = { id: moveId, pp: getMove(moveId).pp };
}
