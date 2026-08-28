/**
 * でんどういり と エンディング。
 *
 *   1. てもちの 6ぴきを 1ぴきずつ きろくする
 *   2. たびの ばしょを ふりかえる スタッフロール
 *   3. THE END
 *
 * ながれる もじを かえたいときは CREDITS を なおしてください。
 */

import Phaser from 'phaser';
import { Audio } from '../audio/AudioManager';
import { FONT_FAMILY, SCREEN_H, SCREEN_W } from '../game/constants';
import { FixedStep } from '../game/FixedStep';
import { GameState } from '../game/GameState';
import { paletteCss, paletteNumbers } from '../game/palette';
import { Input } from '../input/InputManager';
import { getSpecies } from '../data/monsters';
import { nameOf } from '../systems/monster';
import { SaveManager } from '../save/SaveManager';
import { formatPlayTime } from '../save/SaveData';
import { drawWindow } from '../ui/Window';

/** スタッフロールに ながれる もじ */
const CREDITS: string[] = [
  '',
  'ハルモン',
  'トーカイちほう モンスターずかん',
  '',
  '',
  '── たびの きろく ──',
  '',
  'ハジメむら',
  'モクル ヒノコ ミズチ',
  'ハルはかせから もらった 1ぴき',
  '',
  '1ばんどうろ',
  'はじめて つかまえた やせいの モンスター',
  '',
  'コモレビもり',
  'こもれびと むしの こえ',
  '',
  'ガンザンシティ',
  'ジムリーダー ゲンジ',
  'つよさとは、たおれないこと',
  '',
  'ツキカゲどうくつ',
  'えらばなかった もう ひとつの かせき',
  '',
  'ナギサシティ',
  'ジムリーダー ナギサ',
  'うみでは よていどおりに なんて いかない',
  '',
  'ミドロしつげん',
  'むらさきに にごった みず',
  '',
  'クロガネシティ',
  'ジムリーダー ドクマ',
  'どくそのものに ぜんあくは ない',
  '',
  'シロガネゆきやま',
  'ふぶきの なかの ちいさな あしあと',
  '',
  'ユキシロむら',
  'ジムリーダー フユカ',
  'いそぐ ものほど、やまでは しぬ',
  '',
  'アマツシティ',
  'ジムリーダー ミコト',
  'しんじつを みる め',
  '',
  'アマツいせき',
  'ソルガ と ルネア',
  'そして なまえの ない しろい いきもの',
  '',
  'テンロウざん',
  'つきかげこ',
  '',
  'アストラかいどう',
  'トーカイリーグ',
  '',
  'してんのう',
  'ゴウキ  サジン  ツバキ  リュウゲン',
  '',
  'チャンピオン レン',
  '「こいつと はじめたんだ」',
  '「だから さいごも、こいつで いく」',
  '',
  '',
  'そして しゅじんこうは',
  'ハジメむらへ かえる',
  '',
  '',
  'ハルけんきゅうじょ',
  'つくえの うえの トーカイずかん',
  '',
  'No.001 〜 No.076',
  '',
  'そして いちばん さいご',
  '',
  'No.077 ……… ？',
  '',
  '',
];

let closeResolver: (() => void) | null = null;

/** エンディングを はじめる。おわるまで まちます */
export function startEnding(from: Phaser.Scene): Promise<void> {
  return new Promise((resolve) => {
    closeResolver = resolve;
    from.scene.launch('EndingScene');
    from.scene.bringToTop('EndingScene');
  });
}

type Phase = 'hall' | 'credits' | 'theend' | 'done';

export class EndingScene extends Phaser.Scene {
  private g!: Phaser.GameObjects.Graphics;
  private texts: Phaser.GameObjects.Text[] = [];
  private creditTexts: Phaser.GameObjects.Text[] = [];
  private sprite!: Phaser.GameObjects.Image;
  private stepper = new FixedStep();

  private phase: Phase = 'hall';
  private timer = 0;
  private hallIndex = 0;
  private scrollY = 0;

  constructor() {
    super('EndingScene');
  }

  create(): void {
    const css = paletteCss();
    this.g = this.add.graphics().setDepth(0);
    this.sprite = this.add.image(SCREEN_W / 2, 96, 'm_1').setScale(3).setDepth(1).setVisible(false);
    for (let i = 0; i < 8; i++) {
      this.texts.push(
        this.add
          .text(0, 0, '', { fontFamily: FONT_FAMILY, fontSize: '16px', color: css[3] })
          .setOrigin(0.5, 0)
          .setDepth(2)
          .setVisible(false),
      );
    }
    for (let i = 0; i < CREDITS.length; i++) {
      this.creditTexts.push(
        this.add
          .text(SCREEN_W / 2, 0, CREDITS[i], {
            fontFamily: FONT_FAMILY,
            fontSize: '16px',
            color: css[3],
          })
          .setOrigin(0.5, 0)
          .setDepth(2)
          .setVisible(false),
      );
    }

    this.recordHallOfFame();
    this.phase = 'hall';
    this.hallIndex = 0;
    this.timer = 0;
    Audio.playBgm('hall');
    this.redraw();
  }

