/* Çevrimdışı çalışma katmanı. Sürüm ve dosya listesi derleme sırasında doldurulur. */
const VERSION = '21b6f7ffdc05';
const PRECACHE = `precache-${VERSION}`;
const PHOTOS = 'runtime-photos';
const FILES = ["./apple-touch-icon.png","./assets/index-D0f_SdO1.css","./assets/index-RxOK6rbS.js","./favicon.svg","./icon-192.png","./icon-512.png","./img/8110te-hero.png","./img/8110te-thumb.png","./img/820te-thumb.jpg","./img/835h-hero.png","./img/835h-thumb.png","./img/838te-hero.png","./img/838te-thumb.png","./img/848h-hero.png","./img/848h-thumb.png","./img/848te-hero.png","./img/848te-thumb.png","./img/856h-hero.png","./img/856h-thumb.png","./img/856he-hero.png","./img/856he-thumb.png","./img/870he-hero.png","./img/870he-thumb.png","./img/877h-hero.png","./img/877h-thumb.png","./img/890h-hero.png","./img/890h-thumb.png","./img/9017fzts-hero.png","./img/9017fzts-thumb.png","./img/9018f-hero.png","./img/9018f-thumb.png","./img/9027f-hero.png","./img/9027f-thumb.png","./img/9027fe-hero.png","./img/9027fe-thumb.png","./img/9059f-hero.png","./img/9059f-thumb.png","./img/909ecr-hero.png","./img/909ecr-thumb.png","./img/9135f-hero.png","./img/9135f-thumb.png","./img/913fcr-hero.png","./img/913fcr-thumb.png","./img/915fcr-hero.png","./img/915fcr-thumb.png","./img/922f-hero.png","./img/922f-thumb.png","./img/922fe-hero.png","./img/922fe-thumb.png","./img/926f-hero.png","./img/926f-thumb.png","./img/928f-hero.png","./img/928f-thumb.png","./img/930f-hero.png","./img/930f-thumb.png","./img/936f-thumb.jpg","./img/939f-hero.png","./img/939f-thumb.png","./img/942f-thumb.jpg","./img/952f-hero.png","./img/952f-thumb.png","./img/975f-thumb.jpg","./img/995f-hero.png","./img/995f-thumb.png","./img/home-hero.jpg","./index.html","./manifest.webmanifest"];
/** Sunucu Vary başlığı gönderse de kayıtlı kopya kullanılsın. */
const MATCH = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith('precache-') && key !== PRECACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Sayfa açılışı: önce ağ (güncel sürüm gelsin), ağ yoksa kayıtlı kopya.
  if (request.mode === 'navigate') {
    const shell = new URL('index.html', self.registration.scope).href;
    event.respondWith(fetch(request).catch(() => caches.match(shell, MATCH)));
    return;
  }

  // Diğer dosyalar: önce kayıtlı kopya; galeri fotoğrafları ilk görüldüğünde kaydedilir.
  event.respondWith(
    caches.match(request, MATCH).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response.ok && url.pathname.includes('/img/')) {
          const copy = response.clone();
          caches.open(PHOTOS).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
