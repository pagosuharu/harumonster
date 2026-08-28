/**
 * ユニットテスト。 npm run test で じっこうできます。
 * ここが とおっていれば、データの かきまちがいは たいてい ふせげます。
 */

import { describe, expect, it } from 'vitest';

import { MAPS, getMap } from '../src/data/maps';
import {
  isTilePassable,
  mapHeight,
  mapWidth,
  signAt,
  stepFrom,
  oppositeDir,
  validateMap,
  warpAt,
} from '../src/systems/MapSystem';
import { paginate, wrapText } from '../src/ui/text';
import { createNewSave, migrate, SAVE_VERSION, formatPlayTime } from '../src/save/SaveData';
import { parsePattern, noteToFreq, trackLoopLength } from '../src/audio/AudioManager';
import { TRACKS } from '../src/audio/tracks';
import { TILES } from '../src/data/tiles';

describe('マップデータ', () => {
  it('すべての マップに かきまちがいが ない', () => {
    for (const map of Object.values(MAPS)) {
      expect(validateMap(map)).toEqual([]);
    }
  });

  it('つかっている もじが ぜんぶ tiles.ts に ある', () => {
    for (const map of Object.values(MAPS)) {
      for (const row of map.layout) {
        for (const ch of row) {
          expect(TILES[ch], `${map.id} の もじ "${ch}"`).toBeDefined();
        }
      }
    }
  });

  it('ワープの いきさきが そんざいし、とおれる ばしょ である', () => {
    for (const map of Object.values(MAPS)) {
      for (const w of map.warps ?? []) {
        const dest = getMap(w.toMap);
        expect(isTilePassable(dest, w.toX, w.toY), `${map.id} -> ${w.toMap}`).toBe(true);
      }
    }
  });

  it('NPC は とおれる マスに たっている', () => {
    for (const map of Object.values(MAPS)) {
      for (const npc of map.npcs ?? []) {
        expect(isTilePassable(map, npc.x, npc.y), `${map.id}/${npc.id}`).toBe(true);
      }
    }
  });

  it('かんばんは とおれない マスに ある', () => {
    for (const map of Object.values(MAPS)) {
      for (const s of map.signs ?? []) {
        expect(signAt(map, s.x, s.y)).not.toBeNull();
      }
    }
  });

  it('ハジメむらの おおきさ', () => {
    const v = getMap('hajime_village');
    expect(mapWidth(v)).toBe(20);
    expect(mapHeight(v)).toBe(18);
  });

  it('いえの ドアから むらへ でられる', () => {
    const house = getMap('player_house');
    const w = warpAt(house, 4, 7);
    expect(w?.toMap).toBe('hajime_village');
  });

  it('き は とおれない / みちは とおれる', () => {
    const v = getMap('hajime_village');
    expect(isTilePassable(v, 0, 0)).toBe(false);
    expect(isTilePassable(v, 8, 8)).toBe(true);
  });
});

describe('ほうこう', () => {
  it('1マスすすむ', () => {
    expect(stepFrom(3, 3, 'up')).toEqual({ x: 3, y: 2 });
    expect(stepFrom(3, 3, 'down')).toEqual({ x: 3, y: 4 });
    expect(stepFrom(3, 3, 'left')).toEqual({ x: 2, y: 3 });
    expect(stepFrom(3, 3, 'right')).toEqual({ x: 4, y: 3 });
  });

  it('はんたいの むき', () => {
    expect(oppositeDir('up')).toBe('down');
    expect(oppositeDir('left')).toBe('right');
  });
});

describe('もじの おりかえし', () => {
  it('きめた もじすうで おりかえす', () => {
    const lines = wrapText('あ'.repeat(40), 18);
    expect(lines[0].length).toBeLessThanOrEqual(19);
    expect(lines.join('').length).toBe(40);
  });

  it('ぎょうあたまに 「、」が こない', () => {
    const lines = wrapText('あ'.repeat(18) + '、' + 'い'.repeat(5), 18);
    for (const l of lines) {
      expect(l.startsWith('、')).toBe(false);
    }
  });

  it('1ページ 2ぎょうに わかれる', () => {
    const pages = paginate(['あ'.repeat(80)], 18, 2);
    expect(pages.length).toBe(3);
    expect(pages[0].length).toBe(2);
  });

  it('からの はいれつでも こわれない', () => {
    expect(paginate([]).length).toBe(1);
  });
});

describe('セーブデータ', () => {
  it('あたらしい データは いまの バージョン', () => {
    expect(createNewSave().version).toBe(SAVE_VERSION);
  });

  it('こわれた データは null', () => {
    expect(migrate(null)).toBeNull();
    expect(migrate('こんにちは')).toBeNull();
    expect(migrate({})).toBeNull();
  });

  it('ふるい データも たりない こうもくが うまる', () => {
    const old = { version: 1, player: { name: 'レン', x: 2, y: 3 } };
    const m = migrate(old);
    expect(m).not.toBeNull();
    expect(m!.player.name).toBe('レン');
    expect(m!.player.mapId).toBe('player_house');
    expect(m!.party).toEqual([]);
    expect(m!.version).toBe(SAVE_VERSION);
  });

  it('JSON に して もどしても おなじ', () => {
    const s = createNewSave('ハル');
    s.flags.met_professor = true;
    s.player.money = 1234;
    const back = migrate(JSON.parse(JSON.stringify(s)));
    expect(back!.flags.met_professor).toBe(true);
    expect(back!.player.money).toBe(1234);
  });

  it('プレイじかんの ひょうじ', () => {
    expect(formatPlayTime(0)).toBe('0:00');
    expect(formatPlayTime(3_600_000)).toBe('1:00');
    expect(formatPlayTime(3_660_000)).toBe('1:01');
  });
});

describe('おんがくデータ', () => {
  it('おとの たかさに かえられる', () => {
    expect(noteToFreq('A4')).toBeCloseTo(440, 1);
    expect(noteToFreq('A5')).toBeCloseTo(880, 1);
    expect(noteToFreq('-')).toBeNull();
  });

  it('パターンを よみとれる', () => {
    const { events, length } = parsePattern('C4:4 -:2 E4:2');
    expect(events.length).toBe(3);
    expect(length).toBe(8);
    expect(events[1].freq).toBeNull();
    expect(events[2].at).toBe(6);
  });

  it('すべての きょくが 1しょうせつ いじょう ある', () => {
    for (const [name, track] of Object.entries(TRACKS)) {
      expect(trackLoopLength(track), name).toBeGreaterThan(0);
      expect(track.bpm, name).toBeGreaterThan(0);
    }
  });
});

// ============================================================ Phase 2

import { SPECIES, SPECIES_BY_NO, DEX_TOTAL, getSpecies, RIVAL_COUNTER } from '../src/data/monsters';
import { MOVES, getMove, DEFAULT_LEARNSETS } from '../src/data/moves';
import { TYPES, typeEffectiveness, effectivenessAgainst } from '../src/data/types';
import { ENCOUNTERS, rollEncounter } from '../src/data/encounters';
import { ITEMS } from '../src/data/items';
import { TRAINERS } from '../src/data/trainers';
import {
  calcStats,
  createMonster,
  expForLevel,
  levelFromExp,
  giveExp,
  healFull,
  maxHpOf,
  movesAtLevel,
  expGain,
  evolutionTarget,
} from '../src/systems/monster';
import { attemptCatch, calcDamage, canFlee } from '../src/systems/battleMath';

