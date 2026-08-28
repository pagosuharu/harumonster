/**
 * がめんしたの ゲームパッド。
 * index.html の data-key="..." が ついた ボタンを
 * InputManager に つなぎます。
 */

import { Input, type GameKey } from '../input/InputManager';

const activePointers = new Map<number, HTMLElement>();

function keyOf(el: HTMLElement): GameKey | null {
  const k = el.dataset.key;
  return k ? (k as GameKey) : null;
}

function down(el: HTMLElement): void {
  const k = keyOf(el);
  if (!k) return;
  el.classList.add('is-down');
  Input.press(k);
}

function up(el: HTMLElement): void {
  const k = keyOf(el);
  if (!k) return;
  el.classList.remove('is-down');
  Input.release(k);
}

export function bindVirtualPad(root: ParentNode = document): void {
  const buttons = Array.from(root.querySelectorAll<HTMLElement>('[data-key]'));

  for (const btn of buttons) {
    btn.addEventListener(
      'pointerdown',
      (e) => {
        e.preventDefault();
        // iPhone は タッチを じどうで その ボタンに「キャプチャ」してしまい、
        // ゆびを となりの ボタンへ すべらせても はんのう しなくなる。
        // ここで キャプチャを はずして、すべり そうさを できるように する。
        try {
          if (btn.hasPointerCapture?.(e.pointerId)) btn.releasePointerCapture(e.pointerId);
        } catch {
          /* たいおう していない ブラウザでは なにも しない */
        }
        activePointers.set(e.pointerId, btn);
        down(btn);
      },
      { passive: false },
    );

    // ゆびを ボタンの そとへ すべらせても はんのう する
    btn.addEventListener('pointerenter', (e) => {
      if (e.buttons === 0 && e.pointerType === 'mouse') return;
      if (!activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId);
      if (prev && prev !== btn) up(prev);
      activePointers.set(e.pointerId, btn);
      down(btn);
    });

    btn.addEventListener('pointerleave', (e) => {
      if (activePointers.get(e.pointerId) === btn) up(btn);
    });

    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  const endPointer = (e: PointerEvent) => {
    const el = activePointers.get(e.pointerId);
    if (el) {
      up(el);
      activePointers.delete(e.pointerId);
    }
  };

  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // iOS で がめんが うごかない ように
  document.addEventListener(
    'touchmove',
    (e) => {
      if ((e.target as HTMLElement)?.closest?.('#pad')) e.preventDefault();
    },
    { passive: false },
  );

  // ダブルタップズーム よぼう
  document.addEventListener('gesturestart', (e) => e.preventDefault());
}
