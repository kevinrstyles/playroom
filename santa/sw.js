/* Offline cache for Santa's Big Night. Bump VERSION when any file changes,
   including when new PNGs are added to art/santa/. */
var VERSION = 'santa-v1';
var FILES = [
  './', 'index.html', 'dress.html', 'workshop.html', 'reindeer.html', 'sleigh.html', 'sneak.html', 'manifest.webmanifest',
  'css/common.css', 'js/common.js', 'js/art.js', 'js/scene.js',
  'js/dress.js', 'js/workshop.js', 'js/reindeer.js', 'js/sleigh.js', 'js/sneak.js',
  'icons/card-santa.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Cached files first. PNGs that arrive later are saved the first time they load.
   Missing pictures are never cached, so a new PNG shows up as soon as it is there. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); }
      return res;
    });
  }));
});
