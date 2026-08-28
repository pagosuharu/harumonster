/**
 * せんとうがめん。
 *
 * ・1たい1 の ターンせい コマンドバトル
 * ・たたかう / どうぐ / モンスター / にげる
 * ・やせいせん では ハルボールで つかまえられる
 *
 * メッセージと メニューは UIScene を つかいます。
 */

import Phaser from 'phaser';
import { Audio } from '../audio/AudioManager';
import { FONT_FAMILY } from '../game/constants';
import { GameState } from '../game/GameState';
import { paletteCss, paletteNumbers } from '../game/palette';
import { getSpecies } from '../data/monsters';
import { getMove } from '../data/moves';
import { getItem, ITEMS } from '../data/items';
import { effectivenessMessage } from '../data/types';
import { getTrainer, type TrainerData } from '../data/trainers';
import {
  applyStage,
  attemptCatch,
  calcDamage,
  canAct,
  canFlee,
  effectiveSpeed,
  emptyStages,
  endOfTurnDamage,
  moveHits,
  sleepTurns,
  STAT_LABEL,
  type StatStages,
} from '../systems/battleMath';
import {
  createMonster,
  evolutionTarget,
  evolveMonster,
  expGain,
  giveExp,
  isFainted,
  maxHpOf,
  movesLearnedAt,
  nameOf,
  replaceMove,
  tryLearnMove,
} from '../systems/monster';
import { PartySystem } from '../systems/PartySystem';
import { applyItem, isUsableOnMonster } from '../systems/ItemSystem';
import { BattleBridge, type BattleOutcome } from '../systems/BattleBridge';
import type { StoredMonster } from '../save/SaveData';
import { Ui } from './UIScene';

const STATUS_LABEL: Record<string, string> = {
  poison: 'どく',
  paralysis: 'まひ',
  sleep: 'ねむり',
  burn: 'やけど',
  freeze: 'こおり',
};

