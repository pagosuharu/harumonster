/**
 * ダメージけいさん と つかまえやすさの けいさん。
 *
 * ランダムを つかう ぶぶんは rng を そとから わたせるので、
 * テストで けっかを かためられます。
 */

import { getSpecies } from '../data/monsters';
import type { MoveData, StatName } from '../data/moves';
import { typeEffectiveness } from '../data/types';
import type { StoredMonster } from '../save/SaveData';
import { maxHpOf, statsOf } from './monster';

// ------------------------------------------------------- のうりょくランク

/**
 * せんとうちゅうだけの のうりょくへんか。
 * -6 〜 +6 の「ランク」で かんりします (せんとうが おわると もとに もどる)。
 */
export interface StatStages {
  atk: number;
  def: number;
  spc: number;
  spd: number;
  acc: number;
}

export function emptyStages(): StatStages {
  return { atk: 0, def: 0, spc: 0, spd: 0, acc: 0 };
}

const STAGE_TABLE = [0.25, 0.28, 0.33, 0.4, 0.5, 0.66, 1, 1.5, 2, 2.5, 3, 3.5, 4];

export function stageMultiplier(stage: number): number {
  const i = Math.max(-6, Math.min(6, Math.round(stage))) + 6;
  return STAGE_TABLE[i];
}

export const STAT_LABEL: Record<StatName, string> = {
  atk: 'こうげき',
  def: 'ぼうぎょ',
  spc: 'とくしゅ',
  spd: 'すばやさ',
  acc: 'めいちゅうりつ',
};

/** ランクを かえて、じっさいに かわったか かえす */
export function applyStage(stages: StatStages, stat: StatName, delta: number): boolean {
  const before = stages[stat];
  stages[stat] = Math.max(-6, Math.min(6, before + delta));
  return stages[stat] !== before;
}

/** まひ を ふくめた じっさいの すばやさ */
export function effectiveSpeed(m: StoredMonster, stages: StatStages = emptyStages()): number {
  let spd = statsOf(m).spd * stageMultiplier(stages.spd);
  if (m.status === 'paralysis') spd = spd / 4;
  return spd;
}

export interface DamageResult {
  damage: number;
  effectiveness: number;
  critical: boolean;
}

export function calcDamage(
  attacker: StoredMonster,
  defender: StoredMonster,
  move: MoveData,
  rng: () => number = Math.random,
  attackerStages: StatStages = emptyStages(),
  defenderStages: StatStages = emptyStages(),
): DamageResult {
  const atkSp = getSpecies(attacker.speciesId);
  const defSp = getSpecies(defender.speciesId);
  const eff = typeEffectiveness(move.type, defSp.types);

  if (move.power <= 0 || eff === 0) {
    return { damage: 0, effectiveness: eff, critical: false };
  }

  const a = statsOf(attacker);
  const d = statsOf(defender);
  const special = move.kind === 'special';
  const attack = Math.floor(
    (special ? a.spc : a.atk) * stageMultiplier(special ? attackerStages.spc : attackerStages.atk),
  );
  let defense = Math.floor(
    (special ? d.spc : d.def) * stageMultiplier(special ? defenderStages.spc : defenderStages.def),
  );

  // やけどは ぶつりこうげきが はんぶんに なる
  let attackValue = Math.max(1, attack);
  if (attacker.status === 'burn' && move.kind === 'physical') {
    attackValue = Math.max(1, Math.floor(attackValue / 2));
  }
  defense = Math.max(1, defense);

  // きゅうしょ: すばやさが たかいほど でやすい
  const critChance = Math.min(0.25, a.spd / 512);
  const critical = rng() < critChance;
  const level = attacker.level * (critical ? 2 : 1);

  let dmg = Math.floor(
    Math.floor(Math.floor((2 * level) / 5 + 2) * move.power * attackValue) / defense / 50,
  );
  dmg += 2;

  // タイプいっち ボーナス
  if (atkSp.types.includes(move.type)) dmg = Math.floor(dmg * 1.5);
  dmg = Math.floor(dmg * eff);

  // ぶれ (85% 〜 100%)
  const variance = 0.85 + rng() * 0.15;
  dmg = Math.floor(dmg * variance);

  return { damage: Math.max(1, dmg), effectiveness: eff, critical };
}

