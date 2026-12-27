/* Service Worker: يعمل التطبيق بدون إنترنت بعد أول فتح */
const CACHE = 'saif-v1';
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./firebase-config.js", "./assets/apple-touch-icon.png", "./assets/av-arabic.png", "./assets/av-english.png", "./assets/av-french.png", "./assets/av-ict.png", "./assets/av-math.png", "./assets/av-science.png", "./assets/av-social.png", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/icon-maskable-192.png", "./assets/icon-maskable-512.png", "./assets/logo-round.png", "./assets/logo.png", "./assets/saif-celebrate.png", "./assets/saif-thinking.png", "./assets/saif-welcome.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('saif-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/__/') || url.pathname.includes('/app/')) return;
  if (url.origin !== location.origin && !url.hostname.includes('fonts.g')) return;
  const same = url.origin === location.origin;
  const put = res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, cp)); } return res; };
  if (req.mode === 'navigate') { /* الصفحة: أحدث نسخة من الإنترنت أولاً، والمحفوظة لو مفيش نت أو النت بطيء */
    e.respondWith(caches.match('./index.html').then(hit => {
      const net = fetch(url.href, { cache: 'no-cache' }).then(put);
      if (!hit) return net;
      return Promise.race([net.then(r => r.ok ? r : hit), new Promise(r => setTimeout(() => r(hit), 5000))]).catch(() => hit);
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req, same ? { cache: 'no-cache' } : {}).then(put).catch(() => hit || Response.error());
    return hit || net;
  }));
});
