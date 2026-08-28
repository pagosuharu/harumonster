/**
 * BGM の データ。
 *
 * かきかた
 *   "C4:4 E4:4 G4:8 -:4"
 *   おと:ながさ を スペースで くぎる。
 *   ながさは 16ぶおんぷ の こすう (4 = 4ぶおんぷ、8 = 2ぶおんぷ)。
 *   "-" は やすみ。
 *
 * おとは C4 = まんなかのド。 C#4 のように # も つかえます。
 * ここを かきかえるだけで きょくを かえられます。
 */

export type WaveName = 'pulse12' | 'pulse25' | 'pulse50' | 'triangle' | 'noise';

export interface Channel {
  wave: WaveName;
  /** 0.0 〜 1.0 */
  volume: number;
  pattern: string;
}

export interface Track {
  bpm: number;
  channels: Channel[];
}

/** タイトルがめん */
const title: Track = {
  bpm: 104,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.22,
      pattern:
        'G4:4 C5:4 E5:8 D5:4 C5:4 G4:8 A4:4 C5:4 D5:8 E5:8 D5:4 B4:4 C5:16 ' +
        'G4:4 C5:4 E5:8 G5:4 E5:4 D5:8 C5:4 D5:4 E5:8 D5:8 G4:4 B4:4 C5:16',
    },
    {
      wave: 'pulse25',
      volume: 0.13,
      pattern:
        'E4:8 G4:8 B4:8 G4:8 F4:8 A4:8 G4:8 E4:8 ' +
        'E4:8 G4:8 C5:8 B4:8 A4:8 F4:8 E4:8 E4:8',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern:
        'C3:8 C3:8 G2:8 G2:8 F2:8 F2:8 G2:8 G2:8 ' +
        'C3:8 C3:8 A2:8 A2:8 F2:8 F2:8 G2:8 G2:8',
    },
  ],
};

/** ハジメむら */
const village: Track = {
  bpm: 118,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.2,
      pattern:
        'E5:4 D5:4 C5:4 D5:4 E5:4 E5:4 E5:8 D5:4 D5:4 D5:8 E5:4 G5:4 G5:8 ' +
        'E5:4 D5:4 C5:4 D5:4 E5:4 E5:4 E5:4 E5:4 D5:4 D5:4 E5:4 D5:4 C5:16',
    },
    {
      wave: 'pulse12',
      volume: 0.1,
      pattern:
        'C5:8 B4:8 C5:8 G4:8 C5:8 B4:8 C5:8 G4:8 ' +
        'C5:8 B4:8 C5:8 G4:8 A4:8 G4:8 E4:16',
    },
    {
      wave: 'triangle',
      volume: 0.28,
      pattern:
        'C3:8 G3:8 C3:8 G3:8 F3:8 C4:8 G3:8 G3:8 ' +
        'C3:8 G3:8 C3:8 G3:8 F3:8 G3:8 C3:16',
    },
  ],
};

/** つうじょうフィールド (1ばんどうろ など) */
const field: Track = {
  bpm: 132,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.2,
      pattern:
        'G4:4 A4:4 B4:4 D5:4 B4:8 G4:8 A4:4 B4:4 C5:4 A4:4 G4:16 ' +
        'E5:4 D5:4 B4:4 A4:4 G4:8 A4:8 B4:4 A4:4 G4:4 E4:4 D4:16',
    },
    {
      wave: 'pulse25',
      volume: 0.11,
      pattern:
        'D4:8 G4:8 D4:8 G4:8 E4:8 A4:8 D4:8 D4:8 ' +
        'G4:8 B4:8 G4:8 D4:8 C4:8 E4:8 D4:16',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern:
        'G2:4 G2:4 D3:8 G2:4 G2:4 D3:8 C3:4 C3:4 G3:8 D3:4 D3:4 D3:8 ' +
        'G2:4 G2:4 D3:8 B2:4 B2:4 D3:8 C3:4 C3:4 E3:8 D3:8 D3:8',
    },
    {
      wave: 'noise',
      volume: 0.07,
      pattern: 'C4:2 -:2 C4:2 -:2 C4:2 -:2 C4:2 -:2 C4:2 -:2 C4:2 -:2 C4:2 -:2 C4:2 -:2',
    },
  ],
};

/** たてもののなか */
const indoor: Track = {
  bpm: 96,
  channels: [
    {
      wave: 'pulse25',
      volume: 0.18,
      pattern: 'C5:8 E5:8 G5:8 E5:8 F5:8 E5:8 D5:8 C5:8 D5:8 C5:8 A4:8 G4:16',
    },
    {
      wave: 'triangle',
      volume: 0.26,
      pattern: 'C3:16 F3:16 G3:16 C3:16 F3:16 G3:8 C3:8',
    },
  ],
};

