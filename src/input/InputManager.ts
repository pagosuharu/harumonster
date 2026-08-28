/**
 * そうさの かんり。
 * がめんの ボタンも キーボードも、ここに あつめてから
 * ゲームがわは Input.isDown('a') のように つかいます。
 */

export const KEYS = ['up', 'down', 'left', 'right', 'a', 'b', 'start', 'select'] as const;
export type GameKey = (typeof KEYS)[number];

class InputManager {
  private down = new Set<GameKey>();
  private pressedThisFrame = new Set<GameKey>();

  press(key: GameKey): void {
    if (!this.down.has(key)) {
      this.down.add(key);
      this.pressedThisFrame.add(key);
    }
  }

  release(key: GameKey): void {
    this.down.delete(key);
  }

  releaseAll(): void {
    this.down.clear();
  }

  isDown(key: GameKey): boolean {
    return this.down.has(key);
  }

  /** そのフレームに おされた しゅんかん だけ true */
  justPressed(key: GameKey): boolean {
    return this.pressedThisFrame.has(key);
  }

  anyJustPressed(): boolean {
    return this.pressedThisFrame.size > 0;
  }

  /** どのほうこうキーが おされているか (なければ null) */
  heldDirection(): 'up' | 'down' | 'left' | 'right' | null {
    if (this.down.has('up')) return 'up';
    if (this.down.has('down')) return 'down';
    if (this.down.has('left')) return 'left';
    if (this.down.has('right')) return 'right';
    return null;
  }

  /** 1フレームの おわりに よぶ */
  endFrame(): void {
    this.pressedThisFrame.clear();
  }
}

export const Input = new InputManager();

// ------------------------------------------------------------ キーボード

const KEYBOARD_MAP: Record<string, GameKey> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyZ: 'a',
  KeyX: 'b',
  Space: 'a',
  Enter: 'start',
  ShiftLeft: 'select',
  ShiftRight: 'select',
};

export function bindKeyboard(): void {
  window.addEventListener('keydown', (e) => {
    const k = KEYBOARD_MAP[e.code];
    if (k) {
      e.preventDefault();
      Input.press(k);
    }
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYBOARD_MAP[e.code];
    if (k) {
      e.preventDefault();
      Input.release(k);
    }
  });
  window.addEventListener('blur', () => Input.releaseAll());
}
