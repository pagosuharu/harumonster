/**
 * トーカイずかん。
 *
 *   みつけていない : ？？？？？
 *   みつけた       : なまえ と シルエット
 *   つかまえた     : ぜんぶの じょうほう
 *
 * No.077 アマツオ は クリアするまで いちらんに でません。
 */

import Phaser from 'phaser';
import { FONT_FAMILY, SCREEN_H, SCREEN_W } from '../game/constants';
import { FixedStep } from '../game/FixedStep';
import { GameState } from '../game/GameState';
import { paletteCss, paletteNumbers } from '../game/palette';
import { Input } from '../input/InputManager';
import { Audio } from '../audio/AudioManager';
import { DEX_TOTAL, getSpecies } from '../data/monsters';
import { drawWindow } from '../ui/Window';
import { wrapText } from '../ui/text';

const ROWS = 6;
const ROW_H = 26;
const LIST_X = 6;
const LIST_Y = 34;
const LIST_W = 182;

let closeResolver: (() => void) | null = null;

/** ずかんを ひらく。とじるまで まちます */
export function openDex(from: Phaser.Scene): Promise<void> {
  return new Promise((resolve) => {
    closeResolver = resolve;
    from.scene.launch('DexScene');
    from.scene.bringToTop('DexScene');
  });
}

export class DexScene extends Phaser.Scene {
  private g!: Phaser.GameObjects.Graphics;
  private texts: Phaser.GameObjects.Text[] = [];
  private sprite!: Phaser.GameObjects.Image;
  private stepper = new FixedStep();

  private list: number[] = [];
  private index = 0;
  private scroll = 0;
  private age = 0;

  constructor() {
    super('DexScene');
  }

  create(): void {
    this.g = this.add.graphics().setDepth(0);
    this.sprite = this.add.image(250, 96, 'm_1').setScale(2).setDepth(1);
    for (let i = 0; i < 16; i++) {
      this.texts.push(
        this.add
          .text(0, 0, '', { fontFamily: FONT_FAMILY, fontSize: '16px', color: paletteCss()[3] })
          .setDepth(2)
          .setVisible(false),
      );
    }
    this.reset();
  }

  private reset(): void {
    this.list = this.buildList();
    this.index = 0;
    this.scroll = 0;
    this.age = 0;
    this.redraw();
  }

  private buildList(): number[] {
    const out: number[] = [];
    for (let no = 1; no <= DEX_TOTAL - 1; no++) out.push(no);
    // No.077 は クリアご、または みつけたあと だけ
    if (GameState.getFlag('game_cleared') || GameState.dexState(DEX_TOTAL) !== 'unknown') {
      out.push(DEX_TOTAL);
    }
    return out;
  }

  update(_t: number, delta: number): void {
    this.stepper.run(delta, () => this.step());
  }

  private step(): void {
    if (this.age++ === 0) return;
    let moved = false;

    if (Input.justPressed('up')) {
      this.index = (this.index - 1 + this.list.length) % this.list.length;
      moved = true;
    } else if (Input.justPressed('down')) {
      this.index = (this.index + 1) % this.list.length;
      moved = true;
    } else if (Input.justPressed('left')) {
      this.index = Math.max(0, this.index - ROWS);
      moved = true;
    } else if (Input.justPressed('right')) {
      this.index = Math.min(this.list.length - 1, this.index + ROWS);
      moved = true;
    } else if (Input.justPressed('b') || Input.justPressed('start')) {
      this.close();
      return;
    }

    if (moved) {
      if (this.index < this.scroll) this.scroll = this.index;
      if (this.index >= this.scroll + ROWS) this.scroll = this.index - ROWS + 1;
      this.scroll = Math.max(0, Math.min(this.scroll, Math.max(0, this.list.length - ROWS)));
      Audio.playSe('cursor');
      this.redraw();
    }
  }

