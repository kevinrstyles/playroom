/* Offline cache for Audrey's Playroom. Bump VERSION when any file changes. */
var VERSION = 'playroom-v9';
var FILES = [
  './', 'index.html', 'vet.html', 'salon.html', 'groom.html', 'bake.html', 'trip.html', 'manifest.webmanifest',
  'css/common.css', 'js/common.js', 'js/art-animals.js', 'js/art-girl.js', 'js/art-groom.js', 'js/vet.js', 'js/salon.js', 'js/groom.js', 'js/art-bake.js', 'js/bake.js',
  'css/trip.css', 'js/art-trip.js', 'js/trip.js', 'cookies.html', 'js/art-cookies.js', 'js/cookies.js',
  'santa/icons/card-santa.png',
  'movie/index.html', 'movie/css/style.css', 'movie/js/sound.js', 'movie/js/art.js', 'movie/js/store.js', 'movie/js/stage.js',
  'movie/js/snacks.js', 'movie/js/maker.js', 'movie/js/theater.js', 'movie/js/app.js', 'movie/icons/card-movie.svg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); }
      return res;
    });
  }));
});
