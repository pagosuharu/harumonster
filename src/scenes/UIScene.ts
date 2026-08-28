/**
 * がめんの うえに かさねて でる ぶぶん。
 *   ・メッセージウインドウ
 *   ・せんたくし
 *   ・メインメニュー (START ボタン)
 *
 * ほかの ばしょからは Ui.say([...]) のように つかいます。
 */

import Phaser from 'phaser';
import {
  FONT_FAMILY,
  FONT_SIZE,
  MSG_CHAR_FRAMES,
  MSG_LINES,
  SCREEN_H,
  SCREEN_W,
} from '../game/constants';
import { FixedStep } from '../game/FixedStep';
import { GameState } from '../game/GameState';
import { paletteCss, setTheme, getTheme, THEME_LABELS, THEME_NAMES } from '../game/palette';
import { getItem, ITEMS } from '../data/items';
import { getShop } from '../data/shops';
import { badgeName } from '../data/badges';
import { getSpecies } from '../data/monsters';
import type { StoredMonster } from '../save/SaveData';
import { getMove } from '../data/moves';
import { expToNextLevel, maxHpOf, nameOf, statsOf } from '../systems/monster';
import { applyItem, isUsableOnMonster } from '../systems/ItemSystem';
import { PARTY_MAX } from '../game/constants';
import { openDex } from './DexScene';
import { Input } from '../input/InputManager';
import { Audio } from '../audio/AudioManager';
import { SaveManager } from '../save/SaveManager';
import { formatPlayTime } from '../save/SaveData';
import { drawWindow } from '../ui/Window';
import { paginate } from '../ui/text';

type Mode = 'idle' | 'message' | 'list';

const STATUS_JP: Record<string, string> = {
  poison: 'どく',
  paralysis: 'まひ',
  sleep: 'ねむり',
  burn: 'やけど',
  freeze: 'こおり',
};

interface ListRequest {
  items: () => string[];
  x: number;
  y: number;
  w: number;
  cancelable: boolean;
  index: number;
  age: number;
  /** いちどに みえる ぎょうすう */
  maxVisible: number;
  /** スクロールの いち */
  scroll: number;
  onLeftRight?: (index: number, delta: number) => void;
  resolve: (index: number) => void;
}

const MSG_RECT = { x: 6, y: 194, w: SCREEN_W - 12, h: SCREEN_H - 200 };
const MSG_TEXT_X = MSG_RECT.x + 12;
const MSG_TEXT_Y = MSG_RECT.y + 16;
const MSG_LINE_H = 30;

export class UIScene extends Phaser.Scene {
  private g!: Phaser.GameObjects.Graphics;
  private texts: Phaser.GameObjects.Text[] = [];
  private arrow!: Phaser.GameObjects.Text;
  private stepper = new FixedStep();

  private mode: Mode = 'idle';

  // メッセージよう
  private pages: string[][] = [];
  private pageIndex = 0;
  private revealed = 0;
  private charTimer = 0;
  private msgAge = 0;
  private msgKeepOpen = false;
  private msgResolve: (() => void) | null = null;

  // リストよう
  private list: ListRequest | null = null;

  private blink = 0;
  private menuOpen = false;

  constructor() {
    super('UIScene');
  }

