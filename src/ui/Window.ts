/**
 * むかしの RPG ふうの ウインドウわく。
 */

import Phaser from 'phaser';
import { paletteNumbers } from '../game/palette';

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function drawWindow(g: Phaser.GameObjects.Graphics, r: WindowRect): void {
  const pal = paletteNumbers();
  g.fillStyle(pal[3], 1);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle(pal[0], 1);
  g.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  g.lineStyle(2, pal[3], 1);
  g.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
  // よっかどを すこし けずって かどまるに みせる
  g.fillStyle(pal[3], 1);
  g.fillRect(r.x + 2, r.y + 2, 2, 2);
  g.fillRect(r.x + r.w - 4, r.y + 2, 2, 2);
  g.fillRect(r.x + 2, r.y + r.h - 4, 2, 2);
  g.fillRect(r.x + r.w - 4, r.y + r.h - 4, 2, 2);
}
