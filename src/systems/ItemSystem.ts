/**
 * どうぐを つかう しょり。
 *
 * せんとうちゅうでも フィールドでも、おなじ この しょりを つかいます。
 * (2かしょに おなじ コードを かくと、かたほうだけ なおして
 *  うごきが ちがう…… という バグに なりやすいため)
 */

import { getItem } from '../data/items';
import type { StoredMonster } from '../save/SaveData';
import { isFainted, maxHpOf, nameOf } from './monster';

export interface UseResult {
  /** じっさいに つかえたか (false なら どうぐは へらない) */
  ok: boolean;
  message: string;
}

export function applyItem(itemId: string, target: StoredMonster): UseResult {
  const item = getItem(itemId);
  const max = maxHpOf(target);
  const name = nameOf(target);
  const cures: string[] = item.cures ?? [];

  switch (item.kind) {
    case 'heal': {
      if (isFainted(target)) {
        return { ok: false, message: `${name}は ひんしだ。げんきのかけらを つかおう。` };
      }
      const canCure = cures.length > 0 && target.status !== null;
      if (target.hp >= max && !canCure) {
        return { ok: false, message: `${name}の HPは まんたんだ。` };
      }
      const heal = item.healHp ?? 0;
      target.hp = Math.min(max, target.hp + (heal >= 999 ? max : heal));
      if (canCure) target.status = null;
      target.statusTurns = undefined;
      return { ok: true, message: `${name}の HPが かいふくした！` };
    }

    case 'cure': {
      if (!target.status || !cures.includes(target.status)) {
        return { ok: false, message: 'それを つかっても いみが なさそうだ。' };
      }
      target.status = null;
      target.statusTurns = undefined;
      return { ok: true, message: `${name}は げんきに なった！` };
    }

    case 'revive': {
      if (!isFainted(target)) {
        return { ok: false, message: `${name}は まだ たたかえる。` };
      }
      const full = itemId === 'max_revive';
      target.hp = full ? max : Math.max(1, Math.floor(max / 2));
      target.status = null;
      target.statusTurns = undefined;
      return { ok: true, message: `${name}は げんきを とりもどした！` };
    }

    default:
      return { ok: false, message: 'いま つかっても いみが なさそうだ。' };
  }
}

/** その どうぐは モンスターに つかう タイプか */
export function isUsableOnMonster(itemId: string): boolean {
  const kind = getItem(itemId).kind;
  return kind === 'heal' || kind === 'cure' || kind === 'revive';
}
