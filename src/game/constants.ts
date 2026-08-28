/**
 * ゲームぜんたいの すうじ。
 * ここを かえると みため や スピードが かわります。
 */

/** 1マスの おおきさ (ドット) */
export const TILE = 16;

/**
 * ろんりかいぞうど。
 * ゲームボーイ (160x144) の ちょうど 2ばい。
 * せかいは カメラを 2ばいズームして えがくので、
 * みえる はんいは ゲームボーイと おなじ 10x9マス です。
 * UI と もじは 2ばいの 320x288 で えがくので くっきり します。
 */
export const SCREEN_W = 320;
export const SCREEN_H = 288;

/** せかいの ズームりつ (せいすうばい にしてください) */
export const WORLD_ZOOM = 2;

/** がめんに みえる マスかず */
export const VIEW_TILES_X = SCREEN_W / (TILE * WORLD_ZOOM); // 10
export const VIEW_TILES_Y = SCREEN_H / (TILE * WORLD_ZOOM); // 9

/** 1マスを あるくのに かかる フレームすう (ゲームボーイと おなじ 16) */
export const WALK_FRAMES = 16;

/** むきを かえるだけの ときの まちフレーム */
export const TURN_FRAMES = 4;

/** ないぶの こていフレームレート */
export const FIXED_FPS = 60;
export const FIXED_STEP_MS = 1000 / FIXED_FPS;

/** メッセージウインドウ */
export const MSG_LINE_CHARS = 17; // 1ぎょうの もじすう
export const MSG_LINES = 2; // 1ページの ぎょうすう
export const MSG_CHAR_FRAMES = 2; // 1もじ だすのに かかる フレーム

/** もじの おおきさ */
export const FONT_SIZE = 16;
export const FONT_FAMILY = "'DotGothic16', 'Hiragino Kaku Gothic ProN', sans-serif";

/** レベルの じょうげん */
export const MAX_LEVEL = 100;
/** てもちに もてる モンスターの かず */
export const PARTY_MAX = 6;
