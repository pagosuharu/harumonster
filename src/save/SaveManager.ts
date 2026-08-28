/**
 * セーブ / ロード の まどぐち。
 */

import { GameState } from '../game/GameState';
import { migrate, SAVE_SLOT, type SaveData } from './SaveData';
import { deleteRaw, readRaw, writeRaw } from './storage';

export const SaveManager = {
  async save(): Promise<boolean> {
    const data = GameState.snapshot();
    try {
      return await writeRaw(SAVE_SLOT, JSON.stringify(data));
    } catch (e) {
      console.error('セーブに しっぱいしました', e);
      return false;
    }
  },

  async load(): Promise<SaveData | null> {
    const raw = await readRaw(SAVE_SLOT);
    if (!raw) return null;
    try {
      return migrate(JSON.parse(raw));
    } catch (e) {
      console.error('セーブデータが よめません', e);
      return null;
    }
  },

  async exists(): Promise<boolean> {
    return (await readRaw(SAVE_SLOT)) !== null;
  },

  async erase(): Promise<void> {
    await deleteRaw(SAVE_SLOT);
  },
};