/** やせいモンスターせん */
const battleWild: Track = {
  bpm: 150,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.2,
      pattern:
        'A4:2 A4:2 C5:4 A4:2 C5:2 E5:4 D5:4 C5:4 A4:8 ' +
        'G4:2 G4:2 B4:4 G4:2 B4:2 D5:4 C5:4 B4:4 G4:8',
    },
    {
      wave: 'pulse12',
      volume: 0.1,
      pattern: 'E4:4 E4:4 A4:4 A4:4 E4:4 E4:4 A4:4 A4:4 D4:4 D4:4 G4:4 G4:4 D4:4 D4:4 G4:8',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern: 'A2:4 A2:4 E3:4 A2:4 A2:4 A2:4 E3:4 A2:4 G2:4 G2:4 D3:4 G2:4 G2:4 G2:4 D3:8',
    },
    {
      wave: 'noise',
      volume: 0.08,
      pattern: 'C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2',
    },
  ],
};

/** トレーナーせん */
const battleTrainer: Track = {
  bpm: 158,
  channels: [
    {
      wave: 'pulse25',
      volume: 0.21,
      pattern:
        'D5:2 C5:2 D5:4 F5:4 E5:4 D5:2 C5:2 A4:4 C5:8 ' +
        'D5:2 E5:2 F5:4 A5:4 G5:4 F5:2 E5:2 D5:4 D5:8',
    },
    {
      wave: 'pulse50',
      volume: 0.11,
      pattern: 'D4:4 F4:4 A4:4 F4:4 C4:4 E4:4 G4:4 E4:4 D4:4 F4:4 A4:4 F4:4 G4:4 F4:4 D4:8',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern: 'D3:2 D3:2 D3:4 A2:4 D3:4 C3:2 C3:2 C3:4 G2:4 C3:4 D3:2 D3:2 A2:4 D3:8',
    },
    {
      wave: 'noise',
      volume: 0.09,
      pattern: 'C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2',
    },
  ],
};

/** ライバルせん */
const battleRival: Track = {
  bpm: 166,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.22,
      pattern:
        'E5:2 D5:2 E5:2 G5:2 E5:4 D5:4 B4:4 D5:4 E5:8 ' +
        'G5:2 F5:2 E5:2 D5:2 C5:4 E5:4 D5:4 B4:4 E5:8',
    },
    {
      wave: 'pulse12',
      volume: 0.12,
      pattern: 'B4:4 E5:4 B4:4 G4:4 A4:4 E5:4 A4:4 C5:4 B4:4 E5:4 B4:4 G4:4 B4:8 B4:8',
    },
    {
      wave: 'triangle',
      volume: 0.31,
      pattern: 'E3:2 E3:2 B2:4 E3:4 E3:4 A2:2 A2:2 E3:4 A2:4 A2:4 B2:4 B2:4 E3:8',
    },
    {
      wave: 'noise',
      volume: 0.09,
      pattern: 'C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2',
    },
  ],
};

/** トーカイリーグ (けんちく の なか) */
const league: Track = {
  bpm: 92,
  channels: [
    {
      wave: 'pulse25',
      volume: 0.18,
      pattern: 'A4:8 C5:8 E5:8 C5:8 D5:8 F5:8 E5:16 G4:8 B4:8 D5:8 B4:8 A4:16 A4:8',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern: 'A2:16 F2:16 G2:16 A2:16 F2:16 G2:8 A2:8',
    },
  ],
};

/** してんのうせん */
const battleElite: Track = {
  bpm: 162,
  channels: [
    {
      wave: 'pulse25',
      volume: 0.22,
      pattern:
        'A4:2 C5:2 E5:2 A5:2 G5:4 E5:4 F5:2 E5:2 D5:2 C5:2 B4:4 D5:4 ' +
        'C5:2 E5:2 G5:2 C6:2 B5:4 G5:4 A5:2 G5:2 F5:2 E5:2 A4:8',
    },
    {
      wave: 'pulse50',
      volume: 0.12,
      pattern: 'A3:4 E4:4 A3:4 C4:4 F3:4 C4:4 F3:4 A3:4 G3:4 D4:4 G3:4 B3:4 A3:8 E4:8',
    },
    {
      wave: 'triangle',
      volume: 0.31,
      pattern: 'A2:2 A2:2 A2:4 E3:4 A2:4 F2:2 F2:2 F2:4 C3:4 F2:4 G2:2 G2:2 D3:4 A2:8',
    },
    {
      wave: 'noise',
      volume: 0.09,
      pattern: 'C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2 C4:2',
    },
  ],
};

