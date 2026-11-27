const CACHE_NAME = 'raiz-nativa-v2';
const ASSETS = [
  './index.html',
  './productos.html',
  './contacto.html',
  './login.html',
  './chat.html',
  './subastas.html',
  './styles.css',
  './main.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});