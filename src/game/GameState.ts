/**
 * いま すすんでいる ゲームの じょうたい。
 * セーブするときは この なかみを そのまま かきだします。
 */

import type { Dir } from '../types';
import { createNewSave, type SaveData, type StoredMonster } from '../save/SaveData';

class GameStateClass {
  data: SaveData = createNewSave();
  /** このかいの プレイで たまった じかん */
  private sessionStart = Date.now();

  reset(name?: string): void {
    this.data = createNewSave(name);
    this.sessionStart = Date.now();
  }

  loadFrom(save: SaveData): void {
    this.data = save;
    this.sessionStart = Date.now();
  }

  /** セーブする ちょくぜんに よぶ */
  snapshot(): SaveData {
    this.data.playTimeMs += Date.now() - this.sessionStart;
    this.sessionStart = Date.now();
    this.data.savedAt = Date.now();
    this.data.version = this.data.version || 1;
    return this.data;
  }

  get playTimeMs(): number {
    return this.data.playTimeMs + (Date.now() - this.sessionStart);
  }

  // ------------------------------------------------------------ フラグ

  getFlag(name: string): boolean {
    return this.data.flags[name] === true;
  }

  setFlag(name: string, value = true): void {
    if (value) this.data.flags[name] = true;
    else delete this.data.flags[name];
  }

  getVar(name: string): number {
    return this.data.vars[name] ?? 0;
  }

  setVar(name: string, value: number): void {
    this.data.vars[name] = value;
  }

  // ------------------------------------------------------------ プレイヤー

  get player() {
    return this.data.player;
  }

  setPosition(mapId: string, x: number, y: number, dir?: Dir): void {
    this.data.player.mapId = mapId;
    this.data.player.x = x;
    this.data.player.y = y;
    if (dir) this.data.player.dir = dir;
  }

  addMoney(delta: number): void {
    this.data.player.money = Math.max(0, Math.min(999999, this.data.player.money + delta));
  }

  // ------------------------------------------------------------ アイテム

  addItem(id: string, count = 1): void {
    this.data.items[id] = (this.data.items[id] ?? 0) + count;
    if (this.data.items[id] <= 0) delete this.data.items[id];
  }

  itemCount(id: string): number {
    return this.data.items[id] ?? 0;
  }

  // ------------------------------------------------------------ ずかん

  markSeen(no: number): void {
    const k = String(no);
    if (this.data.dex[k] !== 'caught') this.data.dex[k] = 'seen';
  }

  markCaught(no: number): void {
    this.data.dex[String(no)] = 'caught';
  }

  dexState(no: number): 'unknown' | 'seen' | 'caught' {
    return this.data.dex[String(no)] ?? 'unknown';
  }

  // ------------------------------------------------------------ てもち

  get party(): StoredMonster[] {
    return this.data.party;
  }

  hasBadge(id: string): boolean {
    return this.data.badges.includes(id);
  }

  addBadge(id: string): void {
    if (!this.hasBadge(id)) this.data.badges.push(id);
  }

  isTrainerDefeated(id: string): boolean {
    return this.data.defeatedTrainers.includes(id);
  }

  markTrainerDefeated(id: string): void {
    if (!this.isTrainerDefeated(id)) this.data.defeatedTrainers.push(id);
  }
}

export const GameState = new GameStateClass();
