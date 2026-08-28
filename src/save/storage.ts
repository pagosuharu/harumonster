/**
 * ほぞんばしょ。
 * だいいち こうほ: IndexedDB
 * つかえない ばあい: localStorage
 * どちらも だめなら メモリ (アプリを とじると きえます)
 */

const DB_NAME = 'harumon';
const DB_VERSION = 1;
const STORE = 'save';
const LS_PREFIX = 'harumon.save.';

let memory: Record<string, string> = {};

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      return resolve(null);
    }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    // ブラウザが プロンプトで とまった ばあいの ほけん
    setTimeout(() => resolve(null), 3000);
  });
}

export async function writeRaw(key: string, value: string): Promise<boolean> {
  const db = await openDb();
  if (db) {
    const ok = await new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
    db.close();
    if (ok) {
      // ほけんとして localStorage にも のこす
      try {
        localStorage.setItem(LS_PREFIX + key, value);
      } catch {
        /* ignore */
      }
      return true;
    }
  }
  try {
    localStorage.setItem(LS_PREFIX + key, value);
    return true;
  } catch {
    memory[key] = value;
    return true;
  }
}

export async function readRaw(key: string): Promise<string | null> {
  const db = await openDb();
  if (db) {
    const v = await new Promise<string | null>((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve((req.result as string) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    db.close();
    if (v !== null) return v;
  }
  try {
    const v = localStorage.getItem(LS_PREFIX + key);
    if (v !== null) return v;
  } catch {
    /* ignore */
  }
  return memory[key] ?? null;
}

export async function deleteRaw(key: string): Promise<void> {
  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
  }
  try {
    localStorage.removeItem(LS_PREFIX + key);
  } catch {
    /* ignore */
  }
  delete memory[key];
}
