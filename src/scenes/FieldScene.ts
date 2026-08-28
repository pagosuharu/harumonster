/**
 * フィールド (マップを あるく ぶぶん)。
 *
 * うごきは むかしの RPG と おなじ「マスめ たんい」。
 * 1マスを 16フレーム (やく 0.27びょう) かけて あるきます。
 */

import Phaser from 'phaser';
import { Audio } from '../audio/AudioManager';
import { PERSON_FRAMES } from '../game/assets';
import { TILE, TURN_FRAMES, WALK_FRAMES, WORLD_ZOOM } from '../game/constants';
import { FixedStep } from '../game/FixedStep';
import { GameState } from '../game/GameState';
import { Input } from '../input/InputManager';
import { getMap } from '../data/maps';
import { getEncounterTable, rollEncounter } from '../data/encounters';
import { createMonster } from '../systems/monster';
import { BattleBridge } from '../systems/BattleBridge';
import { PartySystem } from '../systems/PartySystem';
import {
  applyVariants,
  DIR_VECTOR,
  fieldItemAt,
  interactAt,
  isEncounterTile,
  isTilePassable,
  mapHeight,
  mapWidth,
  signAt,
  stepFrom,
  tileAt,
  warpAt,
  oppositeDir,
} from '../systems/MapSystem';
import { getItem } from '../data/items';
import { FONT_FAMILY } from '../game/constants';
import { Ui } from './UIScene';
import { startEnding } from './EndingScene';
import { runScript } from '../systems/EventManager';
import type { Command, Dir, MapData, NpcData } from '../types';

