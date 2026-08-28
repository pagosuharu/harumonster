/**
 * さいしょに 1かいだけ うごく シーン。
 * がぞうを よみこんで、マップデータに まちがいが ないか しらべます。
 */

import Phaser from 'phaser';
import type { PreparedAsset } from '../game/assets';
import { MAPS } from '../data/maps';
import { validateMap } from '../systems/MapSystem';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const assets = (this.registry.get('assets') ?? []) as PreparedAsset[];
    for (const a of assets) {
      this.load.spritesheet(a.key, a.dataUrl, {
        frameWidth: a.frameWidth,
        frameHeight: a.frameHeight,
      });
    }
  }

  create(): void {
    // マップの かきまちがいを コンソールに しらせる
    const problems: string[] = [];
    for (const map of Object.values(MAPS)) problems.push(...validateMap(map));
    if (problems.length > 0) {
      console.warn('マップデータの もんだい:\n' + problems.join('\n'));
    }
    this.scene.start('TitleScene');
  }
}
