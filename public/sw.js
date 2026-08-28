/* ハルモン Service Worker
   オフラインでも あそべるように、ファイルを ためておきます。
   ゲームを こうしんしたら CACHE_NAME の すうじを +1 してください。 */

const CACHE_NAME = 'harumon-v8';

/** さきに ためておく ファイル (ドットえは かるいので ぜんぶ いれます) */
function precacheList() {
  const list = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
  list.push('./assets/tiles/tileset.png', './assets/ui/ball.png');
  const people = [
    'player', 'rival_ren', 'prof_haru', 'mom',
    'villager_a', 'villager_b', 'boy', 'girl', 'amatsuo',
  ];
  for (const p of people) list.push(`./assets/trainers/${p}.png`);
  for (let no = 1; no <= 77; no++) {
    list.push(`./assets/monsters/monster_${String(no).padStart(3, '0')}.png`);
  }
  return list;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // 1つ しっぱいしても ぜんたいが とまらないように 1つずつ
      Promise.all(precacheList().map((url) => cache.add(url).catch(() => undefined))),
    ),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // ページそのものは まず ネットワーク、だめなら キャッシュ
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))),
    );
    return;
  }

  // それ以外は まず キャッシュ、なければ ネットワーク
  event.respondWith(
    caches.match(req).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