describe('ずかんデータ', () => {
  it('77ひき ちょうど ある', () => {
    expect(SPECIES.length).toBe(DEX_TOTAL);
  });

  it('ばんごうが 1〜77 で かぶっていない', () => {
    const nos = SPECIES.map((s) => s.no).sort((a, b) => a - b);
    expect(nos).toEqual(Array.from({ length: DEX_TOTAL }, (_, i) => i + 1));
  });

  it('なまえが かぶっていない', () => {
    expect(new Set(SPECIES.map((s) => s.name)).size).toBe(DEX_TOTAL);
  });

  it('タイプが ぜんぶ 15しゅるいの なかに ある', () => {
    for (const s of SPECIES) {
      expect(s.types.length).toBeGreaterThan(0);
      for (const t of s.types) expect(TYPES).toContain(t);
    }
  });

  it('しんかさきが そんざいし、じぶんじしんでは ない', () => {
    for (const s of SPECIES) {
      if (!s.evo) continue;
      expect(SPECIES_BY_NO[s.evo.to], `${s.name}`).toBeDefined();
      expect(s.evo.to).not.toBe(s.no);
    }
  });

  it('しんかすると のうりょく ごうけいが ふえる', () => {
    for (const s of SPECIES) {
      if (!s.evo) continue;
      const before = Object.values(s.base).reduce((a, b) => a + b, 0);
      const after = Object.values(getSpecies(s.evo.to).base).reduce((a, b) => a + b, 0);
      expect(after, `${s.name}`).toBeGreaterThan(before);
    }
  });

  it('おぼえる わざが ぜんぶ そんざいする', () => {
    for (const s of SPECIES) {
      expect(s.learnset.length, s.name).toBeGreaterThan(0);
      for (const [, id] of s.learnset) expect(MOVES[id], `${s.name}/${id}`).toBeDefined();
    }
  });

  it('レベル1でも かならず わざを 1つ もつ', () => {
    for (const s of SPECIES) {
      expect(movesAtLevel(s, 1).length, s.name).toBeGreaterThan(0);
    }
  });

  it('ライバルは しゅじんこうに つよい 御三家を えらぶ', () => {
    expect(RIVAL_COUNTER[1]).toBe(4);
    expect(RIVAL_COUNTER[4]).toBe(7);
    expect(RIVAL_COUNTER[7]).toBe(1);
    // ヒノコ(ほのお) は モクル(くさ) に つよい
    expect(typeEffectiveness('ほのお', getSpecies(1).types)).toBeGreaterThan(1);
    expect(typeEffectiveness('みず', getSpecies(4).types)).toBeGreaterThan(1);
    expect(typeEffectiveness('くさ', getSpecies(7).types)).toBeGreaterThan(1);
  });
});

describe('タイプあいしょう', () => {
  it('きほんの かんけい', () => {
    expect(effectivenessAgainst('ほのお', 'くさ')).toBe(2);
    expect(effectivenessAgainst('みず', 'ほのお')).toBe(2);
    expect(effectivenessAgainst('くさ', 'みず')).toBe(2);
    expect(effectivenessAgainst('でんき', 'みず')).toBe(2);
    expect(effectivenessAgainst('じめん', 'でんき')).toBe(2);
  });

  it('こうかが ない くみあわせ', () => {
    expect(effectivenessAgainst('でんき', 'じめん')).toBe(0);
    expect(effectivenessAgainst('ノーマル', 'ゴースト')).toBe(0);
    expect(effectivenessAgainst('ゴースト', 'ノーマル')).toBe(0);
    expect(effectivenessAgainst('じめん', 'ひこう')).toBe(0);
  });

  it('ふくごうタイプは かけざん', () => {
    // こおり は くさ にも ひこう にも ばつぐん
    expect(typeEffectiveness('こおり', ['くさ', 'ひこう'])).toBe(4);
    // でんき は じめん に むこう
    expect(typeEffectiveness('でんき', ['いわ', 'じめん'])).toBe(0);
  });

  it('あいしょうひょうに しらない タイプが ない', () => {
    for (const t of TYPES) {
      for (const other of TYPES) {
        expect(Number.isFinite(effectivenessAgainst(t, other))).toBe(true);
      }
    }
  });
});

describe('わざデータ', () => {
  it('すべての わざに ただしい あたいが はいっている', () => {
    for (const m of Object.values(MOVES)) {
      expect(m.power).toBeGreaterThanOrEqual(0);
      expect(m.accuracy).toBeGreaterThan(0);
      expect(m.pp).toBeGreaterThan(0);
      expect(TYPES).toContain(m.type);
    }
  });

  it('ひょうじゅんリストの わざは すべて そんざいする', () => {
    for (const list of Object.values(DEFAULT_LEARNSETS)) {
      for (const [, id] of list) expect(getMove(id)).toBeDefined();
    }
  });
});

describe('レベルと けいけんち', () => {
  it('レベルが あがるほど ひつような けいけんちも ふえる', () => {
    for (let lv = 2; lv <= 100; lv++) {
      expect(expForLevel(lv, 'medium')).toBeGreaterThan(expForLevel(lv - 1, 'medium'));
    }
  });

  it('けいけんちから レベルを ぎゃくさんできる', () => {
    for (const lv of [1, 5, 20, 50, 100]) {
      expect(levelFromExp(expForLevel(lv, 'medium'), 'medium')).toBe(lv);
    }
  });

  it('のうりょくは レベルとともに あがる', () => {
    const sp = getSpecies(1);
    expect(calcStats(sp, 50).atk).toBeGreaterThan(calcStats(sp, 5).atk);
    expect(calcStats(sp, 100).hp).toBeGreaterThan(calcStats(sp, 50).hp);
  });

  it('レベルアップで HPの さいだいちが ふえ、いまの HPも ふえる', () => {
    const m = createMonster(1, 5);
    m.hp = 5;
    const before = maxHpOf(m);
    const levels = giveExp(m, 100000);
    expect(levels.length).toBeGreaterThan(0);
    expect(maxHpOf(m)).toBeGreaterThan(before);
    expect(m.hp).toBeGreaterThan(5);
    expect(m.hp).toBeLessThanOrEqual(maxHpOf(m));
  });

  it('レベル100を こえない', () => {
    const m = createMonster(1, 99);
    giveExp(m, 99999999);
    expect(m.level).toBe(100);
  });

  it('つくった モンスターは HPまんたん・わざ4つ いない', () => {
    for (const s of SPECIES) {
      const m = createMonster(s.no, 50);
      expect(m.hp).toBe(maxHpOf(m));
      expect(m.moves.length).toBeGreaterThan(0);
      expect(m.moves.length).toBeLessThanOrEqual(4);
    }
  });

  it('たおすと けいけんちが もらえる', () => {
    expect(expGain(createMonster(13, 5), false)).toBeGreaterThan(0);
    expect(expGain(createMonster(13, 5), true)).toBeGreaterThan(
      expGain(createMonster(13, 5), false),
    );
  });

  it('しんかレベルに たっすると しんかさきが かえる', () => {
    expect(evolutionTarget(createMonster(1, 5))).toBeNull();
    expect(evolutionTarget(createMonster(1, 16))).toBe(2);
    expect(evolutionTarget(createMonster(49, 100))).toBeNull();
  });

  it('かいふくすると HPと PPが もどる', () => {
    const m = createMonster(4, 20);
    m.hp = 1;
    m.status = 'poison';
    m.moves[0].pp = 0;
    healFull(m);
    expect(m.hp).toBe(maxHpOf(m));
    expect(m.status).toBeNull();
    expect(m.moves[0].pp).toBeGreaterThan(0);
  });
});

describe('ダメージけいさん', () => {
  const fixed = () => 0.5;

  it('ばつぐんの ほうが ダメージが おおきい', () => {
    const attacker = createMonster(4, 20); // ヒノコ ほのお
    const grass = createMonster(1, 20); // モクル くさ
    const fire = createMonster(4, 20);
    const a = calcDamage(attacker, grass, getMove('ember'), fixed).damage;
    const b = calcDamage(attacker, fire, getMove('ember'), fixed).damage;
    expect(a).toBeGreaterThan(b);
  });

  it('こうかが ない ときは ダメージ 0', () => {
    const elec = createMonster(33, 30); // ビリコ
    const ground = createMonster(45, 30); // モグチ じめん
    const r = calcDamage(elec, ground, getMove('spark'), fixed);
    expect(r.damage).toBe(0);
    expect(r.effectiveness).toBe(0);
  });

  it('レベルが たかいほど ダメージが おおきい', () => {
    const low = createMonster(4, 10);
    const high = createMonster(4, 50);
    const target = createMonster(13, 30);
    expect(calcDamage(high, target, getMove('ember'), fixed).damage).toBeGreaterThan(
      calcDamage(low, target, getMove('ember'), fixed).damage,
    );
  });

  it('ダメージは かならず 1いじょう', () => {
    const weak = createMonster(39, 2); // チビウオ
    const tough = createMonster(30, 60); // イワドン
    expect(calcDamage(weak, tough, getMove('tackle'), fixed).damage).toBeGreaterThanOrEqual(1);
  });
});