/** チャンピオンせん */
const battleChampion: Track = {
  bpm: 172,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.23,
      pattern:
        'E5:2 G5:2 B5:2 E6:2 D6:4 B5:4 C6:2 B5:2 A5:2 G5:2 F5:4 A5:4 ' +
        'G5:2 B5:2 D6:2 G6:2 F6:4 D6:4 E6:2 D6:2 C6:2 B5:2 E5:8',
    },
    {
      wave: 'pulse12',
      volume: 0.13,
      pattern: 'E4:4 B4:4 E4:4 G4:4 C4:4 G4:4 C4:4 E4:4 D4:4 A4:4 D4:4 F4:4 E4:8 B4:8',
    },
    {
      wave: 'triangle',
      volume: 0.32,
      pattern: 'E2:2 E2:2 B2:4 E3:4 E2:4 C3:2 C3:2 G3:4 C3:4 C3:4 D3:2 D3:2 A3:4 E2:8',
    },
    {
      wave: 'noise',
      volume: 0.1,
      pattern: 'C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:2 -:2 C4:2 C4:2 C4:4',
    },
  ],
};

/**
 * レンの さいごの 1ぴき。
 * さいしょに たたかった ときの メロディー (battle_rival) を
 * ゆっくり・あつく アレンジしたもの。
 */
const battleChampionFinal: Track = {
  bpm: 132,
  channels: [
    {
      wave: 'triangle',
      volume: 0.26,
      pattern:
        'E5:4 D5:4 E5:4 G5:4 E5:8 D5:8 B4:8 D5:8 E5:16 ' +
        'G5:4 F5:4 E5:4 D5:4 C5:8 E5:8 D5:8 B4:8 E5:16',
    },
    {
      wave: 'pulse50',
      volume: 0.16,
      pattern:
        'B4:8 E5:8 B4:8 G4:8 A4:8 E5:8 A4:8 C5:8 ' +
        'B4:8 E5:8 B4:8 G4:8 B4:16 B4:16',
    },
    {
      wave: 'triangle',
      volume: 0.32,
      pattern: 'E2:8 B2:8 E3:8 B2:8 A2:8 E3:8 A2:8 A2:8 E2:8 B2:8 E3:8 B2:8 E2:16 E2:16',
    },
  ],
};

/** でんどういり */
const hall: Track = {
  bpm: 84,
  channels: [
    {
      wave: 'pulse25',
      volume: 0.2,
      pattern: 'C5:8 E5:8 G5:16 F5:8 E5:8 D5:16 E5:8 G5:8 C6:16 B5:8 G5:8 C5:16',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern: 'C3:16 G3:16 F3:16 G3:16 C3:16 A3:16 G3:16 C3:16',
    },
  ],
};

/** エンディング (スタッフロール) */
const ending: Track = {
  bpm: 100,
  channels: [
    {
      wave: 'pulse50',
      volume: 0.19,
      pattern:
        'G4:4 C5:4 E5:8 D5:4 C5:4 G4:8 A4:4 C5:4 F5:8 E5:8 D5:4 B4:4 C5:16 ' +
        'E5:4 G5:4 C6:8 B5:4 A5:4 G5:8 F5:4 E5:4 D5:8 E5:8 C5:16',
    },
    {
      wave: 'pulse12',
      volume: 0.11,
      pattern:
        'E4:8 G4:8 C5:8 G4:8 F4:8 A4:8 G4:8 E4:8 ' +
        'G4:8 C5:8 E5:8 C5:8 B4:8 G4:8 E4:16',
    },
    {
      wave: 'triangle',
      volume: 0.3,
      pattern:
        'C3:8 G3:8 C3:8 G3:8 F3:8 C4:8 G3:8 G3:8 ' +
        'C3:8 G3:8 E3:8 G3:8 F3:8 G3:8 C3:16',
    },
  ],
};

export const TRACKS: Record<string, Track> = {
  title,
  village,
  field,
  indoor,
  battle_wild: battleWild,
  battle_trainer: battleTrainer,
  battle_rival: battleRival,
  league,
  battle_elite: battleElite,
  battle_champion: battleChampion,
  battle_champion_final: battleChampionFinal,
  hall,
  ending,
};

export type TrackName = keyof typeof TRACKS;