export function moveHits(
  move: MoveData,
  attacker: StoredMonster,
  rng: () => number = Math.random,
  attackerStages: StatStages = emptyStages(),
): boolean {
  const acc = move.accuracy * stageMultiplier(attackerStages.acc);
  return rng() * 100 < acc;
}

/** ねむりの ターンすう を きめる */
export function sleepTurns(rng: () => number = Math.random): number {
  return 1 + Math.floor(rng() * 3); // 1〜3ターン
}

/**
 * うごけるか しらべる。
 * ねむりの カウントを へらしたり、こおりが とけたり するので、
 * m の なかみが かわることが あります。
 */
export function canAct(
  m: StoredMonster,
  rng: () => number = Math.random,
): { ok: boolean; message?: string } {
  const name = getSpecies(m.speciesId).name;

  if (m.status === 'sleep') {
    m.statusTurns = (m.statusTurns ?? 1) - 1;
    if (m.statusTurns <= 0) {
      m.status = null;
      m.statusTurns = undefined;
      return { ok: true, message: `${name}は めを さました！` };
    }
    return { ok: false, message: `${name}は ぐうぐう ねむっている！` };
  }

  if (m.status === 'freeze') {
    if (rng() < 0.2) {
      m.status = null;
      return { ok: true, message: `${name}の こおりが とけた！` };
    }
    return { ok: false, message: `${name}は こおって うごけない！` };
  }

  if (m.status === 'paralysis' && rng() < 0.25) {
    return { ok: false, message: `${name}は からだが しびれて うごけない！` };
  }

  return { ok: true };
}

/** ターンの おわりの スリップダメージ */
export function endOfTurnDamage(m: StoredMonster): { damage: number; message: string } | null {
  const name = getSpecies(m.speciesId).name;
  if (m.status === 'poison') {
    return { damage: Math.max(1, Math.floor(maxHpOf(m) / 16)), message: `${name}は どくで きずついた！` };
  }
  if (m.status === 'burn') {
    return { damage: Math.max(1, Math.floor(maxHpOf(m) / 16)), message: `${name}は やけどで きずついた！` };
  }
  return null;
}

// ---------------------------------------------------------------- ほかく

export interface CatchResult {
  caught: boolean;
  /** ボールが ゆれた かいすう (0〜3) */
  shakes: number;
}

const STATUS_BONUS: Record<string, number> = {
  sleep: 2,
  freeze: 2,
  paralysis: 1.5,
  poison: 1.5,
  burn: 1.5,
};

/**
 * つかまえられるか はんてい。
 *  ・HP が すくないほど つかまりやすい
 *  ・じょうたいいじょうだと つかまりやすい
 *  ・ボールが いいほど つかまりやすい
 */
export function attemptCatch(
  target: StoredMonster,
  ballBonus: number,
  rng: () => number = Math.random,
): CatchResult {
  const sp = getSpecies(target.speciesId);
  const max = maxHpOf(target);
  const hp = Math.max(1, target.hp);
  const statusMult = target.status ? (STATUS_BONUS[target.status] ?? 1) : 1;

  if (ballBonus >= 255) return { caught: true, shakes: 3 };

  const a =
    (((3 * max - 2 * hp) * sp.catchRate * ballBonus) / (3 * max)) * statusMult;

  if (a >= 255) return { caught: true, shakes: 3 };

  const b = 65536 / Math.pow(255 / a, 0.1875);
  let shakes = 0;
  for (let i = 0; i < 4; i++) {
    if (rng() * 65536 >= b) {
      return { caught: false, shakes };
    }
    if (i < 3) shakes++;
  }
  return { caught: true, shakes: 3 };
}

/** にげられるか (むかしの けいさんしき に ちかい) */
export function canFlee(
  self: StoredMonster,
  enemy: StoredMonster,
  attempts: number,
  rng: () => number = Math.random,
): boolean {
  const s = statsOf(self).spd;
  const e = statsOf(enemy).spd;
  if (s > e) return true;
  const odds = (Math.floor((s * 32) / Math.max(1, Math.floor(e / 4))) + 30 * attempts) % 256;
  return rng() * 256 < odds;
}
