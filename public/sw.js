const CACHE = 'kf-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Android "Share to KiwiFace": keep the shared file on this device and open /open/ to pick a tool.
function keepShared(file) {
  return new Promise((ok) => {
    const r = indexedDB.open('kf-handoff', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onerror = () => ok();
    r.onsuccess = () => {
      const tx = r.result.transaction('files', 'readwrite');
      tx.objectStore('files').put({ name: file.name || 'shared-file', type: file.type, blob: file, from: 'share', at: Date.now() }, 'last');
      tx.oncomplete = tx.onerror = () => ok();
    };
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method === 'POST' && new URL(req.url).pathname === '/share-target/') {
    e.respondWith((async () => {
      const form = await req.formData().catch(() => null);
      const file = form && form.getAll('file').find((f) => f && typeof f !== 'string' && f.size);
      if (file) { await keepShared(file); return Response.redirect('/open/?shared=1', 303); }
      const text = form ? [form.get('title'), form.get('text'), form.get('url')].filter(Boolean).join(' ') : '';
      return Response.redirect('/open/' + (text ? '?text=' + encodeURIComponent(text.slice(0, 2000)) : ''), 303);
    })());
    return;
  }
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  e.respondWith(
    isPage
      ? fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
          .catch(() => caches.match(req).then((r) => r || caches.match('/')))
      : caches.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
          return res;
        })),
  );
});
