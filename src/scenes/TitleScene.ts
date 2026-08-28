/**
 * タイトルがめん。
 *
 * iPhone は「ユーザーが さわるまで おとが ならない」ため、
 * さいしょの タップで AudioContext を ひらいてから BGM を ならします。
 */

import Phaser from 'phaser';
import { Audio } from '../audio/AudioManager';
import { FONT_FAMILY, SCREEN_H, SCREEN_W } from '../game/constants';
import { GameState } from '../game/GameState';
import { paletteCss, paletteNumbers } from '../game/palette';
import { Input } from '../input/InputManager';
import { SaveManager } from '../save/SaveManager';
import { formatPlayTime } from '../save/SaveData';
import { Ui } from './UIScene';

export class TitleScene extends Phaser.Scene {
  private started = false;
  private prompt!: Phaser.GameObjects.Text;
  private blinkTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    const pal = paletteNumbers();
    const css = paletteCss();

    this.cameras.main.setBackgroundColor(pal[0]);

    const g = this.add.graphics();
    g.fillStyle(pal[1], 1);
    g.fillRect(0, 96, SCREEN_W, 64);
    g.fillStyle(pal[3], 1);
    g.fillRect(0, 92, SCREEN_W, 4);
    g.fillRect(0, 160, SCREEN_W, 4);

    this.add
      .text(SCREEN_W / 2, 128, 'ハルモン', {
        fontFamily: FONT_FAMILY,
        fontSize: '44px',
        color: css[3],
      })
      .setOrigin(0.5);

    this.add
      .text(SCREEN_W / 2, 186, 'トーカイちほう モンスターずかん', {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: css[2],
      })
      .setOrigin(0.5);

    this.prompt = this.add
      .text(SCREEN_W / 2, 236, 'タップして はじめる', {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: css[3],
      })
      .setOrigin(0.5);

    this.add
      .text(SCREEN_W / 2, SCREEN_H - 18, 'ver 1.0', {
        fontFamily: FONT_FAMILY,
        fontSize: '12px',
        color: css[2],
      })
      .setOrigin(0.5);

    this.blinkTimer = this.time.addEvent({
      delay: 500,
      loop: true,
      callback: () => this.prompt.setVisible(!this.prompt.visible),
    });

    this.input.on('pointerdown', () => this.begin());

    if (!this.scene.isActive('UIScene')) this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');
  }

  update(): void {
    if (!this.started && Input.anyJustPressed()) this.begin();
  }

  private async begin(): Promise<void> {
    if (this.started) return;
    this.started = true;
    this.blinkTimer?.remove();
    this.prompt.setVisible(false);

    await Audio.unlock();
    Audio.playBgm('title');

    const save = await SaveManager.load();
    if (save) {
      this.prompt.setText('');
      const i = await Ui.choose(
        [
          `つづきから: ${save.player.name}  プレイじかん ${formatPlayTime(save.playTimeMs)}`,
        ],
        ['つづきから', 'さいしょから'],
      );
      if (i === 1) {
        const yes = await Ui.choose(
          ['いままでの ぼうけんは きえてしまいます。ほんとうに はじめから ですか？'],
          ['いいえ', 'はい'],
        );
        if (yes === 1) {
          GameState.reset();
          await this.openingText();
        } else {
          GameState.loadFrom(save);
        }
      } else {
        GameState.loadFrom(save);
      }
    } else {
      GameState.reset();
      await this.openingText();
    }

    Audio.stopBgm();
    this.scene.start('FieldScene');
  }

  private async openingText(): Promise<void> {
    await Ui.say([
      'ようこそ モンスターの せかいへ！',
      'わしの なまえは ハル。みんなからは ハルはかせと よばれておる。',
      'この トーカイちほうには、まだ しられていない モンスターが たくさん いる。',
      'きみの ながい ぼうけんが、いま はじまる！',
    ]);
  }
}
