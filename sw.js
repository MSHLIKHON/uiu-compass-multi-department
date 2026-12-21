const CACHE = 'uiu-compass-shell-v6.0.4';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './assets/uiu-cover-logo.png', './assets/icon-192.png', './assets/icon-512.png', './assets/compass-mark.svg', './assets/maker-portrait.jpg', './assets/workspace-icons.svg',
  './assets/type.css', './assets/icons.css',
  ...['inter-latin-wght-normal','hind-siliguri-bengali-400-normal','hind-siliguri-bengali-600-normal','hind-siliguri-bengali-700-normal','fa-solid-900','fa-regular-400','fa-brands-400'].map(name => './assets/fonts/' + name + '.woff2'),
  './src/utilities.css', './src/styles.css?v=6.0.4', './src/compass.css?v=6.0.4', './src/redesign.css?v=6.0.4', './src/landing.css?v=6.0.4', './src/pdf-tools.js?v=6.0.4',
  './src/data.js?v=6.0.4', './src/app.js?v=6.0.4', './src/data.json?v=2.5.0', './src/exam-routines.json?v=6.0.4',
  './src/home.js?v=6.0.4', './src/lib/calculator.js?v=6.0.4', './src/first-run.js', './src/core-flows.js',
  ...['academic','finance','state','planner','ucam','html','events','schema','cohorts'].map(name => './src/lib/' + name + '.js')
];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('uiu-compass-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./index.html')));
  } else {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
  }
});
