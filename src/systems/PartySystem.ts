/**
 * てもち (さいだい6ひき) と ほかんボックスの かんり。
 * 7ひきめ からは じどうで ボックスへ おくられます。
 */

import { PARTY_MAX } from '../game/constants';
import { GameState } from '../game/GameState';
import type { StoredMonster } from '../save/SaveData';
import { healFull, isFainted } from './monster';

export const PartySystem = {
  /** つかまえた モンスターを くわえる。ボックスへ いったら 'box' */
  add(monster: StoredMonster): 'party' | 'box' {
    if (GameState.data.party.length < PARTY_MAX) {
      GameState.data.party.push(monster);
      return 'party';
    }
    GameState.data.box.push(monster);
    return 'box';
  },

  /** せんとうに だせる モンスターが いるか */
  hasUsable(): boolean {
    return GameState.data.party.some((m) => !isFainted(m));
  },

  firstUsableIndex(): number {
    return GameState.data.party.findIndex((m) => !isFainted(m));
  },

  /** ぜんいん かいふく (かいふくしせつ) */
  healAll(): void {
    for (const m of GameState.data.party) healFull(m);
  },

  swap(a: number, b: number): void {
    const party = GameState.data.party;
    if (a < 0 || b < 0 || a >= party.length || b >= party.length) return;
    [party[a], party[b]] = [party[b], party[a]];
  },
};