  create(): void {
    Ui.attach(this);
    this.g = this.add.graphics();
    this.g.setDepth(10);
    const color = paletteCss()[3];
    for (let i = 0; i < 14; i++) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: FONT_FAMILY,
          fontSize: `${FONT_SIZE}px`,
          color,
        })
        .setDepth(11)
        .setVisible(false);
      this.texts.push(t);
    }
    this.arrow = this.add
      .text(MSG_RECT.x + MSG_RECT.w - 26, MSG_RECT.y + MSG_RECT.h - 26, '▼', {
        fontFamily: FONT_FAMILY,
        fontSize: `${FONT_SIZE}px`,
        color,
      })
      .setDepth(11)
      .setVisible(false);
    this.redraw();
  }

  update(_time: number, delta: number): void {
    this.stepper.run(delta, () => this.step());
  }

  // ------------------------------------------------------------ ロジック

  private step(): void {
    this.blink++;
    if (this.mode === 'message') this.stepMessage();
    else if (this.mode === 'list') this.stepList();
  }

  private stepMessage(): void {
    // ひらいた フレームの にゅうりょくは むしする (Aボタンの にじゅうはんのう よぼう)
    if (this.msgAge++ === 0) return;
    const page = this.pages[this.pageIndex] ?? [];
    const total = page.reduce((n, l) => n + l.length, 0);
    const skip = Input.isDown('a') || Input.isDown('b');

    if (this.revealed < total) {
      this.charTimer++;
      if (Input.justPressed('a') || Input.justPressed('b')) {
        this.revealed = total;
      } else if (this.charTimer >= (skip ? 1 : MSG_CHAR_FRAMES)) {
        this.charTimer = 0;
        this.revealed++;
      }
      this.redraw();
      return;
    }

    if (Input.justPressed('a') || Input.justPressed('b')) {
      if (this.pageIndex < this.pages.length - 1) {
        this.pageIndex++;
        this.revealed = 0;
        this.charTimer = 0;
        Audio.playSe('cursor');
      } else {
        this.closeMessage();
        return;
      }
    }
    this.redraw();
  }

  private stepList(): void {
    const req = this.list;
    if (!req) return;
    if (req.age++ === 0) return;
    const items = req.items();

    if (Input.justPressed('up')) {
      req.index = (req.index - 1 + items.length) % items.length;
      this.clampScroll(req, items.length);
      Audio.playSe('cursor');
    } else if (Input.justPressed('down')) {
      req.index = (req.index + 1) % items.length;
      this.clampScroll(req, items.length);
      Audio.playSe('cursor');
    } else if (Input.justPressed('left') && req.onLeftRight) {
      req.onLeftRight(req.index, -1);
      Audio.playSe('cursor');
    } else if (Input.justPressed('right') && req.onLeftRight) {
      req.onLeftRight(req.index, 1);
      Audio.playSe('cursor');
    } else if (Input.justPressed('a')) {
      Audio.playSe('confirm');
      const resolve = req.resolve;
      const i = req.index;
      this.list = null;
      this.mode = 'idle';
      this.redraw();
      resolve(i);
      return;
    } else if (req.cancelable && Input.justPressed('b')) {
      Audio.playSe('cancel');
      const resolve = req.resolve;
      this.list = null;
      this.mode = 'idle';
      this.redraw();
      resolve(-1);
      return;
    }
    this.redraw();
  }

  private clampScroll(req: ListRequest, total: number): void {
    const max = Math.min(req.maxVisible, total);
    if (req.index < req.scroll) req.scroll = req.index;
    if (req.index >= req.scroll + max) req.scroll = req.index - max + 1;
    req.scroll = Math.max(0, Math.min(req.scroll, Math.max(0, total - max)));
  }

  private closeMessage(): void {
    const resolve = this.msgResolve;
    this.msgResolve = null;
    this.mode = 'idle';
    if (!this.msgKeepOpen) this.pages = [];
    this.redraw();
    Audio.playSe('cancel');
    if (resolve) resolve();
  }

  // ------------------------------------------------------------ びょうが

  private redraw(): void {
    this.g.clear();
    for (const t of this.texts) t.setVisible(false);
    this.arrow.setVisible(false);

    let slot = 0;

    if (this.mode === 'message' || this.pages.length > 0) {
      drawWindow(this.g, MSG_RECT);
      const page = this.pages[this.pageIndex] ?? [];
      let remaining = this.revealed;
      for (let i = 0; i < MSG_LINES; i++) {
        const line = page[i] ?? '';
        const take = Math.max(0, Math.min(line.length, remaining));
        remaining -= line.length;
        const t = this.texts[slot++];
        t.setPosition(MSG_TEXT_X, MSG_TEXT_Y + i * MSG_LINE_H);
        t.setText(line.slice(0, take));
        t.setVisible(true);
      }
      const total = page.reduce((n, l) => n + l.length, 0);
      if (this.mode === 'message' && this.revealed >= total && this.blink % 60 < 36) {
        this.arrow.setVisible(true);
      }
    }

    if (this.mode === 'list' && this.list) {
      const req = this.list;
      const items = req.items();
      const visible = Math.min(req.maxVisible, items.length);
      const h = visible * 26 + 22;
      drawWindow(this.g, { x: req.x, y: req.y, w: req.w, h });
      for (let i = 0; i < visible; i++) {
        const idx = req.scroll + i;
        if (idx >= items.length) break;
        const t = this.texts[slot++];
        if (!t) break;
        t.setPosition(req.x + 34, req.y + 12 + i * 26);
        t.setText(items[idx]);
        t.setVisible(true);
      }
      const cur = this.texts[slot++];
      if (cur) {
        cur.setPosition(req.x + 12, req.y + 12 + (req.index - req.scroll) * 26);
        cur.setText('▶');
        cur.setVisible(true);
      }
      // うえ / した に まだ あることを しめす
      if (items.length > visible) {
        const mark = this.texts[slot++];
        if (mark) {
          const up = req.scroll > 0 ? '▲' : '　';
          const down = req.scroll + visible < items.length ? '▼' : '　';
          mark.setPosition(req.x + req.w - 26, req.y + 8);
          mark.setText(`${up}\n${down}`);
          mark.setVisible(true);
        }
      }
    }
  }

  // ------------------------------------------------------------ こうかいAPI

  showMessage(paragraphs: string[], keepOpen = false): Promise<void> {
    this.pages = paginate(paragraphs);
    this.pageIndex = 0;
    this.revealed = 0;
    this.charTimer = 0;
    this.msgAge = 0;
    this.msgKeepOpen = keepOpen;
    this.mode = 'message';
    this.redraw();
    return new Promise((resolve) => {
      this.msgResolve = resolve;
    });
  }

  showList(opts: {
    items: () => string[];
    x?: number;
    y?: number;
    w?: number;
    initial?: number;
    cancelable?: boolean;
    maxVisible?: number;
    onLeftRight?: (index: number, delta: number) => void;
  }): Promise<number> {
    const items = opts.items();
    const maxLen = items.reduce((m, s) => Math.max(m, s.length), 1);
    const w = opts.w ?? Math.min(SCREEN_W - 12, maxLen * FONT_SIZE + 56);
    const maxVisible = opts.maxVisible ?? 6;
    const h = Math.min(items.length, maxVisible) * 26 + 22;
    const x = opts.x ?? SCREEN_W - w - 6;
    const y = opts.y ?? Math.max(6, MSG_RECT.y - h - 6);
    this.list = {
      items: opts.items,
      x,
      y,
      w,
      cancelable: opts.cancelable ?? true,
      index: opts.initial ?? 0,
      age: 0,
      maxVisible,
      scroll: 0,
      onLeftRight: opts.onLeftRight,
      resolve: () => {},
    };
    this.clampScroll(this.list, items.length);
    this.mode = 'list';
    this.redraw();
    return new Promise((resolve) => {
      if (this.list) this.list.resolve = resolve;
    });
  }

  clearMessage(): void {
    this.pages = [];
    this.redraw();
  }

  get busy(): boolean {
    return this.mode !== 'idle' || this.menuOpen;
  }

  // ------------------------------------------------------------ メインメニュー

  async runMainMenu(): Promise<void> {
    if (this.menuOpen) return;
    this.menuOpen = true;
    Audio.playSe('confirm');

    const items = () => [
      'モンスター',
      'ずかん',
      'バッグ',
      GameState.player.name,
      'セーブ',
      'せってい',
    ];
    let cursor = 0;
    for (;;) {
      const i = await this.showList({ items, x: 178, y: 8, w: 136, initial: cursor });
      if (i < 0) break;
      cursor = i;
      const stop = await this.handleMainMenu(i);
      if (stop) break;
    }
    this.clearMessage();
    this.menuOpen = false;
  }

  /** true を かえすと メニューを とじる */
  private async handleMainMenu(index: number): Promise<boolean> {
    switch (index) {
      case 0:
        await this.showParty();
        return false;

      case 1: {
        if (!GameState.getFlag('dex_received')) {
          await this.showMessage(['トーカイずかんは まだ もらっていない。']);
          return false;
        }
        await openDex(this);
        return false;
      }

      case 2:
        await this.showBag();
        return false;

      case 3: {
        const badges = GameState.data.badges;
        const hof = GameState.data.hallOfFame;
        const lines = [
          `なまえ ${GameState.player.name}`,
          `おかね ${GameState.player.money} えん`,
          `バッジ ${badges.length} こ`,
          badges.length > 0 ? badges.map(badgeName).join('、') : 'バッジは まだ ない。',
          `プレイじかん ${formatPlayTime(GameState.playTimeMs)}`,
        ];
        if (hof.length > 0) {
          const last = hof[hof.length - 1];
          lines.push(`でんどういり ${hof.length} かい`);
          lines.push(last.party.map((m) => `${m.name}(L${m.level})`).join('、'));
        }
        await this.showMessage(lines);
        return false;
      }

      case 4: {
        const yes = await this.confirm(['ここまでの ぼうけんを セーブしますか？']);
        if (yes) {
          const ok = await SaveManager.save();
          Audio.playSe(ok ? 'save' : 'error');
          await this.showMessage([
            ok ? 'セーブしました！' : 'セーブに しっぱいしました。ブラウザの せっていを かくにんしてください。',
          ]);
        }
        return false;
      }

      case 5:
        await this.runSettings();
        return false;
    }
    return false;
  }

  /** バッグ。どうぐを つかったり せつめいを みたり できる */
  private async showBag(): Promise<void> {
    for (;;) {
      const ids = Object.keys(GameState.data.items).filter((id) => GameState.itemCount(id) > 0);
      if (ids.length === 0) {
        await this.showMessage(['バッグには なにも はいっていない。']);
        return;
      }
      const labels = () =>
        ids.map((id) => `${ITEMS[id]?.name ?? id} × ${GameState.itemCount(id)}`);
      const i = await this.showList({ items: labels, x: 6, y: 8, w: SCREEN_W - 12 });
      if (i < 0) return;
      const id = ids[i];
      const item = getItem(id);

      if (!isUsableOnMonster(id)) {
        await this.showMessage([item.desc]);
        continue;
      }

      const what = await this.showList({ items: () => ['つかう', 'せつめい', 'やめる'] });
      if (what === 1) {
        await this.showMessage([item.desc]);
        continue;
      }
      if (what !== 0) continue;

      const party = GameState.party;
      if (party.length === 0) {
        await this.showMessage(['モンスターを もっていない。']);
        continue;
      }
      const pick = await this.showList({
        items: () => party.map((m) => `${nameOf(m)} L${m.level} ${m.hp}/${maxHpOf(m)}`),
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
      });
      if (pick < 0) continue;

      const result = applyItem(id, party[pick]);
      if (result.ok) {
        GameState.addItem(id, -1);
        Audio.playSe('heal');
      } else {
        Audio.playSe('error');
      }
      await this.showMessage([result.message]);
    }
  }

  /** てもちの モンスターを みる */
  private async showParty(): Promise<void> {
    const party = GameState.party;
    if (party.length === 0) {
      await this.showMessage(['まだ モンスターを もっていない。']);
      return;
    }
    const labels = () => [
      ...party.map((m) => `${nameOf(m)} L${m.level} ${m.hp}/${maxHpOf(m)}`),
      'ほかんシステム',
    ];
    let cursor = 0;
    for (;;) {
      const i = await this.showList({
        items: labels,
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
        initial: cursor,
      });
      if (i < 0) return;
      cursor = i;
      if (i >= party.length) {
        await this.showBox();
        cursor = Math.min(cursor, party.length);
        continue;
      }
      await this.showMonsterDetail(party[i]);
    }
  }

  private async showMonsterDetail(m: StoredMonster): Promise<void> {
    const sp = getSpecies(m.speciesId);
    const st = statsOf(m);
    const moves = m.moves.map((x) => `${getMove(x.id).name} ${x.pp}/${getMove(x.id).pp}`);
    await this.showMessage([
      `No.${String(sp.no).padStart(3, '0')} ${nameOf(m)}`,
      `タイプ ${sp.types.join('／')}   レベル ${m.level}`,
      `HP ${m.hp}/${maxHpOf(m)}   じょうたい ${m.status ? STATUS_JP[m.status] : 'なし'}`,
      `こうげき ${st.atk}  ぼうぎょ ${st.def}`,
      `とくしゅ ${st.spc}  すばやさ ${st.spd}`,
      `つぎの レベルまで ${expToNextLevel(m)}`,
      `わざ: ${moves.join('、')}`,
    ]);
  }

  // ------------------------------------------------------- ほかんシステム

  private async showBox(): Promise<void> {
    for (;;) {
      const party = GameState.party;
      const box = GameState.data.box;
      const i = await this.showList({
        items: () => [
          `あずける (てもち ${party.length})`,
          `ひきだす (ボックス ${box.length})`,
          'やめる',
        ],
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
      });
      if (i < 0 || i === 2) return;

      if (i === 0) {
        if (party.length <= 1) {
          await this.showMessage(['さいごの 1ぴきは あずけられない！']);
          continue;
        }
        const pick = await this.showList({
          items: () => party.map((m) => `${nameOf(m)} L${m.level}`),
          x: 6,
          y: 8,
          w: SCREEN_W - 12,
        });
        if (pick < 0) continue;
        const [moved] = party.splice(pick, 1);
        box.push(moved);
        Audio.playSe('confirm');
        await this.showMessage([`${nameOf(moved)}を ほかんシステムに あずけた。`]);
      } else {
        if (box.length === 0) {
          await this.showMessage(['ボックスには なにも いない。']);
          continue;
        }
        if (party.length >= PARTY_MAX) {
          await this.showMessage(['てもちが いっぱいだ。さきに あずけてください。']);
          continue;
        }
        const pick = await this.showList({
          items: () => box.map((m) => `${nameOf(m)} L${m.level}`),
          x: 6,
          y: 8,
          w: SCREEN_W - 12,
        });
        if (pick < 0) continue;
        const [moved] = box.splice(pick, 1);
        party.push(moved);
        Audio.playSe('confirm');
        await this.showMessage([`${nameOf(moved)}を てもちに くわえた。`]);
      }
    }
  }

  // ------------------------------------------------------------- おみせ

  async runShop(shopId: string): Promise<void> {
    const shop = getShop(shopId);
    await this.showMessage(['いらっしゃいませ！ なにを おさがしですか？'], true);
    for (;;) {
      const i = await this.showList({ items: () => ['かう', 'うる', 'やめる'] });
      if (i < 0 || i === 2) break;
      if (i === 0) await this.shopBuy(shop.items);
      else await this.shopSell();
    }
    this.clearMessage();
    await this.showMessage(['また どうぞ！']);
  }

  private async shopBuy(itemIds: string[]): Promise<void> {
    for (;;) {
      const labels = itemIds.map((id) => `${getItem(id).name}  ${getItem(id).price}えん`);
      const i = await this.showList({
        items: () => [...labels, 'やめる'],
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
      });
      if (i < 0 || i >= itemIds.length) return;
      const item = getItem(itemIds[i]);
      const n = await this.askQuantity();
      if (n <= 0) continue;
      const cost = item.price * n;
      if (cost > GameState.player.money) {
        Audio.playSe('error');
        await this.showMessage(['おかねが たりないようです。']);
        continue;
      }
      const ok = await this.confirm([`${item.name}を ${n}こ ですね。${cost}えんに なります。`]);
      if (!ok) continue;
      GameState.addMoney(-cost);
      GameState.addItem(item.id, n);
      Audio.playSe('item');
      await this.showMessage([
        `${item.name}を ${n}こ かいました。`,
        `のこり ${GameState.player.money}えん`,
      ]);
    }
  }

  private async shopSell(): Promise<void> {
    for (;;) {
      const ids = Object.keys(GameState.data.items).filter(
        (id) => ITEMS[id] && ITEMS[id].kind !== 'key' && GameState.itemCount(id) > 0,
      );
      if (ids.length === 0) {
        await this.showMessage(['うれる ものを もっていないようです。']);
        return;
      }
      const labels = ids.map((id) => {
        const it = getItem(id);
        return `${it.name} ×${GameState.itemCount(id)}  ${Math.floor(it.price / 2)}えん`;
      });
      const i = await this.showList({
        items: () => [...labels, 'やめる'],
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
      });
      if (i < 0 || i >= ids.length) return;
      const item = getItem(ids[i]);
      const have = GameState.itemCount(ids[i]);
      const n = Math.min(have, await this.askQuantity());
      if (n <= 0) continue;
      const gain = Math.floor(item.price / 2) * n;
      const ok = await this.confirm([`${item.name}を ${n}こ ですね。${gain}えんで ひきとります。`]);
      if (!ok) continue;
      GameState.addItem(ids[i], -n);
      GameState.addMoney(gain);
      Audio.playSe('item');
      await this.showMessage([`${gain}えんを うけとった。`]);
    }
  }

  /** こすうを えらぶ (キーボードの ない スマホでも えらびやすい かたち) */
  private async askQuantity(): Promise<number> {
    const choices = [1, 2, 3, 5, 10];
    const i = await this.showList({
      items: () => [...choices.map((n) => `${n}こ`), 'やめる'],
    });
    if (i < 0 || i >= choices.length) return 0;
    return choices[i];
  }

  async confirm(prompt: string[]): Promise<boolean> {
    await this.showMessage(prompt, true);
    const i = await this.showList({ items: () => ['はい', 'いいえ'], initial: 0 });
    this.clearMessage();
    return i === 0;
  }

  private async runSettings(): Promise<void> {
    let themeChanged = false;
    const themeIndex = () => THEME_NAMES.indexOf(getTheme());
    const bar = (v: number) => '■'.repeat(v) + '□'.repeat(10 - v);

    const items = () => [
      `BGM ${bar(Audio.settings.bgm)}`,
      `SE  ${bar(Audio.settings.se)}`,
      `ミュート ${Audio.settings.muted ? 'ON' : 'OFF'}`,
      `がめん ${THEME_LABELS[getTheme()]}`,
      'もどる',
    ];

    const onLeftRight = (i: number, d: number) => {
      if (i === 0) Audio.setBgmVolume(Audio.settings.bgm + d);
      else if (i === 1) Audio.setSeVolume(Audio.settings.se + d);
      else if (i === 2) Audio.toggleMuted();
      else if (i === 3) {
        const n = (themeIndex() + d + THEME_NAMES.length) % THEME_NAMES.length;
        setTheme(THEME_NAMES[n]);
        themeChanged = true;
      }
    };

    let cursor = 0;
    for (;;) {
      const i = await this.showList({
        items,
        x: 6,
        y: 8,
        w: SCREEN_W - 12,
        initial: cursor,
        onLeftRight,
      });
      if (i < 0 || i === 4) break;
      cursor = i;
      if (i === 2) Audio.toggleMuted();
    }

    if (themeChanged) {
      await this.showMessage([
        'がめんの いろを かえます。',
        'いまの ぼうけんを セーブして、ゲームを よみなおします。',
      ]);
      await SaveManager.save();
      location.reload();
    }
  }
}

// ------------------------------------------------------------------ Ui

class UiApi {
  private scene: UIScene | null = null;

  attach(scene: UIScene): void {
    this.scene = scene;
  }

  get ready(): boolean {
    return this.scene !== null;
  }

  get busy(): boolean {
    return this.scene?.busy ?? false;
  }

  async say(paragraphs: string[]): Promise<void> {
    if (!this.scene) return;
    await this.scene.showMessage(paragraphs);
  }

  async choose(
    prompt: string[],
    options: string[],
    opts?: { cancelable?: boolean },
  ): Promise<number> {
    if (!this.scene) return -1;
    if (prompt.length > 0) await this.scene.showMessage(prompt, true);
    const i = await this.scene.showList({
      items: () => options,
      cancelable: opts?.cancelable ?? true,
    });
    this.scene.clearMessage();
    return i;
  }

  async openMainMenu(): Promise<void> {
    if (!this.scene) return;
    await this.scene.runMainMenu();
  }

  async openShop(shopId: string): Promise<void> {
    if (!this.scene) return;
    await this.scene.runShop(shopId);
  }
}

export const Ui = new UiApi();
