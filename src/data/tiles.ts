/**
 * マップに つかう もじの いちらん。
 *
 * index は public/assets/tiles/tileset.png の なんばんめ か。
 * (よこに 8まいならび、うえの ぎょうから 0,1,2,... と かぞえます)
 *
 * solid: true = とおれない
 * encounter: true = くさむら (Phase 2 で やせいモンスターが でます)
 */

import type { TileDef } from '../types';

export const TILES: Record<string, TileDef> = {
  '.': { name: 'くさち', index: 0, solid: false },
  ',': { name: 'はなばたけ', index: 1, solid: false },
  ':': { name: 'みち', index: 2, solid: false },
  '"': { name: 'くさむら', index: 3, solid: false, encounter: true },
  T: { name: 'き', index: 4, solid: true },
  '~': { name: 'みず', index: 5, solid: true },
  '#': { name: 'いわば', index: 6, solid: true },
  Y: { name: 'やね', index: 7, solid: true },
  W: { name: 'かべ', index: 8, solid: true },
  D: { name: 'ドア', index: 9, solid: false },
  S: { name: 'かんばん', index: 10, solid: true },
  F: { name: 'さく', index: 11, solid: true },
  _: { name: 'ゆか', index: 12, solid: false },
  '|': { name: 'おくのかべ', index: 13, solid: true },
  '=': { name: 'つくえ', index: 14, solid: true },
  s: { name: 'すな', index: 15, solid: false },
  B: { name: 'ほんだな', index: 16, solid: true },
  M: { name: 'きかい', index: 17, solid: true },
  c: { name: 'カーペット', index: 18, solid: false },
  H: { name: 'かいだん', index: 19, solid: false },
  O: { name: 'おおいわ', index: 20, solid: true },
  L: { name: 'レバー', index: 21, solid: true },
  g: { name: 'ジムのゆか', index: 22, solid: false },
  i: { name: 'こおりのゆか', index: 23, solid: false, slippery: true },
  p: { name: 'ワープゆか', index: 24, solid: false },
  n: { name: 'ゆきげんや', index: 25, solid: false },
  N: { name: 'ゆきのくさむら', index: 25, solid: false, encounter: true },
};

/** しらない もじが きたときの ほけん */
export const UNKNOWN_TILE: TileDef = { name: '???', index: 6, solid: true };

export function tileOf(ch: string): TileDef {
  return TILES[ch] ?? UNKNOWN_TILE;
}