  /** てもちを でんどういりに きろくする */
  private recordHallOfFame(): void {
    const party = GameState.party;
    if (party.length === 0) return;
    GameState.data.hallOfFame.push({
      date: Date.now(),
      party: party.map((m) => ({
        no: m.speciesId,
        name: nameOf(m),
        level: m.level,
      })),
    });
    // きろくが ふえすぎないように さいきん 10かい ぶんだけ のこす
    if (GameState.data.hallOfFame.length > 10) {
      GameState.data.hallOfFame.splice(0, GameState.data.hallOfFame.length - 10);
    }
  }

  update(_t: number, delta: number): void {
    this.stepper.run(delta, () => this.step());
  }

  private step(): void {
    this.timer++;
    const skip = Input.isDown('a') || Input.isDown('b');

    if (this.phase === 'hall') {
      const party = GameState.party;
      const wait = skip ? 24 : 110;
      if (this.timer >= wait) {
        this.timer = 0;
        this.hallIndex++;
        if (this.hallIndex >= party.length) {
          this.phase = 'credits';
          this.scrollY = SCREEN_H;
          Audio.playBgm('ending');
        } else {
          Audio.playSe('levelup');
        }
      }
      this.redraw();
      return;
    }

    if (this.phase === 'credits') {
      this.scrollY -= skip ? 3 : 1;
      const total = CREDITS.length * 24;
      if (this.scrollY < -total) {
        this.phase = 'theend';
        this.timer = 0;
        Audio.stopBgm();
      }
      this.redraw();
      return;
    }

    if (this.phase === 'theend') {
      if (this.timer > 90 && (Input.justPressed('a') || Input.justPressed('start'))) {
        this.finish();
      }
      this.redraw();
    }
  }

  private async finish(): Promise<void> {
    if (this.phase === 'done') return;
    this.phase = 'done';
    GameState.setFlag('champion_defeated');
    GameState.setFlag('game_cleared');
    // クリアご は じぶんの いえで めざめる
    GameState.setPosition('player_house', 4, 4, 'down');
    await SaveManager.save();
    Audio.stopBgm();
    const r = closeResolver;
    closeResolver = null;
    this.scene.stop();
    if (r) r();
  }

  // ------------------------------------------------------------ びょうが

  private redraw(): void {
    const pal = paletteNumbers();
    const css = paletteCss();
    this.cameras.main.setBackgroundColor(pal[0]);
    this.g.clear();
    for (const t of this.texts) t.setVisible(false);
    for (const t of this.creditTexts) t.setVisible(false);
    this.sprite.setVisible(false);

    if (this.phase === 'hall') {
      const party = GameState.party;
      const m = party[Math.min(this.hallIndex, party.length - 1)];
      this.g.fillStyle(pal[3], 1);
      this.g.fillRect(0, 0, SCREEN_W, 30);
      this.texts[0]
        .setPosition(SCREEN_W / 2, 6)
        .setText('でんどういり')
        .setColor(css[0])
        .setVisible(true);
      if (!m) return;
      const sp = getSpecies(m.speciesId);
      this.sprite.setTexture(`m_${m.speciesId}`).setVisible(true);
      drawWindow(this.g, { x: 12, y: 176, w: SCREEN_W - 24, h: 96 });
      this.texts[1]
        .setPosition(SCREEN_W / 2, 194)
        .setText(`No.${String(sp.no).padStart(3, '0')}  ${nameOf(m)}`)
        .setColor(css[3])
        .setVisible(true);
      this.texts[2]
        .setPosition(SCREEN_W / 2, 220)
        .setText(`レベル ${m.level}`)
        .setColor(css[3])
        .setVisible(true);
      this.texts[3]
        .setPosition(SCREEN_W / 2, 244)
        .setText(`${this.hallIndex + 1} / ${party.length}`)
        .setColor(css[2])
        .setVisible(true);
      return;
    }

    if (this.phase === 'credits') {
      for (let i = 0; i < CREDITS.length; i++) {
        const y = this.scrollY + i * 24;
        if (y < -24 || y > SCREEN_H) continue;
        this.creditTexts[i].setPosition(SCREEN_W / 2, y).setVisible(true);
      }
      return;
    }

    if (this.phase === 'theend' || this.phase === 'done') {
      this.g.fillStyle(pal[3], 1);
      this.g.fillRect(0, 0, SCREEN_W, SCREEN_H);
      this.texts[0]
        .setPosition(SCREEN_W / 2, 120)
        .setText('THE END')
        .setColor(css[0])
        .setVisible(true);
      this.texts[1]
        .setPosition(SCREEN_W / 2, 160)
        .setText(`プレイじかん ${formatPlayTime(GameState.playTimeMs)}`)
        .setColor(css[1])
        .setVisible(true);
      if (this.timer > 90 && this.timer % 60 < 40) {
        this.texts[2]
          .setPosition(SCREEN_W / 2, 220)
          .setText('A ボタンで つづける')
          .setColor(css[1])
          .setVisible(true);
      }
    }
  }
}
