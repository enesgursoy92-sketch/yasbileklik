// Simge değişirse dosya adını da değiştirin: telefonlar eski adı önbellekten okur.
// Önce ağ, olmazsa kayıtlı kopya: kural değişikliği hemen ulaşır, internetsiz de çalışır.
const ONBELLEK = 'bileklik-v7';
const DOSYALAR = ['./', 'index.html', 'kurallar.js', 'manifest.webmanifest',
  'icons/logo.png', 'icons/yazi.png', 'icons/bileklik-180.png', 'icons/bileklik-192.png', 'icons/bileklik-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(ONBELLEK)
    .then((c) => c.addAll(DOSYALAR.map((d) => new Request(d, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((a) => a.startsWith('bileklik-') && a !== ONBELLEK).map((a) => caches.delete(a))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const agdan = fetch(e.request.url, { cache: 'no-cache' }).then(async (y) => {
    if (y.ok) await (await caches.open(ONBELLEK)).put(e.request.url, y.clone());
    return y;
  });
  e.waitUntil(agdan.catch(() => {}));
  e.respondWith((async () => {
    const kayitli = await caches.match(e.request, { ignoreSearch: true });
    if (!kayitli) return agdan;
    // Kapıda bağlantı zayıfsa en fazla 2 saniye bekle.
    const sure = new Promise((r) => setTimeout(r, 2000, kayitli));
    return Promise.race([agdan.then((y) => (y.ok ? y : kayitli)).catch(() => kayitli), sure]);
  })());
});