function delayMs(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

interface LiveNpc {
  data: NpcData;
  sprite: Phaser.GameObjects.Image;
  /** いまの いち。data は かきかえない (セーブデータを よごさない ため) */
  x: number;
  y: number;
  dir: Dir;
  timer: number;
}

export class FieldScene extends Phaser.Scene {
  /** データそのまま の マップ */
  private baseMap!: MapData;
  /** フラグを はんえいした マップ (じっさいに つかう ほう) */
  private map!: MapData;
  private itemLayer!: Phaser.GameObjects.Container;
  private alertMark!: Phaser.GameObjects.Text;
  private tileLayer!: Phaser.GameObjects.Container;
  private npcLayer!: Phaser.GameObjects.Container;
  private player!: Phaser.GameObjects.Image;

  private tileX = 0;
  private tileY = 0;
  private dir: Dir = 'down';

  private moving = false;
  private moveProgress = 0;
  private moveFrom = { x: 0, y: 0 };
  private moveTo = { x: 0, y: 0 };
  private walkCounter = 0;
  private turnDelay = 0;

  private npcs: LiveNpc[] = [];
  private scriptRunning = false;
  private transitioning = false;
  private warpImmune: { x: number; y: number } | null = null;

  private stepper = new FixedStep();

  constructor() {
    super('FieldScene');
  }

  create(): void {
    this.tileLayer = this.add.container(0, 0).setDepth(0);
    this.itemLayer = this.add.container(0, 0).setDepth(3);
    this.npcLayer = this.add.container(0, 0).setDepth(4);
    this.alertMark = this.add
      .text(0, 0, '！', { fontFamily: FONT_FAMILY, fontSize: '16px', color: '#000000' })
      .setOrigin(0.5, 1)
      .setDepth(6)
      .setVisible(false);

    this.player = this.add.image(0, 0, 'p_player', PERSON_FRAMES.down).setDepth(5);

    const p = GameState.player;
    this.tileX = p.x;
    this.tileY = p.y;
    this.dir = p.dir;

    this.cameras.main.setZoom(WORLD_ZOOM);
    this.loadMap(p.mapId, p.x, p.y, p.dir);

    if (!this.scene.isActive('UIScene')) this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');

    // せんとうから もどってきた ときの しょり
    this.events.on('wake', () => this.onWake());
  }

  /** せんとうなどで ねむっていた シーンが おきたとき */
  private onWake(): void {
    this.scene.bringToTop('UIScene');
    const p = GameState.player;
    if (p.mapId !== this.map.id || p.x !== this.tileX || p.y !== this.tileY) {
      this.loadMap(p.mapId, p.x, p.y, p.dir);
    } else {
      Audio.playBgm(this.map.bgm);
    }
  }

  // ------------------------------------------------------------ マップ

  private loadMap(id: string, x: number, y: number, dir: Dir): void {
    this.baseMap = getMap(id);
    this.map = applyVariants(this.baseMap, (f) => GameState.getFlag(f));
    this.tileX = x;
    this.tileY = y;
    this.dir = dir;
    this.moving = false;
    this.moveProgress = 0;
    this.warpImmune = { x, y };

    this.buildTiles();
    this.buildItems();
    this.buildNpcs();

    this.player.setPosition(x * TILE + TILE / 2, y * TILE + TILE / 2);
    this.updatePlayerFrame();

    const w = mapWidth(this.map) * TILE;
    const h = mapHeight(this.map) * TILE;
    this.cameras.main.setBounds(0, 0, w, h);
    this.cameras.main.startFollow(this.player, true, 1, 1);
    this.cameras.main.centerOn(this.player.x, this.player.y);

    GameState.setPosition(id, x, y, dir);
    Audio.playBgm(this.map.bgm);

    // その マップに はいった ときの しょり (フラグの リセットなど)
    if (this.map.onEnter && this.map.onEnter.length > 0) {
      void this.runInteract(this.map.onEnter);
    }
  }

  private buildTiles(): void {
    this.tileLayer.removeAll(true);
    for (let y = 0; y < this.map.layout.length; y++) {
      const row = this.map.layout[y];
      for (let x = 0; x < row.length; x++) {
        const t = tileAt(this.map, x, y);
        if (!t) continue;
        const img = this.add.image(x * TILE + TILE / 2, y * TILE + TILE / 2, 'tiles', t.index);
        this.tileLayer.add(img);
      }
    }
  }

  /** フラグが かわったあとに マップと NPC を つくりなおす */
  private rebuild(): void {
    this.map = applyVariants(this.baseMap, (f) => GameState.getFlag(f));
    this.buildTiles();
    this.buildItems();
    this.buildNpcs();
  }

  private buildItems(): void {
    this.itemLayer.removeAll(true);
    for (const item of this.map.items ?? []) {
      if (GameState.getFlag(item.flag)) continue;
      const img = this.add.image(item.x * TILE + TILE / 2, item.y * TILE + TILE / 2, 'ball');
      this.itemLayer.add(img);
    }
  }

  private buildNpcs(): void {
    this.npcLayer.removeAll(true);
    this.npcs = [];
    for (const data of this.map.npcs ?? []) {
      if (data.hideIfFlag && GameState.getFlag(data.hideIfFlag)) continue;
      if (data.showIfFlag && !GameState.getFlag(data.showIfFlag)) continue;
      const dir = data.dir ?? 'down';
      const sprite = this.add.image(
        data.x * TILE + TILE / 2,
        data.y * TILE + TILE / 2,
        `p_${data.sprite}`,
        PERSON_FRAMES[dir],
      );
      this.npcLayer.add(sprite);
      this.npcs.push({
        data,
        sprite,
        x: data.x,
        y: data.y,
        dir,
        timer: 60 + Math.floor(Math.random() * 120),
      });
    }
  }

  // ------------------------------------------------------------ ループ

  update(_time: number, delta: number): void {
    this.stepper.run(delta, () => this.step());
  }

  private step(): void {
    if (this.transitioning) return;

    if (this.moving) {
      this.advanceMove();
      return;
    }

    if (this.scriptRunning || Ui.busy) {
      this.updatePlayerFrame();
      return;
    }

    this.updateNpcs();

    if (Input.justPressed('start')) {
      void Ui.openMainMenu();
      return;
    }

    if (Input.justPressed('a')) {
      this.interact();
      return;
    }

    const want = Input.heldDirection();
    if (!want) {
      this.turnDelay = 0;
      this.updatePlayerFrame();
      return;
    }

    if (want !== this.dir) {
      this.dir = want;
      this.turnDelay = TURN_FRAMES;
      this.updatePlayerFrame();
      return;
    }

    if (this.turnDelay > 0) {
      this.turnDelay--;
      return;
    }

    this.tryMove(want);
  }

  private updateNpcs(): void {
    for (const npc of this.npcs) {
      if (npc.data.move !== 'random') continue;
      npc.timer--;
      if (npc.timer <= 0) {
        npc.timer = 120 + Math.floor(Math.random() * 180);
        const dirs: Dir[] = ['down', 'up', 'left', 'right'];
        npc.dir = dirs[Math.floor(Math.random() * dirs.length)];
        npc.sprite.setFrame(PERSON_FRAMES[npc.dir]);
      }
    }
  }

  private tryMove(dir: Dir): void {
    const target = stepFrom(this.tileX, this.tileY, dir);
    const blockedByTile = !isTilePassable(this.map, target.x, target.y);
    const blockedByNpc = this.npcs.some((n) => n.x === target.x && n.y === target.y);
    if (blockedByTile || blockedByNpc) {
      Audio.playSe('bump');
      this.turnDelay = TURN_FRAMES;
      return;
    }
    this.moving = true;
    this.moveProgress = 0;
    this.moveFrom = { x: this.tileX, y: this.tileY };
    this.moveTo = target;
  }

  private advanceMove(): void {
    this.moveProgress++;
    this.walkCounter++;
    const t = this.moveProgress / WALK_FRAMES;
    const fx = this.moveFrom.x * TILE + TILE / 2;
    const fy = this.moveFrom.y * TILE + TILE / 2;
    const tx = this.moveTo.x * TILE + TILE / 2;
    const ty = this.moveTo.y * TILE + TILE / 2;
    this.player.setPosition(Math.round(fx + (tx - fx) * t), Math.round(fy + (ty - fy) * t));
    this.updatePlayerFrame();

    if (this.moveProgress >= WALK_FRAMES) {
      this.moving = false;
      this.tileX = this.moveTo.x;
      this.tileY = this.moveTo.y;
      GameState.setPosition(this.map.id, this.tileX, this.tileY, this.dir);
      if (this.warpImmune && (this.warpImmune.x !== this.tileX || this.warpImmune.y !== this.tileY)) {
        this.warpImmune = null;
      }
      this.onArrive();
    }
  }

  private onArrive(): void {
    // こおりの ゆか: おなじ ほうこうへ すべりつづける
    const here = tileAt(this.map, this.tileX, this.tileY);
    if (here?.slippery) {
      const next = stepFrom(this.tileX, this.tileY, this.dir);
      const blocked =
        !isTilePassable(this.map, next.x, next.y) ||
        this.npcs.some((n) => n.x === next.x && n.y === next.y);
      if (!blocked) {
        this.moving = true;
        this.moveProgress = 0;
        this.moveFrom = { x: this.tileX, y: this.tileY };
        this.moveTo = next;
        return;
      }
    }

    const warp = warpAt(this.map, this.tileX, this.tileY);
    if (warp && !this.warpImmune) {
      this.doWarp(warp.toMap, warp.toX, warp.toY, warp.toDir ?? this.dir);
      return;
    }
    if (this.checkTrainers()) return;
    this.checkEncounter();
  }

  // ------------------------------------------------------- トレーナー

  /** しやに はいっている トレーナーが いれば しょうぶを はじめる */
  private checkTrainers(): boolean {
    if (this.scriptRunning || this.transitioning) return false;
    for (const npc of this.npcs) {
      const id = npc.data.trainer;
      if (!id) continue;
      if (GameState.isTrainerDefeated(id)) continue;
      const dist = this.sightDistance(npc);
      if (dist < 0) continue;
      void this.runTrainerEncounter(npc, dist);
      return true;
    }
    return false;
  }

  /**
   * トレーナーから しゅじんこうが みえるか。
   * みえたら その きょり、みえなければ -1 を かえす。
   */
  private sightDistance(npc: LiveNpc): number {
    const range = npc.data.sight ?? 4;
    if (range <= 0) return -1;
    const v = DIR_VECTOR[npc.dir];
    for (let d = 1; d <= range; d++) {
      const x = npc.x + v.dx * d;
      const y = npc.y + v.dy * d;
      if (x === this.tileX && y === this.tileY) return d;
      // とちゅうに かべや ほかの NPC が あれば みえない
      if (!isTilePassable(this.map, x, y)) return -1;
      if (this.npcs.some((n) => n !== npc && n.x === x && n.y === y)) return -1;
    }
    return -1;
  }

  private async runTrainerEncounter(npc: LiveNpc, distance: number): Promise<void> {
    this.scriptRunning = true;
    const trainerId = npc.data.trainer!;

    // 「！」を だす
    Audio.playSe('encounter');
    this.alertMark.setPosition(npc.sprite.x, npc.sprite.y - TILE / 2 - 2).setVisible(true);
    await delayMs(600);
    this.alertMark.setVisible(false);

    // しゅじんこうの てまえまで あるいてくる
    const v = DIR_VECTOR[npc.dir];
    for (let i = 0; i < distance - 1; i++) {
      npc.x += v.dx;
      npc.y += v.dy;
      npc.sprite.setPosition(npc.x * TILE + TILE / 2, npc.y * TILE + TILE / 2);
      npc.sprite.setFrame(PERSON_FRAMES[npc.dir] + (i % 2));
      await delayMs(180);
    }
    npc.sprite.setFrame(PERSON_FRAMES[npc.dir]);

    // しゅじんこうも トレーナーの ほうを むく
    this.dir = oppositeDir(npc.dir);
    this.updatePlayerFrame();

    const result = await this.startTrainerBattle(trainerId);
    if (result === 'win' && npc.data.afterWin) {
      await this.runCommands(npc.data.afterWin);
    }
    this.rebuild();
    this.scriptRunning = false;
  }

  // ------------------------------------------------------- くさむら

  private checkEncounter(): void {
    const anywhere = this.map.encounterEverywhere === true;
    if (!anywhere && !isEncounterTile(this.map, this.tileX, this.tileY)) return;
    const table = getEncounterTable(this.map.encounterTable);
    if (!table) return;
    if (!PartySystem.hasUsable()) return; // モンスターを もっていないと でない
    if (Math.random() * 100 >= table.chance) return;
    const roll = rollEncounter(table);
    if (!roll) return;
    void this.startWildBattle(roll.no, roll.level);
  }

  private async startWildBattle(no: number, level: number): Promise<void> {
    this.scriptRunning = true;
    const wild = createMonster(no, level);
    const promise = BattleBridge.begin({ kind: 'wild', wild });
    this.scene.switch('BattleScene');
    await promise;
    this.scriptRunning = false;
  }

  private async startTrainerBattle(id: string): Promise<string> {
    const promise = BattleBridge.begin({ kind: 'trainer', trainerId: id });
    this.scene.switch('BattleScene');
    return promise;
  }

  /** イベントで きまった やせいモンスターと たたかう (でんせつ など) */
  private async startScriptedWild(no: number, level: number): Promise<string> {
    const promise = BattleBridge.begin({ kind: 'wild', wild: createMonster(no, level) });
    this.scene.switch('BattleScene');
    return promise;
  }

  private doWarp(mapId: string, x: number, y: number, dir: Dir): void {
    this.transitioning = true;
    Audio.playSe('door');
    const cam = this.cameras.main;
    const finish = () => {
      this.loadMap(mapId, x, y, dir);
      this.transitioning = false;
      if (typeof cam.fadeIn === 'function') cam.fadeIn(160, 0, 0, 0);
    };
    if (typeof cam.fadeOut === 'function') {
      cam.once('camerafadeoutcomplete', finish);
      cam.fadeOut(160, 0, 0, 0);
    } else {
      finish();
    }
  }

  private updatePlayerFrame(): void {
    const base = PERSON_FRAMES[this.dir];
    const phase = this.moving ? Math.floor(this.walkCounter / 8) % 2 : 0;
    this.player.setFrame(base + phase);
  }

  // ------------------------------------------------------------ そうさ

  private interact(): void {
    const front = stepFrom(this.tileX, this.tileY, this.dir);

    const npc = this.npcs.find((n) => n.x === front.x && n.y === front.y);
    if (npc) {
      // はなしかけられた NPC は こちらを むく
      npc.dir = oppositeDir(this.dir);
      npc.sprite.setFrame(PERSON_FRAMES[npc.dir]);
      void this.runNpcScript(npc);
      return;
    }

    const sign = signAt(this.map, front.x, front.y);
    if (sign) {
      void this.runLines(sign.lines);
      return;
    }

    const lever = interactAt(this.map, front.x, front.y);
    if (lever) {
      void this.runInteract(lever.script);
      return;
    }

    // ゆかに おちている どうぐ (まえの マス と いまの マス どちらでも ひろえる)
    const item =
      fieldItemAt(this.map, front.x, front.y) ?? fieldItemAt(this.map, this.tileX, this.tileY);
    if (item && !GameState.getFlag(item.flag)) {
      void this.pickUpItem(item.item, item.count ?? 1, item.flag);
      return;
    }
  }

  private async runInteract(script: Command[]): Promise<void> {
    this.scriptRunning = true;
    await this.runCommands(script);
    this.rebuild();
    this.scriptRunning = false;
  }

  private async pickUpItem(itemId: string, count: number, flag: string): Promise<void> {
    this.scriptRunning = true;
    GameState.setFlag(flag);
    GameState.addItem(itemId, count);
    Audio.playSe('item');
    this.buildItems();
    const name = getItem(itemId).name;
    await Ui.say([
      count > 1 ? `${name}を ${count}こ みつけた！` : `${name}を みつけた！`,
    ]);
    this.scriptRunning = false;
  }

  /** データの めいれいを じっこうする */
  private async runCommands(script: Command[]): Promise<void> {
    await runScript(script, {
      warp: (map, x, y, d) => this.doWarp(map, x, y, d ?? 'down'),
      battle: (id) => this.startTrainerBattle(id),
      wildBattle: (no, level) => this.startScriptedWild(no, level),
      ending: () => startEnding(this),
      faceNpc: (id, d) => {
        const target = this.npcs.find((n) => n.data.id === id);
        if (target) {
          target.dir = d;
          target.sprite.setFrame(PERSON_FRAMES[d]);
        }
      },
    });
  }

  private async runLines(lines: string[]): Promise<void> {
    this.scriptRunning = true;
    Audio.playSe('confirm');
    await Ui.say(lines);
    this.scriptRunning = false;
  }

  private async runNpcScript(npc: LiveNpc): Promise<void> {
    this.scriptRunning = true;
    const trainerId = npc.data.trainer;
    const wasDefeated = trainerId ? GameState.isTrainerDefeated(trainerId) : true;
    try {
      await this.runCommands(npc.data.script);
      // ジムリーダーなど、はなしかけて はじまる しょうぶに かった ばあい
      if (trainerId && !wasDefeated && GameState.isTrainerDefeated(trainerId) && npc.data.afterWin) {
        await this.runCommands(npc.data.afterWin);
      }
    } catch (e) {
      console.error('イベントで エラー', e);
    }
    // フラグが かわって マップや NPC が かわる ことが あるので つくりなおす
    this.rebuild();
    this.scriptRunning = false;
  }
}