const STATUS_SHORT: Record<string, string> = {
  poison: 'DOK',
  paralysis: 'MAH',
  sleep: 'NEM',
  burn: 'YAK',
  freeze: 'KOR',
};

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export class BattleScene extends Phaser.Scene {
  private g!: Phaser.GameObjects.Graphics;
  private enemySprite!: Phaser.GameObjects.Image;
  private playerSprite!: Phaser.GameObjects.Image;
  private ballSprite!: Phaser.GameObjects.Image;
  private labels: Phaser.GameObjects.Text[] = [];

  private enemy!: StoredMonster;
  private active!: StoredMonster;
  private activeIndex = 0;

  private kind: 'wild' | 'trainer' = 'wild';
  private trainer: TrainerData | null = null;
  private trainerParty: StoredMonster[] = [];
  private trainerIndex = 0;
  private fleeAttempts = 0;
  private running = false;

  /** せんとうちゅうだけの のうりょくランク */
  private playerStages: StatStages = emptyStages();
  private enemyStages: StatStages = emptyStages();

  constructor() {
    super('BattleScene');
  }

  create(): void {
    this.g = this.add.graphics().setDepth(1);
    this.enemySprite = this.add.image(232, 62, 'm_1').setScale(2).setDepth(2);
    this.playerSprite = this.add.image(86, 148, 'm_1').setScale(2).setFlipX(true).setDepth(2);
    this.ballSprite = this.add.image(0, 0, 'ball').setScale(2).setDepth(3).setVisible(false);
    for (let i = 0; i < 8; i++) {
      this.labels.push(
        this.add
          .text(0, 0, '', { fontFamily: FONT_FAMILY, fontSize: '16px', color: paletteCss()[3] })
          .setDepth(3)
          .setVisible(false),
      );
    }
    this.events.on('wake', () => void this.begin());
    void this.begin();
  }

  // ------------------------------------------------------------ じゅんび

  private async begin(): Promise<void> {
    if (this.running) return;
    const req = BattleBridge.request;
    if (!req) {
      this.scene.switch('FieldScene');
      return;
    }
    this.running = true;
    this.fleeAttempts = 0;
    this.playerStages = emptyStages();
    this.enemyStages = emptyStages();
    this.scene.bringToTop('UIScene');

    this.kind = req.kind;
    this.trainer = null;
    this.trainerParty = [];
    this.trainerIndex = 0;

    if (req.kind === 'wild' && req.wild) {
      this.enemy = req.wild;
    } else if (req.trainerId) {
      this.trainer = getTrainer(req.trainerId);
      this.trainerParty = this.trainer.party.map((p) => createMonster(p.no, p.level));
      if (this.trainer.useRivalStarter) {
        const no = GameState.player.rivalStarter ?? 4;
        this.trainerParty.push(createMonster(no, this.trainer.rivalStarterLevel ?? 5));
      }
      if (this.trainerParty.length === 0) this.trainerParty.push(createMonster(10, 5));
      this.enemy = this.trainerParty[0];
    } else {
      this.scene.switch('FieldScene');
      this.running = false;
      return;
    }

    this.activeIndex = Math.max(0, PartySystem.firstUsableIndex());
    this.active = GameState.data.party[this.activeIndex];

    Audio.playBgm(this.kind === 'trainer' ? (this.trainer?.bgm ?? 'battle_trainer') : 'battle_wild');
    this.refresh();

    GameState.markSeen(this.enemy.speciesId);

    if (this.kind === 'wild') {
      Audio.playSe('encounter');
      await Ui.say([`あ！ やせいの ${nameOf(this.enemy)}が とびだしてきた！`]);
    } else if (this.trainer) {
      await Ui.say(this.trainer.intro);
      await Ui.say([`${this.trainer.name}は ${nameOf(this.enemy)}を くりだした！`]);
    }
    await Ui.say([`ゆけっ！ ${nameOf(this.active)}！`]);

    await this.mainLoop();
  }

  // ------------------------------------------------------------ びょうが

  private refresh(): void {
    const pal = paletteNumbers();
    this.cameras.main.setBackgroundColor(pal[0]);
    this.g.clear();
    for (const t of this.labels) t.setVisible(false);

    // じめん
    this.g.fillStyle(pal[1], 1);
    this.g.fillEllipse(232, 92, 96, 18);
    this.g.fillEllipse(86, 176, 110, 20);

    this.enemySprite.setTexture(`m_${this.enemy.speciesId}`);
    this.playerSprite.setTexture(`m_${this.active.speciesId}`);
    this.enemySprite.setVisible(true);
    this.playerSprite.setVisible(!isFainted(this.active));

    this.drawInfo(8, 12, this.enemy, false, 0);
    this.drawInfo(160, 108, this.active, true, 3);
  }

  private drawInfo(
    x: number,
    y: number,
    m: StoredMonster,
    showHpNumbers: boolean,
    labelIndex: number,
  ): void {
    const pal = paletteNumbers();
    const w = 152;
    const h = showHpNumbers ? 58 : 44;
    this.g.fillStyle(pal[3], 1);
    this.g.fillRect(x, y, w, h);
    this.g.fillStyle(pal[0], 1);
    this.g.fillRect(x + 2, y + 2, w - 4, h - 4);

    const t1 = this.labels[labelIndex];
    t1.setPosition(x + 8, y + 6).setText(`${nameOf(m)}`).setVisible(true);
    const t2 = this.labels[labelIndex + 1];
    const status = m.status ? ` ${STATUS_SHORT[m.status] ?? ''}` : '';
    t2.setPosition(x + w - 56, y + 6).setText(`:L${m.level}${status}`).setVisible(true);

    // HP バー
    const max = maxHpOf(m);
    const ratio = Math.max(0, Math.min(1, m.hp / max));
    const barX = x + 30;
    const barY = y + 28;
    const barW = 108;
    this.g.fillStyle(pal[3], 1);
    this.g.fillRect(barX - 2, barY - 2, barW + 4, 10);
    this.g.fillStyle(pal[0], 1);
    this.g.fillRect(barX, barY, barW, 6);
    this.g.fillStyle(ratio > 0.5 ? pal[2] : pal[1], 1);
    this.g.fillRect(barX, barY, Math.max(0, Math.round(barW * ratio)), 6);

    const t3 = this.labels[labelIndex + 2];
    if (showHpNumbers) {
      t3.setPosition(x + 44, y + 36).setText(`${m.hp} / ${max}`).setVisible(true);
    }
  }

  // ------------------------------------------------------------ ターン

  private async mainLoop(): Promise<void> {
    for (;;) {
      const cmd = await Ui.choose([], ['たたかう', 'どうぐ', 'モンスター', 'にげる'], {
        cancelable: false,
      });

      let playerAction: { type: 'move'; moveIndex: number } | { type: 'skip' } | null = null;

      if (cmd === 0) {
        const moveIndex = await this.chooseMove();
        if (moveIndex < 0) continue;
        playerAction = { type: 'move', moveIndex };
      } else if (cmd === 1) {
        const used = await this.useItemMenu();
        if (used === 'ended') return;
        if (!used) continue;
        playerAction = { type: 'skip' };
      } else if (cmd === 2) {
        const swapped = await this.switchMenu();
        if (!swapped) continue;
        playerAction = { type: 'skip' };
      } else if (cmd === 3) {
        if (this.kind === 'trainer') {
          await Ui.say(['トレーナーせんでは にげられない！']);
          continue;
        }
        this.fleeAttempts++;
        if (canFlee(this.active, this.enemy, this.fleeAttempts)) {
          await Ui.say(['うまく にげきれた！']);
          await this.endBattle('flee');
          return;
        }
        await Ui.say(['にげられない！']);
        playerAction = { type: 'skip' };
      }

      if (!playerAction) continue;

      const finished = await this.resolveTurn(playerAction);
      if (finished) return;
    }
  }

  /** true = せんとう しゅうりょう */
  private async resolveTurn(
    playerAction: { type: 'move'; moveIndex: number } | { type: 'skip' },
  ): Promise<boolean> {
    const playerFirst =
      effectiveSpeed(this.active, this.playerStages) >=
      effectiveSpeed(this.enemy, this.enemyStages);

    const actPlayer = async (): Promise<boolean> => {
      if (playerAction.type !== 'move') return false;
      if (isFainted(this.active)) return false;
      const act = canAct(this.active);
      if (act.message) await Ui.say([act.message]);
      if (!act.ok) return false;
      await this.performMove(this.active, this.enemy, playerAction.moveIndex, true);
      return isFainted(this.enemy);
    };

    const actEnemy = async (): Promise<boolean> => {
      if (isFainted(this.enemy) || isFainted(this.active)) return false;
      const act = canAct(this.enemy);
      if (act.message) await Ui.say([act.message]);
      if (!act.ok) return false;
      const idx = this.pickEnemyMove();
      await this.performMove(this.enemy, this.active, idx, false);
      return isFainted(this.active);
    };

    if (playerFirst) {
      if (await actPlayer()) return await this.onEnemyFainted();
      if (await actEnemy()) return await this.onPlayerFainted();
    } else {
      if (await actEnemy()) return await this.onPlayerFainted();
      if (await actPlayer()) return await this.onEnemyFainted();
    }

    // ターンの おわり: どく / やけど
    for (const m of [this.active, this.enemy]) {
      if (isFainted(m)) continue;
      const slip = endOfTurnDamage(m);
      if (!slip) continue;
      m.hp = Math.max(0, m.hp - slip.damage);
      this.refresh();
      await Ui.say([slip.message]);
      if (isFainted(m)) {
        return m === this.enemy ? await this.onEnemyFainted() : await this.onPlayerFainted();
      }
    }
    return false;
  }

  private pickEnemyMove(): number {
    const usable = this.enemy.moves.map((m, i) => ({ m, i })).filter((x) => x.m.pp > 0);
    if (usable.length === 0) return -1;
    return usable[Math.floor(Math.random() * usable.length)].i;
  }

  private async performMove(
    attacker: StoredMonster,
    defender: StoredMonster,
    moveIndex: number,
    isPlayer: boolean,
  ): Promise<void> {
    if (moveIndex < 0 || !attacker.moves[moveIndex]) {
      await Ui.say([`${nameOf(attacker)}は わざが でない！`]);
      return;
    }
    const slot = attacker.moves[moveIndex];
    const move = getMove(slot.id);
    slot.pp = Math.max(0, slot.pp - 1);

    const who = isPlayer ? '' : 'てきの ';
    await Ui.say([`${who}${nameOf(attacker)}の ${move.name}！`]);

    const aStages = isPlayer ? this.playerStages : this.enemyStages;
    const dStages = isPlayer ? this.enemyStages : this.playerStages;

    if (!moveHits(move, attacker, Math.random, aStages)) {
      await Ui.say(['しかし わざは はずれた！']);
      return;
    }

    if (move.power > 0) {
      const res = calcDamage(attacker, defender, move, Math.random, aStages, dStages);
      if (res.effectiveness === 0) {
        await Ui.say([`${nameOf(defender)}には こうかが ないようだ……`]);
        return;
      }
      defender.hp = Math.max(0, defender.hp - res.damage);
      Audio.playSe('attack');
      await this.flash(isPlayer ? this.enemySprite : this.playerSprite);
      this.refresh();
      Audio.playSe('damage');
      if (res.critical) await Ui.say(['きゅうしょに あたった！']);
      const msg = effectivenessMessage(res.effectiveness);
      if (msg) await Ui.say([msg]);
    }

    const eff = move.effect;
    if (!eff) return;

    // じょうたいいじょう
    if (eff.status && !defender.status && !isFainted(defender)) {
      const chance = eff.chance ?? 100;
      if (Math.random() * 100 < chance) {
        defender.status = eff.status;
        if (eff.status === 'sleep') defender.statusTurns = sleepTurns();
        this.refresh();
        await Ui.say([`${nameOf(defender)}は ${STATUS_LABEL[eff.status]}に なった！`]);
      }
    }

    // のうりょくへんか
    if (eff.stat && eff.stages) {
      const toSelf = eff.target === 'self';
      const target = toSelf ? attacker : defender;
      const stages = toSelf ? aStages : dStages;
      if (!isFainted(target)) {
        const changed = applyStage(stages, eff.stat, eff.stages);
        const label = STAT_LABEL[eff.stat];
        if (!changed) {
          await Ui.say([
            `${nameOf(target)}の ${label}は もう ${eff.stages > 0 ? 'あがらない' : 'さがらない'}！`,
          ]);
        } else {
          await Ui.say([
            `${nameOf(target)}の ${label}が ${eff.stages > 0 ? 'あがった' : 'さがった'}！`,
          ]);
        }
      }
    }
  }

  private async flash(sprite: Phaser.GameObjects.Image): Promise<void> {
    for (let i = 0; i < 3; i++) {
      sprite.setVisible(false);
      await delay(50);
      sprite.setVisible(true);
      await delay(50);
    }
  }

  // ------------------------------------------------------------ ひんし

  private async onEnemyFainted(): Promise<boolean> {
    this.enemySprite.setVisible(false);
    this.refresh();
    const who = this.kind === 'wild' ? 'やせいの ' : 'てきの ';
    await Ui.say([`${who}${nameOf(this.enemy)}は たおれた！`]);

    const gained = expGain(this.enemy, this.kind === 'trainer');
    await this.awardExp(gained);

    if (this.kind === 'trainer' && this.trainer) {
      this.trainerIndex++;
      if (this.trainerIndex < this.trainerParty.length) {
        this.enemy = this.trainerParty[this.trainerIndex];
        GameState.markSeen(this.enemy.speciesId);
        this.refresh();
        const isLast = this.trainerIndex === this.trainerParty.length - 1;
        if (isLast && this.trainer.finalBgm) Audio.playBgm(this.trainer.finalBgm);
        if (isLast && this.trainer.finalLine) await Ui.say(this.trainer.finalLine);
        await Ui.say([`${this.trainer.name}は ${nameOf(this.enemy)}を くりだした！`]);
        return false;
      }
      await Ui.say(this.trainer.defeat);
      GameState.addMoney(this.trainer.money);
      GameState.markTrainerDefeated(this.trainer.id);
      Audio.playSe('item');
      await Ui.say([`しょうきんとして ${this.trainer.money}えんを てにいれた！`]);
    }

    await this.runEvolutions();
    await this.endBattle('win');
    return true;
  }

  private async awardExp(amount: number): Promise<void> {
    if (isFainted(this.active)) return;
    await Ui.say([`${nameOf(this.active)}は ${amount}の けいけんちを もらった！`]);
    const levels = giveExp(this.active, amount);
    for (const lv of levels) {
      Audio.playSe('levelup');
      this.refresh();
      await Ui.say([`${nameOf(this.active)}は レベル${lv}に あがった！`]);
      const sp = getSpecies(this.active.speciesId);
      for (const moveId of movesLearnedAt(sp, lv)) {
        if (this.active.moves.some((x) => x.id === moveId)) continue;
        if (tryLearnMove(this.active, moveId)) {
          await Ui.say([`${nameOf(this.active)}は ${getMove(moveId).name}を おぼえた！`]);
        } else {
          await this.replaceMoveMenu(moveId);
        }
      }
    }
  }

  /** わざが 4つ うまっている ときの いれかえ */
  private async replaceMoveMenu(newMoveId: string): Promise<void> {
    const newMove = getMove(newMoveId);
    const who = nameOf(this.active);
    await Ui.say([
      `${who}は あたらしく ${newMove.name}を おぼえたい！`,
      'しかし わざは 4つまでしか おぼえられない。',
    ]);
    const yes = await Ui.choose(
      [`${newMove.name}の かわりに どれかを わすれさせますか？`],
      ['わすれさせる', 'おぼえない'],
    );
    if (yes !== 0) {
      await Ui.say([`${who}は ${newMove.name}を おぼえなかった。`]);
      return;
    }
    const labels = this.active.moves.map((m) => {
      const d = getMove(m.id);
      return `${d.name} (${d.type} ${d.power > 0 ? d.power : '-'})`;
    });
    const slot = await Ui.choose(['どの わざを わすれさせますか？'], [...labels, 'やめる']);
    if (slot < 0 || slot >= this.active.moves.length) {
      await Ui.say([`${who}は ${newMove.name}を おぼえなかった。`]);
      return;
    }
    const forgotten = getMove(this.active.moves[slot].id).name;
    replaceMove(this.active, slot, newMoveId);
    Audio.playSe('levelup');
    await Ui.say([
      '1、2、ポカン！',
      `${who}は ${forgotten}を わすれて ${newMove.name}を おぼえた！`,
    ]);
  }

  // ------------------------------------------------------------ しんか

  /** せんとうごに てもち ぜんいんの しんかを チェックする */
  private async runEvolutions(): Promise<void> {
    for (const m of GameState.data.party) {
      const to = evolutionTarget(m);
      if (to === null) continue;
      await this.playEvolution(m, to);
    }
  }

  private async playEvolution(m: StoredMonster, toNo: number): Promise<void> {
    const fromName = nameOf(m);
    const toName = getSpecies(toNo).name;

    // がめんを かたづけて まんなかに モンスターを だす
    this.enemySprite.setVisible(false);
    this.playerSprite.setVisible(false);
    this.g.clear();
    for (const t of this.labels) t.setVisible(false);
    Audio.stopBgm();

    const star = this.add
      .image(160, 96, `m_${m.speciesId}`)
      .setScale(3)
      .setDepth(4)
      .setFlipX(false);

    await Ui.say(['おや……？', `${fromName}の ようすが……！`]);
    Audio.playSe('evolve');

    // てんめつ しながら すこしずつ おおきく / ちいさく
    for (let i = 0; i < 12; i++) {
      const showNew = i % 2 === 1;
      star.setTexture(`m_${showNew ? toNo : m.speciesId}`);
      const scale = 3 + Math.sin(i * 0.9) * 0.6;
      star.setScale(scale);
      await delay(150 - i * 8);
    }
    star.setTexture(`m_${toNo}`);
    star.setScale(3);
    Audio.playSe('catch');
    await delay(400);

    const learned = evolveMonster(m, toNo);
    GameState.markSeen(toNo);
    GameState.markCaught(toNo);

    await Ui.say([`おめでとう！ ${fromName}は ${toName}に しんかした！`]);
    for (const id of learned) {
      await Ui.say([`${toName}は ${getMove(id).name}を おぼえた！`]);
    }
    star.destroy();
  }

  private async onPlayerFainted(): Promise<boolean> {
    this.playerSprite.setVisible(false);
    this.refresh();
    await Ui.say([`${nameOf(this.active)}は たおれてしまった！`]);

    if (PartySystem.hasUsable()) {
      const ok = await this.switchMenu(true);
      if (ok) return false;
    }

    await Ui.say(['めのまえが まっくらに なった……']);
    const lost = Math.floor(GameState.player.money / 2);
    GameState.addMoney(-lost);
    PartySystem.healAll();
    await Ui.say([`おかねを ${lost}えん おとしてしまった……`]);
    await this.endBattle('lose');
    return true;
  }

  // ------------------------------------------------------------ メニュー

  private async chooseMove(): Promise<number> {
    const list = this.active.moves.map((m) => {
      const d = getMove(m.id);
      return `${d.name} ${m.pp}/${d.pp}`;
    });
    if (list.length === 0) return -1;
    const i = await Ui.choose([], list);
    if (i < 0) return -1;
    if (this.active.moves[i].pp <= 0) {
      await Ui.say(['その わざは PPが たりない！']);
      return -1;
    }
    return i;
  }

  private async switchMenu(forced = false): Promise<boolean> {
    const party = GameState.data.party;
    const labels = party.map(
      (m, i) =>
        `${nameOf(m)} L${m.level} ${m.hp}/${maxHpOf(m)}${i === this.activeIndex ? ' *' : ''}`,
    );
    for (;;) {
      const i = await Ui.choose(
        forced ? ['つぎに どの モンスターを だしますか？'] : [],
        labels,
        { cancelable: !forced },
      );
      if (i < 0) return false;
      if (i === this.activeIndex && !forced) {
        await Ui.say([`${nameOf(party[i])}は すでに たたかっている！`]);
        continue;
      }
      if (isFainted(party[i])) {
        await Ui.say([`${nameOf(party[i])}には たたかう ちからが ない！`]);
        continue;
      }
      this.activeIndex = i;
      this.active = party[i];
      this.refresh();
      await Ui.say([`ゆけっ！ ${nameOf(this.active)}！`]);
      return true;
    }
  }

  /** false = なにもしなかった / true = ターンを つかった / 'ended' = せんとうしゅうりょう */
  private async useItemMenu(): Promise<boolean | 'ended'> {
    const owned = Object.keys(GameState.data.items).filter(
      (id) => ITEMS[id]?.usableInBattle && GameState.itemCount(id) > 0,
    );
    if (owned.length === 0) {
      await Ui.say(['どうぐを もっていない。']);
      return false;
    }
    const labels = owned.map((id) => `${getItem(id).name} × ${GameState.itemCount(id)}`);
    const i = await Ui.choose([], labels);
    if (i < 0) return false;
    const id = owned[i];
    const item = getItem(id);

    if (item.kind === 'ball') {
      if (this.kind === 'trainer') {
        await Ui.say(['ひとの モンスターを とるなんて だめだ！']);
        return false;
      }
      GameState.addItem(id, -1);
      const caught = await this.throwBall(item.ballBonus ?? 1);
      if (caught) return 'ended';
      return true;
    }

    if (isUsableOnMonster(id)) {
      // げんきのかけら など、ひんしの なかまにも つかえる どうぐが あるので
      // だれに つかうか えらべる ようにする
      const party = GameState.data.party;
      let targetIndex = this.activeIndex;
      if (party.length > 1) {
        const pick = await Ui.choose(
          ['だれに つかいますか？'],
          party.map((m) => `${nameOf(m)} ${m.hp}/${maxHpOf(m)}`),
        );
        if (pick < 0) return false;
        targetIndex = pick;
      }
      const result = applyItem(id, party[targetIndex]);
      if (!result.ok) {
        await Ui.say([result.message]);
        return false;
      }
      GameState.addItem(id, -1);
      Audio.playSe('heal');
      this.refresh();
      await Ui.say([result.message]);
      return true;
    }

    await Ui.say(['いま つかっても いみが なさそうだ。']);
    return false;
  }

  // ------------------------------------------------------------ ほかく

  private async throwBall(bonus: number): Promise<boolean> {
    Audio.playSe('ball_throw');
    this.ballSprite.setPosition(70, 150).setVisible(true);
    this.tweens.add({
      targets: this.ballSprite,
      x: 232,
      y: 58,
      duration: 420,
      ease: 'Quad.easeOut',
    });
    await Ui.say([`${GameState.player.name}は ハルボールを なげた！`]);
    this.enemySprite.setVisible(false);
    this.ballSprite.setPosition(232, 86);

    const result = attemptCatch(this.enemy, bonus);

    for (let i = 0; i < Math.max(1, result.shakes); i++) {
      await delay(420);
      Audio.playSe('ball_shake');
      this.ballSprite.setAngle(-18);
      await delay(90);
      this.ballSprite.setAngle(18);
      await delay(90);
      this.ballSprite.setAngle(0);
    }
    await delay(300);

    if (!result.caught) {
      this.ballSprite.setVisible(false);
      this.enemySprite.setVisible(true);
      this.refresh();
      const msg =
        result.shakes >= 3
          ? 'もうすこしだったのに！'
          : result.shakes >= 1
            ? 'あ！ ボールから でてきてしまった！'
            : 'ぜんぜん だめみたいだ……';
      await Ui.say([msg]);
      return false;
    }

    Audio.playSe('catch');
    this.ballSprite.setVisible(false);
    const name = nameOf(this.enemy);
    await Ui.say([`やった！ ${name}を つかまえた！`]);

    GameState.markCaught(this.enemy.speciesId);
    const where = PartySystem.add(this.enemy);
    if (where === 'box') {
      await Ui.say([`てもちが いっぱいなので ${name}は ほかんシステムに おくられた。`]);
    }
    await this.endBattle('caught');
    return true;
  }

  // ------------------------------------------------------------ しゅうりょう

  private async endBattle(outcome: BattleOutcome): Promise<void> {
    this.running = false;
    Audio.stopBgm();
    if (outcome === 'lose') {
      // ふっかつちてん (Phase 4 で かいふくしせつが きろくします)
      const p = GameState.player;
      GameState.setPosition(p.healMap, p.healX, p.healY, 'down');
    }
    BattleBridge.finish(outcome);
    this.scene.switch('FieldScene');
  }
}
