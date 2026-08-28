/**
 * ハルモン - スタートちてん。
 *
 * ここで やること
 *   1. カラーテーマを きめる
 *   2. そうさ (キーボード / がめんの ボタン) を つなぐ
 *   3. がぞうを テーマの いろに ぬりかえる
 *   4. Phaser を はじめる
 */

import './style.css';
import '@fontsource/dotgothic16';
import Phaser from 'phaser';

import { prepareAssets } from './game/assets';
import { SCREEN_H, SCREEN_W } from './game/constants';
import { initTheme, paletteCss } from './game/palette';
import { bindKeyboard, Input } from './input/InputManager';
import { Audio } from './audio/AudioManager';
import { bindVirtualPad } from './ui/VirtualPad';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { FieldScene } from './scenes/FieldScene';
import { BattleScene } from './scenes/BattleScene';
import { DexScene } from './scenes/DexScene';
import { EndingScene } from './scenes/EndingScene';
import { UIScene } from './scenes/UIScene';

async function waitForFont(): Promise<void> {
  try {
    if (document.fonts) {
      await document.fonts.load('16px DotGothic16');
      await document.fonts.ready;
    }
  } catch {
    /* フォントが なくても うごきます */
  }
}

function registerServiceWorker(base: string): void {
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch((e) => {
      console.warn('Service Worker を とうろく できませんでした', e);
    });
  });
}

async function main(): Promise<void> {
  initTheme();
  bindKeyboard();
  bindVirtualPad();
  await waitForFont();

  const base = import.meta.env.BASE_URL;
  const boot = document.getElementById('boot');
  const assets = await prepareAssets(base, (done, total) => {
    if (boot) boot.textContent = `よみこみちゅう… ${Math.floor((done / total) * 100)}%`;
  });

  boot?.remove();

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'screen',
    width: SCREEN_W,
    height: SCREEN_H,
    backgroundColor: paletteCss()[3],
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    scene: [BootScene, TitleScene, FieldScene, BattleScene, UIScene, DexScene, EndingScene],
    callbacks: {
      preBoot: (game) => {
        game.registry.set('assets', assets);
      },
      postBoot: (game) => {
        // 1フレームの おわりに にゅうりょくの「おされた しゅんかん」を リセット
        game.events.on('poststep', () => Input.endFrame());
      },
    },
  });

  bindLifecycle();
  registerServiceWorker(base);
}

/**
 * ホームボタンで うらに まわったり、でんわが きたり したときの しょり。
 * iPhone は うらに いくと おとが とまるので、きちんと とめて もどします。
 */
function bindLifecycle(): void {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      Input.releaseAll();
      Audio.pauseForBackground();
    } else {
      Audio.resumeFromBackground();
    }
  });
  window.addEventListener('pagehide', () => {
    Input.releaseAll();
    Audio.pauseForBackground();
  });
  window.addEventListener('pageshow', () => Audio.resumeFromBackground());
}

void main();
