/**
 * まちの なかの たてもの (かいふくセンター / ショップ) の ひながた。
 *
 * まちを ふやすときは
 *   makeCenter('nagisa', 'ナギサシティ', 'nagisa_city', 4, 5)
 * のように よぶだけで、おなじ つくりの たてものが できます。
 *
 * みための ちがう たてものを つくりたいときは、
 * ふつうの マップファイルと おなじように てで かいても かまいません。
 */

import type { MapData } from '../../types';

/** モンスターかいふくセンター */
export function makeCenter(
  townId: string,
  townName: string,
  backMap: string,
  backX: number,
  backY: number,
): MapData {
  return {
    id: `${townId}_center`,
    name: 'かいふくセンター',
    bgm: 'indoor',
    indoor: true,
    layout: [
      '||||||||||||',
      '|___MMMM___|',
      '|__________|',
      '|__________|',
      '|__________|',
      '|B__=__=__B|',
      '|__________|',
      '|__________|',
      '|____DD____|',
      'WWWWWWWWWWWW',
    ],
    warps: [
      { x: 4, y: 8, toMap: backMap, toX: backX, toY: backY, toDir: 'down' },
      { x: 5, y: 8, toMap: backMap, toX: backX, toY: backY, toDir: 'down' },
    ],
    npcs: [
      {
        id: 'nurse',
        sprite: 'girl',
        x: 5,
        y: 3,
        dir: 'down',
        script: [
          {
            t: 'say',
            lines: [`ようこそ ${townName}の かいふくセンターへ。`, 'モンスターを げんきに しますか？'],
          },
          { t: 'se', name: 'heal' },
          { t: 'healParty' },
          { t: 'setHealPoint', map: `${townId}_center`, x: 5, y: 6 },
          {
            t: 'say',
            lines: [
              'モンスターは すっかり げんきに なりました！',
              'ここを あなたの きゅうけいばしょとして きろくしました。',
            ],
          },
        ],
      },
      {
        id: 'center_visitor',
        sprite: 'villager_b',
        x: 2,
        y: 6,
        dir: 'right',
        script: [{ t: 'say', lines: ['たびの とちゅうは ここで やすむのが いちばんさ。'] }],
      },
    ],
  };
}

/** ショップ */
export function makeShop(
  townId: string,
  shopId: string,
  backMap: string,
  backX: number,
  backY: number,
  hint: string,
): MapData {
  return {
    id: `${townId}_shop`,
    name: 'ショップ',
    bgm: 'indoor',
    indoor: true,
    layout: [
      '||||||||||',
      '||||||||||',
      '|BB____BB|',
      '|________|',
      '|________|',
      '|________|',
      '|________|',
      '|___DD___|',
      'WWWWWWWWWW',
    ],
    warps: [
      { x: 4, y: 7, toMap: backMap, toX: backX, toY: backY, toDir: 'down' },
      { x: 5, y: 7, toMap: backMap, toX: backX, toY: backY, toDir: 'down' },
    ],
    npcs: [
      {
        id: 'shopkeeper',
        sprite: 'villager_a',
        x: 4,
        y: 3,
        dir: 'down',
        script: [{ t: 'shop', id: shopId }],
      },
      {
        id: 'shop_customer',
        sprite: 'boy',
        x: 7,
        y: 5,
        dir: 'left',
        script: [{ t: 'say', lines: [hint] }],
      },
    ],
  };
}