describe('ほかく', () => {
  it('HPが すくないほど つかまえやすい', () => {
    let full = 0;
    let low = 0;
    for (let i = 0; i < 400; i++) {
      const a = createMonster(13, 5);
      if (attemptCatch(a, 1).caught) full++;
      const b = createMonster(13, 5);
      b.hp = 1;
      if (attemptCatch(b, 1).caught) low++;
    }
    expect(low).toBeGreaterThan(full);
  });

  it('じょうたいいじょうだと つかまえやすい', () => {
    let normal = 0;
    let asleep = 0;
    for (let i = 0; i < 400; i++) {
      const a = createMonster(21, 15);
      a.hp = Math.ceil(maxHpOf(a) / 2);
      if (attemptCatch(a, 1).caught) normal++;
      const b = createMonster(21, 15);
      b.hp = Math.ceil(maxHpOf(b) / 2);
      b.status = 'sleep';
      if (attemptCatch(b, 1).caught) asleep++;
    }
    expect(asleep).toBeGreaterThan(normal);
  });

  it('マスターボールは かならず つかまる', () => {
    for (let i = 0; i < 50; i++) {
      const legend = createMonster(75, 70);
      expect(attemptCatch(legend, 255).caught).toBe(true);
    }
  });

  it('でんせつは ふつうの ボールでは ほとんど つかまらない', () => {
    let caught = 0;
    for (let i = 0; i < 300; i++) {
      const legend = createMonster(75, 70);
      if (attemptCatch(legend, 1).caught) caught++;
    }
    expect(caught).toBeLessThan(60);
  });

  it('ゆれる かいすうは 0〜3', () => {
    for (let i = 0; i < 200; i++) {
      const m = createMonster(13, 5);
      const r = attemptCatch(m, 1);
      expect(r.shakes).toBeGreaterThanOrEqual(0);
      expect(r.shakes).toBeLessThanOrEqual(3);
    }
  });

  it('すばやければ かならず にげられる', () => {
    const fast = createMonster(68, 50); // イナズ
    const slow = createMonster(53, 5); // ドロク
    expect(canFlee(fast, slow, 1)).toBe(true);
  });
});

describe('しゅつげんテーブル', () => {
  it('かくりつの ごうけいが 100', () => {
    for (const [name, table] of Object.entries(ENCOUNTERS)) {
      const total = table.entries.reduce((n, e) => n + e.rate, 0);
      expect(total, name).toBe(100);
      expect(table.chance, name).toBeGreaterThan(0);
    }
  });

  it('でる モンスターが ぜんぶ そんざいし、レベルの はんいが ただしい', () => {
    for (const table of Object.values(ENCOUNTERS)) {
      for (const e of table.entries) {
        expect(SPECIES_BY_NO[e.no]).toBeDefined();
        expect(e.min).toBeGreaterThan(0);
        expect(e.max).toBeGreaterThanOrEqual(e.min);
      }
    }
  });

  it('ちゅうせんの けっかは かならず テーブルの なかから でる', () => {
    const table = ENCOUNTERS.route1;
    const allowed = new Set(table.entries.map((e) => e.no));
    for (let i = 0; i < 300; i++) {
      const r = rollEncounter(table);
      expect(r).not.toBeNull();
      expect(allowed.has(r!.no)).toBe(true);
    }
  });
});