  private close(): void {
    Audio.playSe('cancel');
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
    let slot = 0;

    let caught = 0;
    let seen = 0;
    for (let no = 1; no <= DEX_TOTAL; no++) {
      const st = GameState.dexState(no);
      if (st !== 'unknown') seen++;
      if (st === 'caught') caught++;
    }

    // うえの おび
    this.g.fillStyle(pal[3], 1);
    this.g.fillRect(0, 0, SCREEN_W, 28);
    const head = this.texts[slot++];
    head.setPosition(8, 5).setText('トーカイずかん').setColor(css[0]).setVisible(true);
    const count = this.texts[slot++];
    count
      .setPosition(150, 5)
      .setText(`みた ${seen}  つかまえた ${caught} / ${DEX_TOTAL}`)
      .setColor(css[0])
      .setVisible(true);

    // ひだりの いちらん
    drawWindow(this.g, { x: LIST_X, y: LIST_Y, w: LIST_W, h: ROWS * ROW_H + 22 });
    for (let i = 0; i < ROWS; i++) {
      const idx = this.scroll + i;
      if (idx >= this.list.length) break;
      const no = this.list[idx];
      const t = this.texts[slot++];
      t.setPosition(LIST_X + 30, LIST_Y + 12 + i * ROW_H)
        .setText(this.entryLabel(no))
        .setColor(css[3])
        .setVisible(true);
    }
    const cursor = this.texts[slot++];
    cursor
      .setPosition(LIST_X + 10, LIST_Y + 12 + (this.index - this.scroll) * ROW_H)
      .setText('▶')
      .setColor(css[3])
      .setVisible(true);

    // みぎの すがた
    const no = this.list[this.index] ?? 1;
    const state = GameState.dexState(no);
    const sp = getSpecies(no);

    if (state === 'unknown') {
      this.sprite.setVisible(false);
      const q = this.texts[slot++];
      q.setPosition(238, 84).setText('？').setColor(css[2]).setVisible(true);
    } else {
      this.sprite.setTexture(`m_${no}`).setVisible(true);
      // シルエット (つかまえる まえは くろく ぬる)
      const tintable = this.sprite as unknown as {
        setTint?: (color: number) => void;
        clearTint?: () => void;
      };
      if (state === 'caught') tintable.clearTint?.();
      else tintable.setTint?.(pal[3]);
    }

    const typeText = this.texts[slot++];
    typeText
      .setPosition(200, 140)
      .setText(state === 'caught' ? sp.types.join('／') : '？？？')
      .setColor(css[3])
      .setVisible(true);

    const areaText = this.texts[slot++];
    areaText
      .setPosition(200, 164)
      .setText(state === 'caught' ? sp.area : '')
      .setColor(css[2])
      .setVisible(true);

    // したの せつめい
    const rect = { x: 6, y: 196, w: SCREEN_W - 12, h: SCREEN_H - 202 };
    drawWindow(this.g, rect);
    const body =
      state === 'caught'
        ? sp.desc
        : state === 'seen'
          ? 'まだ つかまえていない。すがたしか わからない。'
          : 'データが ない。';
    const lines = wrapText(body, 17).slice(0, 2);
    for (let i = 0; i < lines.length; i++) {
      const t = this.texts[slot++];
      if (!t) break;
      t.setPosition(rect.x + 12, rect.y + 16 + i * 30)
        .setText(lines[i])
        .setColor(css[3])
        .setVisible(true);
    }
    const hint = this.texts[slot++];
    if (hint) {
      hint
        .setPosition(rect.x + rect.w - 76, rect.y + rect.h - 26)
        .setText('B でもどる')
        .setColor(css[2])
        .setVisible(true);
    }
  }

  private entryLabel(no: number): string {
    const state = GameState.dexState(no);
    const num = String(no).padStart(3, '0');
    if (state === 'unknown') return `${num} ？？？？？`;
    const mark = state === 'caught' ? '●' : '・';
    return `${num}${mark}${getSpecies(no).name}`;
  }
}
