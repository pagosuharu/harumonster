/**
 * フィールドと せんとうを つなぐ ばしょ。
 *
 * Phaser の シーンきりかえでは データを わたしにくいので、
 * ここに いっとき あずけます。
 */

import type { StoredMonster } from '../save/SaveData';

export type BattleKind = 'wild' | 'trainer';
export type BattleOutcome = 'win' | 'lose' | 'caught' | 'flee';

export interface BattleRequest {
  kind: BattleKind;
  /** やせいせん のとき */
  wild?: StoredMonster;
  /** トレーナーせん のとき */
  trainerId?: string;
}

class BattleBridgeClass {
  request: BattleRequest | null = null;
  private resolver: ((r: BattleOutcome) => void) | null = null;

  /** フィールドがわ から よぶ。せんとうが おわるまで まちます */
  begin(req: BattleRequest): Promise<BattleOutcome> {
    this.request = req;
    return new Promise((resolve) => {
      this.resolver = resolve;
    });
  }

  /** せんとうがわ から よぶ */
  finish(outcome: BattleOutcome): void {
    const r = this.resolver;
    this.resolver = null;
    this.request = null;
    if (r) r(outcome);
  }
}

export const BattleBridge = new BattleBridgeClass();