describe('どうぐと トレーナー', () => {
  it('ボールの つかまえやすさは だんだん あがる', () => {
    expect(ITEMS.ball_super.ballBonus!).toBeGreaterThan(ITEMS.ball.ballBonus!);
    expect(ITEMS.ball_hyper.ballBonus!).toBeGreaterThan(ITEMS.ball_super.ballBonus!);
    expect(ITEMS.ball_master.ballBonus!).toBeGreaterThan(ITEMS.ball_hyper.ballBonus!);
  });

  it('トレーナーの モンスターが すべて そんざいする', () => {
    for (const t of Object.values(TRAINERS)) {
      for (const p of t.party) expect(SPECIES_BY_NO[p.no], t.id).toBeDefined();
      expect(t.intro.length).toBeGreaterThan(0);
      expect(t.defeat.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================ Phase 3

import {
  applyStage,
  emptyStages,
  stageMultiplier,
  effectiveSpeed,
  canAct,
  moveHits,
  sleepTurns,
  STAT_LABEL,
} from '../src/systems/battleMath';
import { evolveMonster, replaceMove } from '../src/systems/monster';

describe('のうりょくランク', () => {
  it('ランク0は とうばい、+2で 2ばい', () => {
    expect(stageMultiplier(0)).toBe(1);
    expect(stageMultiplier(2)).toBe(2);
  });

  it('-6 〜 +6 で とまる', () => {
    expect(stageMultiplier(-99)).toBe(stageMultiplier(-6));
    expect(stageMultiplier(99)).toBe(stageMultiplier(6));
  });

  it('げんかいを こえると false が かえる', () => {
    const st = emptyStages();
    for (let i = 0; i < 6; i++) expect(applyStage(st, 'atk', -1)).toBe(true);
    expect(st.atk).toBe(-6);
    expect(applyStage(st, 'atk', -1)).toBe(false);
  });

  it('こうげきランクが ダメージに はんえいされる', () => {
    const fixed = () => 0.5;
    const a = createMonster(4, 20);
    const d = createMonster(13, 20);
    const up = emptyStages();
    applyStage(up, 'atk', 2);
    const down = emptyStages();
    applyStage(down, 'atk', -2);
    const base = calcDamage(a, d, getMove('scratch'), fixed).damage;
    expect(calcDamage(a, d, getMove('scratch'), fixed, up).damage).toBeGreaterThan(base);
    expect(calcDamage(a, d, getMove('scratch'), fixed, down).damage).toBeLessThan(base);
  });

  it('ぼうぎょランクで ダメージが へる', () => {
    const fixed = () => 0.5;
    const a = createMonster(4, 20);
    const d = createMonster(13, 20);
    const defUp = emptyStages();
    applyStage(defUp, 'def', 2);
    expect(
      calcDamage(a, d, getMove('scratch'), fixed, emptyStages(), defUp).damage,
    ).toBeLessThan(calcDamage(a, d, getMove('scratch'), fixed).damage);
  });

  it('めいちゅうランクが さがると あたりにくい', () => {
    const a = createMonster(4, 20);
    const accDown = emptyStages();
    applyStage(accDown, 'acc', -6);
    let hits = 0;
    for (let i = 0; i < 400; i++) if (moveHits(getMove('tackle'), a, Math.random, accDown)) hits++;
    expect(hits).toBeLessThan(200);
  });

  it('のうりょくめいの ひょうじが そろっている', () => {
    for (const k of ['atk', 'def', 'spc', 'spd', 'acc'] as const) {
      expect(STAT_LABEL[k]).toBeTruthy();
    }
  });
});

describe('じょうたいいじょう', () => {
  it('まひで すばやさが 1/4に なる', () => {
    const m = createMonster(68, 30);
    const before = effectiveSpeed(m);
    m.status = 'paralysis';
    expect(effectiveSpeed(m)).toBeCloseTo(before / 4, 3);
  });

  it('ねむりは ターンが すぎると さめる', () => {
    const m = createMonster(13, 10);
    m.status = 'sleep';
    m.statusTurns = 2;
    expect(canAct(m).ok).toBe(false);
    expect(m.statusTurns).toBe(1);
    const second = canAct(m);
    expect(second.ok).toBe(true);
    expect(m.status).toBeNull();
  });

  it('ねむりの ターンすうは 1〜3', () => {
    for (let i = 0; i < 200; i++) {
      const n = sleepTurns();
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(3);
    }
  });

  it('こおりは ときどき とける', () => {
    let thawed = 0;
    for (let i = 0; i < 400; i++) {
      const m = createMonster(13, 10);
      m.status = 'freeze';
      if (canAct(m).ok) thawed++;
    }
    expect(thawed).toBeGreaterThan(20);
    expect(thawed).toBeLessThan(160);
  });

  it('やけどで ぶつりこうげきが よわくなる', () => {
    const fixed = () => 0.5;
    const normal = createMonster(4, 25);
    const burned = createMonster(4, 25);
    burned.status = 'burn';
    const target = createMonster(13, 25);
    expect(calcDamage(burned, target, getMove('scratch'), fixed).damage).toBeLessThan(
      calcDamage(normal, target, getMove('scratch'), fixed).damage,
    );
  });
});

describe('しんか', () => {
  it('レベルが たりないと しんかしない', () => {
    expect(evolutionTarget(createMonster(1, 15))).toBeNull();
    expect(evolutionTarget(createMonster(1, 16))).toBe(2);
  });

  it('しんかすると ばんごうと さいだいHPが かわる', () => {
    const m = createMonster(1, 16);
    const maxBefore = maxHpOf(m);
    const hpBefore = m.hp;
    evolveMonster(m, 2);
    expect(m.speciesId).toBe(2);
    expect(maxHpOf(m)).toBeGreaterThan(maxBefore);
    expect(m.hp).toBeGreaterThan(hpBefore);
    expect(m.hp).toBeLessThanOrEqual(maxHpOf(m));
  });

  it('しんかしても わざは 4つを こえない', () => {
    for (const s of SPECIES) {
      if (!s.evo?.lv) continue;
      const m = createMonster(s.no, s.evo.lv);
      evolveMonster(m, s.evo.to);
      expect(m.moves.length, s.name).toBeLessThanOrEqual(4);
      for (const mv of m.moves) expect(MOVES[mv.id], `${s.name}/${mv.id}`).toBeDefined();
    }
  });

  it('レベルアップで しんかじょうけんに とうたつする', () => {
    const m = createMonster(15, 5); // ムシコ は Lv7 で サナギ
    giveExp(m, 100000);
    expect(evolutionTarget(m)).not.toBeNull();
  });
});

describe('わざの いれかえ', () => {
  it('えらんだ わくの わざが いれかわり PPも もどる', () => {
    const m = createMonster(1, 50);
    while (m.moves.length < 4) m.moves.push({ id: 'tackle', pp: 35 });
    replaceMove(m, 0, 'solarleaf');
    expect(m.moves[0].id).toBe('solarleaf');
    expect(m.moves[0].pp).toBe(getMove('solarleaf').pp);
    expect(m.moves.length).toBe(4);
  });

  it('はんいの そとを えらんでも こわれない', () => {
    const m = createMonster(1, 5);
    const before = m.moves.length;
    replaceMove(m, 99, 'solarleaf');
    expect(m.moves.length).toBe(before);
  });
});

describe('へんかわざ', () => {
  it('すべての へんかわざに こうかが ある', () => {
    for (const id of ['growl', 'harden', 'sandattack', 'stringshot', 'nightmare']) {
      const mv = getMove(id);
      expect(mv.effect?.stat, mv.name).toBeTruthy();
      expect(mv.effect?.stages, mv.name).toBeTruthy();
    }
  });

  it('ひょうじゅんリストに もどっている', () => {
    expect(DEFAULT_LEARNSETS['ノーマル'].some(([, id]) => id === 'growl')).toBe(true);
    expect(DEFAULT_LEARNSETS['いわ'].some(([, id]) => id === 'harden')).toBe(true);
    expect(DEFAULT_LEARNSETS['むし'].some(([, id]) => id === 'stringshot')).toBe(true);
  });
});

// ============================================================ Phase 4

import { applyVariants, interactAt, fieldItemAt, DIR_VECTOR } from '../src/systems/MapSystem';
import { SHOPS } from '../src/data/shops';
import { BADGES, badgeName } from '../src/data/badges';
import type { MapData } from '../src/types';

/** そこまで あるいて いけるか しらべる */
function reachable(map: MapData, sx: number, sy: number, tx: number, ty: number): boolean {
  const seen = new Set<string>();
  const queue: [number, number][] = [[sx, sy]];
  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const key = `${x},${y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (x === tx && y === ty) return true;
    if (!isTilePassable(map, x, y)) continue;
    for (const d of Object.values(DIR_VECTOR)) queue.push([x + d.dx, y + d.dy]);
  }
  return false;
}

describe('Phase 4 のマップ', () => {
  it('ワープは かならず おうふくできる (かたみちを のぞく)', () => {
    for (const map of Object.values(MAPS)) {
      for (const w of map.warps ?? []) {
        if (w.oneWay) continue; // リーグの へやは わざと かたみち
        const dest = getMap(w.toMap);
        const back = (dest.warps ?? []).some((b) => b.toMap === map.id);
        expect(back, `${map.id} -> ${w.toMap}`).toBe(true);
      }
    }
  });

  it('しかけは とおれない マスに、ゆかの どうぐは とおれる マスに ある', () => {
    for (const map of Object.values(MAPS)) {
      for (const i of map.interacts ?? []) expect(isTilePassable(map, i.x, i.y)).toBe(false);
      for (const i of map.items ?? []) {
        expect(isTilePassable(map, i.x, i.y)).toBe(true);
        expect(ITEMS[i.item], i.item).toBeDefined();
      }
    }
  });

  it('ハジメむらから ガンザンシティまで つながっている', () => {
    expect(warpAt(getMap('hajime_village'), 8, 0)?.toMap).toBe('route1');
    expect(reachable(getMap('route1'), 8, 16, 8, 0)).toBe(true);
    expect(warpAt(getMap('route1'), 8, 0)?.toMap).toBe('komorebi_forest');
    expect(reachable(getMap('komorebi_forest'), 8, 16, 12, 0)).toBe(true);
    expect(warpAt(getMap('komorebi_forest'), 12, 0)?.toMap).toBe('route2');
    expect(reachable(getMap('route2'), 12, 14, 8, 0)).toBe(true);
    expect(warpAt(getMap('route2'), 8, 0)?.toMap).toBe('ganzan_city');
  });

  it('まちの なかで センター・ショップ・ジムに いける', () => {
    const city = getMap('ganzan_city');
    expect(reachable(city, 8, 16, 4, 4)).toBe(true);
    expect(reachable(city, 8, 16, 12, 4)).toBe(true);
    expect(reachable(city, 8, 16, 8, 13)).toBe(true);
  });
});

describe('ジムの しかけ', () => {
  const gym = getMap('ganzan_gym');

  it('レバーが 2つ ある', () => {
    expect((gym.interacts ?? []).length).toBe(2);
    expect(interactAt(gym, 2, 8)).not.toBeNull();
    expect(interactAt(gym, 9, 8)).not.toBeNull();
  });

  it('フラグが たつまで おくへ いけない', () => {
    expect(reachable(gym, 5, 12, 5, 4)).toBe(true);
    expect(reachable(gym, 5, 12, 5, 2)).toBe(false);
  });

  it('フラグが たつと みちが ひらく', () => {
    const opened = applyVariants(gym, (f) => f === 'gym1_gate');
    expect(reachable(opened, 5, 12, 5, 2)).toBe(true);
  });

  it('もとの マップデータは かきかえられない', () => {
    applyVariants(gym, () => true);
    expect(isTilePassable(gym, 5, 3)).toBe(false);
  });

  it('レバーの ばしょまで いける', () => {
    expect(reachable(gym, 5, 12, 3, 8)).toBe(true);
    expect(reachable(gym, 5, 12, 8, 8)).toBe(true);
  });
});

describe('トレーナー・みせ・バッジ', () => {
  it('NPCに かかれた トレーナーIDが じつざいする', () => {
    for (const map of Object.values(MAPS)) {
      for (const npc of map.npcs ?? []) {
        if (!npc.trainer) continue;
        expect(TRAINERS[npc.trainer], `${map.id}/${npc.id}`).toBeDefined();
      }
    }
  });

  it('すべての トレーナーに モンスターと しょうきんが ある', () => {
    for (const t of Object.values(TRAINERS)) {
      expect(t.money, t.id).toBeGreaterThan(0);
      expect(t.party.length > 0 || t.useRivalStarter === true, t.id).toBe(true);
    }
  });

  it('みせの しなが じつざいし、ねだんが ついている', () => {
    for (const shop of Object.values(SHOPS)) {
      expect(shop.items.length).toBeGreaterThan(0);
      for (const id of shop.items) {
        expect(ITEMS[id], id).toBeDefined();
        expect(getItem(id).price).toBeGreaterThan(0);
      }
    }
  });

  it('バッジが 5つ ていぎ されている', () => {
    expect(BADGES.length).toBe(5);
    expect(badgeName('rock')).toBe('ガンセキバッジ');
  });

  it('ガンザンジムで ガンセキバッジが もらえる', () => {
    const given: string[] = [];
    for (const map of Object.values(MAPS)) {
      for (const npc of map.npcs ?? []) {
        for (const c of npc.afterWin ?? []) {
          if (c.t === 'giveBadge') given.push(c.id);
        }
      }
    }
    expect(given).toContain('rock');
  });

  it('かいふくセンターで もどりばしょが きろくされる', () => {
    const center = getMap('ganzan_center');
    const nurse = (center.npcs ?? []).find((n) => n.id === 'nurse');
    expect(nurse).toBeDefined();
    expect(nurse!.script.some((c) => c.t === 'healParty')).toBe(true);
    const heal = nurse!.script.find((c) => c.t === 'setHealPoint');
    expect(heal).toBeDefined();
    if (heal && heal.t === 'setHealPoint') {
      expect(isTilePassable(center, heal.x, heal.y)).toBe(true);
    }
  });
});

// ============================================================ Phase 5

import { tileAt } from '../src/systems/MapSystem';
import { BADGES as ALL_BADGES } from '../src/data/badges';
import type { Command } from '../src/types';

/** こおりの ゆかを すべる うごきと、おなじマップ ワープを かんがえた とうたつはんい */
function reachSet(map: MapData, sx: number, sy: number): Set<string> {
  const seen = new Set<string>();
  const queue: [number, number][] = [[sx, sy]];
  const sameMapWarps = (map.warps ?? []).filter((w) => w.toMap === map.id);
  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const key = `${x},${y}`;
    if (seen.has(key)) continue;
    if (!isTilePassable(map, x, y)) continue;
    seen.add(key);
    const w = sameMapWarps.find((v) => v.x === x && v.y === y);
    if (w) queue.push([w.toX, w.toY]);
    for (const d of Object.values(DIR_VECTOR)) {
      let nx = x + d.dx;
      let ny = y + d.dy;
      if (!isTilePassable(map, nx, ny)) continue;
      let guard = 0;
      while (tileAt(map, nx, ny)?.slippery && guard++ < 64) {
        const ax = nx + d.dx;
        const ay = ny + d.dy;
        if (!isTilePassable(map, ax, ay)) break;
        nx = ax;
        ny = ay;
      }
      queue.push([nx, ny]);
    }
  }
  return seen;
}

describe('トーカイちほう ぜんたい', () => {
  const opened: Record<string, MapData> = Object.fromEntries(
    Object.entries(MAPS).map(([k, m]) => [k, applyVariants(m, () => true)]),
  );

  it('スタートちてんから すべての マップに いける', () => {
    const seen = new Set<string>();
    const queue: [string, number, number][] = [['player_house', 4, 4]];
    while (queue.length > 0) {
      const [id, x, y] = queue.shift()!;
      const map = opened[id];
      if (!map) continue;
      const key = `${id}:${x},${y}`;
      if (seen.has(key)) continue;
      if (!isTilePassable(map, x, y)) continue;
      seen.add(key);
      for (const w of map.warps ?? []) {
        if (w.x === x && w.y === y) queue.push([w.toMap, w.toX, w.toY]);
      }
      for (const d of Object.values(DIR_VECTOR)) {
        let nx = x + d.dx;
        let ny = y + d.dy;
        if (!isTilePassable(map, nx, ny)) continue;
        let guard = 0;
        while (tileAt(map, nx, ny)?.slippery && guard++ < 64) {
          const ax = nx + d.dx;
          const ay = ny + d.dy;
          if (!isTilePassable(map, ax, ay)) break;
          nx = ax;
          ny = ay;
        }
        queue.push([id, nx, ny]);
      }
    }
    const visited = new Set([...seen].map((k) => k.split(':')[0]));
    for (const id of Object.keys(MAPS)) {
      expect(visited.has(id), `${id} に たどりつけない`).toBe(true);
    }
  });

  it('どのマップでも すべての ワープに たどりつける', () => {
    for (const [id, map] of Object.entries(opened)) {
      const warps = map.warps ?? [];
      if (warps.length === 0) continue;
      const reach = reachSet(map, warps[0].x, warps[0].y);
      for (const w of warps) {
        expect(reach.has(`${w.x},${w.y}`), `${id} (${w.x},${w.y})`).toBe(true);
      }
    }
  });

  it('NPC・かんばん・しかけ・どうぐに ちかづける', () => {
    for (const [id, map] of Object.entries(opened)) {
      const warps = map.warps ?? [];
      if (warps.length === 0) continue;
      const reach = reachSet(map, warps[0].x, warps[0].y);
      const near = (x: number, y: number) =>
        reach.has(`${x},${y}`) ||
        Object.values(DIR_VECTOR).some((d) => reach.has(`${x + d.dx},${y + d.dy}`));
      for (const n of map.npcs ?? []) expect(near(n.x, n.y), `${id}/${n.id}`).toBe(true);
      for (const s of map.signs ?? []) expect(near(s.x, s.y), `${id} かんばん`).toBe(true);
      for (const i of map.interacts ?? []) expect(near(i.x, i.y), `${id} しかけ`).toBe(true);
      for (const it of map.items ?? []) expect(near(it.x, it.y), `${id} どうぐ`).toBe(true);
    }
  });

  it('ジムは しかけを といてからでないと リーダーに いけない', () => {
    const gates: [string, number, number, number, number][] = [
      // マップ, いりぐちX, いりぐちY, リーダーX, リーダーY
      ['ganzan_gym', 5, 12, 5, 2],
      ['nagisa_gym', 5, 12, 5, 2],
      ['kurogane_gym', 5, 12, 5, 2],
      ['amatsu_gym', 5, 11, 5, 2],
    ];
    for (const [id, sx, sy, tx, ty] of gates) {
      const closed = getMap(id);
      expect(reachSet(closed, sx, sy).has(`${tx},${ty}`), `${id} が さいしょから とおれる`).toBe(
        false,
      );
      expect(reachSet(opened[id], sx, sy).has(`${tx},${ty}`), `${id} が といても とおれない`).toBe(
        true,
      );
    }
  });

  it('こおりジムは すべって リーダーまで いける', () => {
    const gym = getMap('yukishiro_gym');
    expect(reachSet(gym, 5, 12).has('5,2')).toBe(true);
  });
});

describe('ストーリーフラグ', () => {
  it('つかっている フラグは かならず どこかで たてられる', () => {
    const setFlags = new Set<string>();
    const usedFlags = new Map<string, string>();
    const walk = (cmds: Command[], where: string) => {
      for (const c of cmds) {
        if (c.t === 'setFlag') setFlags.add(c.flag);
        if (c.t === 'if') {
          usedFlags.set(c.flag, where);
          walk(c.then, where);
          walk(c.else ?? [], where);
        }
        if (c.t === 'ifCaught') {
          walk(c.then, where);
          walk(c.else ?? [], where);
        }
        if (c.t === 'choice') for (const b of c.branches) walk(b, where);
      }
    };
    for (const map of Object.values(MAPS)) {
      for (const n of map.npcs ?? []) {
        walk(n.script, `${map.id}/${n.id}`);
        walk(n.afterWin ?? [], `${map.id}/${n.id}`);
        if (n.hideIfFlag) usedFlags.set(n.hideIfFlag, `${map.id}/${n.id}`);
        if (n.showIfFlag) usedFlags.set(n.showIfFlag, `${map.id}/${n.id}`);
      }
      for (const i of map.interacts ?? []) walk(i.script, `${map.id}/しかけ`);
      for (const it of map.items ?? []) setFlags.add(it.flag);
      for (const v of map.variants ?? []) usedFlags.set(v.flag, `${map.id}/variant`);
    }
    for (const [flag, where] of usedFlags) {
      expect(setFlags.has(flag), `${flag} (${where}) を たてる ばしょが ない`).toBe(true);
    }
  });

  it('5つの バッジが すべて ゲームないで もらえる', () => {
    const given = new Set<string>();
    for (const map of Object.values(MAPS)) {
      for (const npc of map.npcs ?? []) {
        for (const c of npc.afterWin ?? []) if (c.t === 'giveBadge') given.add(c.id);
      }
    }
    for (const b of ALL_BADGES) expect(given.has(b.id), b.name).toBe(true);
  });

  it('でんせつの 2ひきと たたかえる', () => {
    const wild: number[] = [];
    for (const map of Object.values(MAPS)) {
      for (const i of map.interacts ?? []) {
        const scan = (cmds: Command[]) => {
          for (const c of cmds) {
            if (c.t === 'wildBattle') wild.push(c.no);
            if (c.t === 'ifCaught') {
              scan(c.then);
              scan(c.else ?? []);
            }
            if (c.t === 'if') {
              scan(c.then);
              scan(c.else ?? []);
            }
          }
        };
        scan(i.script);
      }
    }
    expect(wild).toContain(75); // ソルガ
    expect(wild).toContain(76); // ルネア
  });

  it('ライバル レンとは 5かい たたかう', () => {
    const ren = Object.keys(TRAINERS).filter((k) => k.startsWith('ren_'));
    expect(ren.length).toBe(5);
    for (const id of ren) expect(TRAINERS[id].useRivalStarter).toBe(true);
  });

  it('レンの パーティーは だんだん つよくなる', () => {
    const levels = [1, 2, 3, 4, 5].map((n) => {
      const t = TRAINERS[`ren_${n}`];
      return t.rivalStarterLevel ?? 0;
    });
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i], `ren_${i + 1}`).toBeGreaterThan(levels[i - 1]);
    }
  });

  it('ジムリーダーの レベルが じゅんに あがる', () => {
    const leaders = ['genji', 'nagisa', 'dokuma', 'fuyuka', 'mikoto'];
    const tops = leaders.map((id) => Math.max(...TRAINERS[id].party.map((p) => p.level)));
    for (let i = 1; i < tops.length; i++) {
      expect(tops[i], leaders[i]).toBeGreaterThan(tops[i - 1]);
    }
  });
});

// ============================================================ Phase 6

import { TRACKS } from '../src/audio/tracks';
import { RIVAL_COUNTER } from '../src/data/monsters';

describe('トーカイリーグ', () => {
  const ROOMS = ['league_gate', 'e4_gouki', 'e4_sajin', 'e4_tsubaki', 'e4_ryugen', 'champion_room'];
  const CHAIN: [string, string, string][] = [
    ['league_gate', 'e4_gouki', 'league_unlocked'],
    ['e4_gouki', 'e4_sajin', 'e4_gouki_cleared'],
    ['e4_sajin', 'e4_tsubaki', 'e4_sajin_cleared'],
    ['e4_tsubaki', 'e4_ryugen', 'e4_tsubaki_cleared'],
    ['e4_ryugen', 'champion_room', 'e4_ryugen_cleared'],
  ];

  it('とびらは かつまで しまっていて、かつと ひらく', () => {
    for (const [from, , flag] of CHAIN) {
      const map = getMap(from);
      expect(isTilePassable(map, 5, 1), `${from} が さいしょから あいている`).toBe(false);
      const opened = applyVariants(map, (f) => f === flag);
      expect(isTilePassable(opened, 5, 1), `${from} が かっても ひらかない`).toBe(true);
    }
  });

  it('へやは じゅんばんに つながっている', () => {
    for (const [from, to] of CHAIN) {
      const warps = getMap(from).warps ?? [];
      expect(warps.some((w) => w.toMap === to && w.x === 5 && w.y === 1), `${from}->${to}`).toBe(
        true,
      );
    }
  });

  it('いちど はいると まえの へやへ もどれない', () => {
    for (let i = 1; i < ROOMS.length; i++) {
      const map = getMap(ROOMS[i]);
      const back = (map.warps ?? []).some((w) => {
        const idx = ROOMS.indexOf(w.toMap);
        return idx >= 0 && idx < i;
      });
      expect(back, `${ROOMS[i]} から もどれてしまう`).toBe(false);
      expect(isTilePassable(map, 5, 12), `${ROOMS[i]} の いりぐちが あいている`).toBe(false);
    }
  });

  it('いりぐちから リーダーの まえまで あるける', () => {
    for (const id of ROOMS.slice(1)) {
      const map = getMap(id);
      const seen = new Set<string>();
      const queue: [number, number][] = [[5, 11]];
      while (queue.length > 0) {
        const [x, y] = queue.shift()!;
        const key = `${x},${y}`;
        if (seen.has(key) || !isTilePassable(map, x, y)) continue;
        seen.add(key);
        for (const d of Object.values(DIR_VECTOR)) queue.push([x + d.dx, y + d.dy]);
      }
      expect(seen.has('5,6'), `${id} で リーダーに ちかづけない`).toBe(true);
    }
  });

  it('リーグゲートに もどると してんのうは やりなおしに なる', () => {
    const resets = (getMap('league_gate').onEnter ?? []).filter(
      (c) => c.t === 'setFlag' && c.value === false,
    );
    expect(resets.length).toBe(4);
  });

  it('バッジ 5こで ないと アストラかいどうへ いけない', () => {
    const city = getMap('amatsu_city');
    const guard = (city.npcs ?? []).find((n) => n.id === 'league_guard');
    expect(guard?.hideIfFlag).toBe('league_unlocked');
    expect((city.warps ?? []).some((w) => w.toMap === 'astra_road1')).toBe(true);
  });
});

describe('してんのう と チャンピオン', () => {
  it('しりょうどおりの てもち', () => {
    const expected: Record<string, [number, number][]> = {
      gouki: [
        [31, 49],
        [63, 50],
        [20, 51],
        [32, 53],
      ],
      sajin: [
        [46, 51],
        [22, 52],
        [67, 52],
        [56, 53],
        [30, 55],
      ],
      tsubaki: [
        [27, 53],
        [17, 53],
        [51, 54],
        [58, 55],
        [12, 57],
      ],
      ryugen: [
        [58, 55],
        [60, 56],
        [60, 56],
        [12, 57],
        [61, 59],
      ],
    };
    for (const [id, party] of Object.entries(expected)) {
      const actual = TRAINERS[id].party.map((p) => [p.no, p.level]);
      expect(actual, id).toEqual(party);
    }
  });

  it('チャンピオン レンは 6ぴき (5 + 御三家)', () => {
    const ren = TRAINERS.ren_champion;
    expect(ren.party.length).toBe(5);
    expect(ren.useRivalStarter).toBe(true);
    expect(ren.rivalStarterLevel).toBe(63);
  });

  it('レンの さいごの 1ぴきで BGMと セリフが かわる', () => {
    const ren = TRAINERS.ren_champion;
    expect(ren.finalBgm).toBe('battle_champion_final');
    expect((ren.finalLine ?? []).length).toBeGreaterThan(0);
    expect(TRACKS[ren.finalBgm!]).toBeDefined();
  });

  it('レンの 御三家は しゅじんこうの 御三家に つよい', () => {
    for (const [mine, his] of Object.entries(RIVAL_COUNTER)) {
      const mineTypes = getSpecies(Number(mine)).types;
      const hisTypes = getSpecies(his).types;
      const best = Math.max(...hisTypes.map((t) => typeEffectiveness(t, mineTypes)));
      expect(best, `${mine} -> ${his}`).toBeGreaterThan(1);
    }
  });

  it('リーグせんの BGMが すべて そんざいする', () => {
    for (const name of ['league', 'battle_elite', 'battle_champion', 'hall', 'ending']) {
      expect(TRACKS[name], name).toBeDefined();
    }
  });
});

describe('でんどういり', () => {
  it('あたらしい データにも ふるい データにも らんが ある', () => {
    expect(createNewSave().hallOfFame).toEqual([]);
    const old = migrate({ version: 1, player: { name: 'ハル' } });
    expect(Array.isArray(old!.hallOfFame)).toBe(true);
  });

  it('セーブして よみなおしても のこる', () => {
    const save = createNewSave();
    save.hallOfFame.push({
      date: 1,
      party: [{ no: 3, name: 'ジュモラ', level: 60 }],
    });
    const back = migrate(JSON.parse(JSON.stringify(save)));
    expect(back!.hallOfFame.length).toBe(1);
    expect(back!.hallOfFame[0].party[0].name).toBe('ジュモラ');
  });

  it('チャンピオン げきはで エンディングが はじまる', () => {
    const champion = (getMap('champion_room').npcs ?? []).find((n) => n.id === 'ren_champion');
    expect(champion).toBeDefined();
    const cmds = champion!.afterWin ?? [];
    expect(cmds.some((c) => c.t === 'ending')).toBe(true);
    expect(cmds.some((c) => c.t === 'setFlag' && c.flag === 'game_cleared')).toBe(true);
  });
});

// ============================================================ Phase 7

describe('クリアご (てんがいどう と アマツオ)', () => {
  it('クリアするまで てんがいどうへの みちは とじている', () => {
    const ruins = getMap('amatsu_ruins');
    expect(isTilePassable(ruins, 9, 1)).toBe(false);
    const opened = applyVariants(ruins, (f) => f === 'amatsuo_quest_started');
    expect(isTilePassable(opened, 9, 1)).toBe(true);
    expect((ruins.warps ?? []).some((w) => w.toMap === 'tengai_dou')).toBe(true);
  });

  it('クリアご いえに はいると はかせから れんらくが くる', () => {
    const house = getMap('player_house');
    const onEnter = house.onEnter ?? [];
    expect(onEnter.length).toBeGreaterThan(0);
    const outer = onEnter[0];
    expect(outer.t).toBe('if');
    if (outer.t === 'if') expect(outer.flag).toBe('game_cleared');
  });

  it('てんがいどうは さいしんぶへ つながっている', () => {
    const cave = getMap('tengai_dou');
    expect((cave.warps ?? []).some((w) => w.toMap === 'tengai_deep')).toBe(true);
    expect(cave.encounterEverywhere).toBe(true);
    expect(ENCOUNTERS[cave.encounterTable!]).toBeDefined();
  });

  it('てんがいどうの モンスターは こうレベル', () => {
    for (const e of ENCOUNTERS.tengai_dou.entries) {
      expect(e.min, `No.${e.no}`).toBeGreaterThanOrEqual(50);
    }
  });

  it('さいしんぶに アマツオが いて Lv70で たたかう', () => {
    const deep = getMap('tengai_deep');
    const amatsuo = (deep.npcs ?? []).find((n) => n.id === 'amatsuo');
    expect(amatsuo).toBeDefined();
    expect(amatsuo!.hideIfFlag).toBe('amatsuo_captured');
    const scan = (cmds: Command[]): { no: number; level: number }[] => {
      const out: { no: number; level: number }[] = [];
      for (const c of cmds) {
        if (c.t === 'wildBattle') out.push({ no: c.no, level: c.level });
        if (c.t === 'ifCaught' || c.t === 'if') {
          out.push(...scan(c.then), ...scan(c.else ?? []));
        }
      }
      return out;
    };
    const battles = scan(amatsuo!.script);
    expect(battles).toContainEqual({ no: 77, level: 70 });
  });

  it('アマツオを つかまえると フラグが たつ', () => {
    const amatsuo = (getMap('tengai_deep').npcs ?? []).find((n) => n.id === 'amatsuo')!;
    const findCaught = (cmds: Command[]): boolean => {
      for (const c of cmds) {
        if (c.t === 'ifCaught' && c.no === 77) {
          if (c.then.some((x) => x.t === 'setFlag' && x.flag === 'amatsuo_captured')) return true;
        }
        if (c.t === 'if' && (findCaught(c.then) || findCaught(c.else ?? []))) return true;
      }
      return false;
    };
    expect(findCaught(amatsuo.script)).toBe(true);
  });
});

describe('ずかん 77 / 77', () => {
  it('すべての モンスターが なんらかの ほうほうで てにはいる', () => {
    const got = new Set<number>([1, 4, 7]); // 御三家は 3つとも えらべる
    for (const t of Object.values(ENCOUNTERS)) for (const e of t.entries) got.add(e.no);
    const scan = (cmds: Command[]) => {
      for (const c of cmds) {
        if (c.t === 'giveMonster') got.add(c.no);
        if (c.t === 'wildBattle') got.add(c.no);
        if (c.t === 'if' || c.t === 'ifCaught' || c.t === 'ifHasItem' || c.t === 'ifDexComplete') {
          scan(c.then);
          scan(c.else ?? []);
        }
        if (c.t === 'choice') for (const b of c.branches) scan(b);
      }
    };
    for (const map of Object.values(MAPS)) {
      for (const n of map.npcs ?? []) {
        scan(n.script);
        scan(n.afterWin ?? []);
      }
      for (const i of map.interacts ?? []) scan(i.script);
      scan(map.onEnter ?? []);
    }
    // しんかで ふえるぶん
    let changed = true;
    while (changed) {
      changed = false;
      for (const s of SPECIES) {
        if (got.has(s.no) && s.evo && !got.has(s.evo.to)) {
          got.add(s.evo.to);
          changed = true;
        }
      }
    }
    const missing = SPECIES.filter((s) => !got.has(s.no)).map((s) => `${s.no}:${s.name}`);
    expect(missing).toEqual([]);
  });

  it('かせきは 2つとも てにはいる (ほんぺんで 1つ、クリアごに もう 1つ)', () => {
    const given: string[] = [];
    const scan = (cmds: Command[]) => {
      for (const c of cmds) {
        if (c.t === 'giveItem' && c.item.startsWith('fossil')) given.push(c.item);
        if (c.t === 'if' || c.t === 'ifCaught' || c.t === 'ifHasItem' || c.t === 'ifDexComplete') {
          scan(c.then);
          scan(c.else ?? []);
        }
        if (c.t === 'choice') for (const b of c.branches) scan(b);
      }
    };
    for (const map of Object.values(MAPS)) {
      for (const n of map.npcs ?? []) {
        scan(n.script);
        scan(n.afterWin ?? []);
      }
      for (const i of map.interacts ?? []) scan(i.script);
    }
    expect(given).toContain('fossil_fang');
    expect(given).toContain('fossil_wing');
  });

  it('けんきゅうじょの そうちで かせきが よみがえる', () => {
    const lab = getMap('haru_lab');
    const machine = (lab.interacts ?? [])[0];
    expect(machine).toBeDefined();
    const revived: number[] = [];
    const scan = (cmds: Command[]) => {
      for (const c of cmds) {
        if (c.t === 'giveMonster') revived.push(c.no);
        if (c.t === 'ifHasItem') {
          scan(c.then);
          scan(c.else ?? []);
        }
      }
    };
    scan(machine.script);
    expect(revived).toContain(55); // キバラ
    expect(revived).toContain(57); // ハネセキ
  });

  it('ずかんの さいごに 77/77 の えんしゅつが ある', () => {
    const prof = (getMap('haru_lab').npcs ?? []).find((n) => n.id === 'prof_haru')!;
    const hasDexCheck = (cmds: Command[]): boolean => {
      for (const c of cmds) {
        if (c.t === 'ifDexComplete') return true;
        if (c.t === 'if' && (hasDexCheck(c.then) || hasDexCheck(c.else ?? []))) return true;
        if (c.t === 'ifCaught' && (hasDexCheck(c.then) || hasDexCheck(c.else ?? []))) return true;
      }
      return false;
    };
    expect(hasDexCheck(prof.script)).toBe(true);
  });
});

// ============================================================ Phase 8

import { applyItem, isUsableOnMonster } from '../src/systems/ItemSystem';
import {
  emptyStages,
  effectiveSpeed as effSpeed,
  endOfTurnDamage as endTurn,
  type StatStages,
} from '../src/systems/battleMath';
import { healFull, isFainted } from '../src/systems/monster';
import type { StoredMonster } from '../src/save/SaveData';

describe('どうぐを つかう', () => {
  it('きずぐすりは HPを かいふくする', () => {
    const m = createMonster(1, 20);
    m.hp = 1;
    const r = applyItem('potion', m);
    expect(r.ok).toBe(true);
    expect(m.hp).toBe(21);
  });

  it('HPまんたんには つかえない', () => {
    const m = createMonster(1, 20);
    expect(applyItem('potion', m).ok).toBe(false);
  });

  it('さいだいちを こえて かいふくしない', () => {
    const m = createMonster(1, 20);
    m.hp = maxHpOf(m) - 1;
    applyItem('hyper_potion', m);
    expect(m.hp).toBe(maxHpOf(m));
  });

  it('どくけしは どくにだけ きく', () => {
    const m = createMonster(1, 20);
    m.status = 'paralysis';
    expect(applyItem('antidote', m).ok).toBe(false);
    m.status = 'poison';
    expect(applyItem('antidote', m).ok).toBe(true);
    expect(m.status).toBeNull();
  });

  it('げんきのかけらは ひんしにだけ つかえる', () => {
    const m = createMonster(1, 20);
    expect(applyItem('revive', m).ok).toBe(false);
    m.hp = 0;
    expect(applyItem('revive', m).ok).toBe(true);
    expect(m.hp).toBe(Math.floor(maxHpOf(m) / 2));
    const n = createMonster(1, 20);
    n.hp = 0;
    applyItem('max_revive', n);
    expect(n.hp).toBe(maxHpOf(n));
  });

  it('きずぐすりは ひんしには つかえない', () => {
    const m = createMonster(1, 20);
    m.hp = 0;
    expect(applyItem('potion', m).ok).toBe(false);
  });

  it('かいふくのくすりは じょうたいいじょうも なおす', () => {
    const m = createMonster(1, 20);
    m.hp = 1;
    m.status = 'burn';
    expect(applyItem('full_restore', m).ok).toBe(true);
    expect(m.hp).toBe(maxHpOf(m));
    expect(m.status).toBeNull();
  });

  it('みせで うっている かいふくどうぐは すべて つかえる', () => {
    for (const shop of Object.values(SHOPS)) {
      for (const id of shop.items) {
        const kind = getItem(id).kind;
        if (kind === 'ball' || kind === 'key') continue;
        expect(isUsableOnMonster(id), id).toBe(true);
      }
    }
  });
});

describe('バランス (せんとうシミュレーション)', () => {
  /** かんたんな せんとうシミュレータ。かった がわを かえす */
  function fight(teamA: StoredMonster[], teamB: StoredMonster[]): 'A' | 'B' {
    const copy = (t: StoredMonster[]) =>
      t.map((m) => ({ ...m, moves: m.moves.map((x) => ({ ...x })) }));
    const A = copy(teamA);
    const B = copy(teamB);
    let ai = 0;
    let bi = 0;
    let sa: StatStages = emptyStages();
    let sb: StatStages = emptyStages();

    const best = (atk: StoredMonster, def: StoredMonster, turn: number, ds: StatStages) => {
      if (turn === 0) {
        const i = atk.moves.findIndex((s) => {
          const mv = getMove(s.id);
          return s.pp > 0 && mv.effect?.stat === 'atk' && (mv.effect.stages ?? 0) < 0 && ds.atk === 0;
        });
        if (i >= 0) return i;
      }
      let bi2 = -1;
      let bd = -1;
      atk.moves.forEach((s, i) => {
        if (s.pp <= 0) return;
        const mv = getMove(s.id);
        const d = mv.power <= 0 ? 0 : calcDamage(atk, def, mv, () => 0.5).damage;
        if (d > bd) {
          bd = d;
          bi2 = i;
        }
      });
      return bi2;
    };

    for (let turn = 0; turn < 400; turn++) {
      const a = A[ai];
      const b = B[bi];
      if (!a) return 'B';
      if (!b) return 'A';
      const first = effSpeed(a, sa) >= effSpeed(b, sb);
      const order: [StoredMonster, StoredMonster, boolean][] = first
        ? [
            [a, b, true],
            [b, a, false],
          ]
        : [
            [b, a, false],
            [a, b, true],
          ];
      for (const [atk, def, isA] of order) {
        if (isFainted(atk) || isFainted(def)) continue;
        if (!canAct(atk).ok) continue;
        const idx = best(atk, def, isA ? turn : 99, isA ? sb : sa);
        if (idx < 0) {
          def.hp = Math.max(0, def.hp - 1);
          continue;
        }
        const slot = atk.moves[idx];
        slot.pp--;
        const mv = getMove(slot.id);
        const as = isA ? sa : sb;
        const ds = isA ? sb : sa;
        if (!moveHits(mv, atk, Math.random, as)) continue;
        if (mv.power > 0) {
          def.hp = Math.max(0, def.hp - calcDamage(atk, def, mv, Math.random, as, ds).damage);
        }
        const eff = mv.effect;
        if (eff?.status && !def.status && Math.random() * 100 < (eff.chance ?? 100)) {
          def.status = eff.status;
        }
        if (eff?.stat && eff.stages) {
          applyStage(eff.target === 'self' ? as : ds, eff.stat, eff.stages);
        }
      }
      for (const m of [a, b]) {
        if (isFainted(m)) continue;
        const slip = endTurn(m);
        if (slip) m.hp = Math.max(0, m.hp - slip.damage);
      }
      if (isFainted(a)) {
        ai++;
        sa = emptyStages();
      }
      if (isFainted(b)) {
        bi++;
        sb = emptyStages();
      }
    }
    return 'B';
  }

  function winRate(player: StoredMonster[], foe: StoredMonster[], n = 120): number {
    let w = 0;
    for (let i = 0; i < n; i++) {
      for (const m of player) healFull(m);
      if (fight(player, foe) === 'A') w++;
    }
    return (w / n) * 100;
  }

  function trainerTeam(id: string, starter: number): StoredMonster[] {
    const t = TRAINERS[id];
    const team = t.party.map((p) => createMonster(p.no, p.level));
    if (t.useRivalStarter) {
      team.push(createMonster(RIVAL_COUNTER[starter] ?? 4, t.rivalStarterLevel ?? 5));
    }
    return team;
  }

  it('どの 御三家を えらんでも さいしょの ライバルせんに かてる', () => {
    for (const starter of [1, 4, 7]) {
      const rate = winRate([createMonster(starter, 5)], trainerTeam('ren_1', starter));
      expect(rate, `${getSpecies(starter).name} の しょうりつ ${rate}%`).toBeGreaterThan(25);
    }
  });

  it('御三家 3ひきの ちからは ほぼ たいとう', () => {
    const totals = [1, 4, 7].map((no) =>
      Object.values(getSpecies(no).base).reduce((a, b) => a + b, 0),
    );
    const max = Math.max(...totals);
    const min = Math.min(...totals);
    expect(max - min).toBeLessThanOrEqual(6);
  });

  it('御三家は 3ひきとも おなじ いりょくの わざで はじまる', () => {
    const powers = [1, 4, 7].map((no) => {
      const first = movesAtLevel(getSpecies(no), 5)
        .map((id) => getMove(id).power)
        .filter((p) => p > 0);
      return Math.max(...first);
    });
    expect(new Set(powers).size).toBe(1);
  });

  it('ジムリーダーは そうていレベルなら かてる', () => {
    const cases: [string, number, number[]][] = [
      ['genji', 13, [1, 10, 13]],
      ['nagisa', 23, [2, 11, 33]],
      ['dokuma', 32, [2, 12, 34]],
      ['fuyuka', 40, [3, 12, 34, 44]],
      ['mikoto', 48, [3, 12, 34, 44, 22]],
    ];
    for (const [id, lv, party] of cases) {
      const rate = winRate(
        party.map((no) => createMonster(no, lv)),
        trainerTeam(id, 1),
        60,
      );
      expect(rate, `${TRAINERS[id].name} ${rate}%`).toBeGreaterThan(40);
    }
  });

  it('チャンピオンと でんせつは かんたんすぎない', () => {
    const party = [3, 12, 34, 44, 22, 61].map((no) => createMonster(no, 60));
    const champ = winRate(party, trainerTeam('ren_champion', 1), 60);
    expect(champ).toBeLessThan(100);
    const amatsuo = winRate(party, [createMonster(77, 70)], 60);
    expect(amatsuo).toBeLessThan(80);
    expect(amatsuo).toBeGreaterThan(5);
  });
});
