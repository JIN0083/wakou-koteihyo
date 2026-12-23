// 和興 工程表 — 画面だけを保存。データ（Apps Script へのPOST）は保存しない
const CACHE = 'wakou-koteihyo-v2';
const SHELL = ['./', 'manifest.webmanifest', 'icons/icon-192-blue.png', 'icons/icon-512-blue.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('wakou-')).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // いつも最新を取りに行く。圏外か、1秒たっても返らないときは保存した画面を出す（新しい画面は次に開いたとき）
  const old = () => caches.match(r.mode === 'navigate' ? './' : r, {ignoreSearch: true});
  const net = fetch(r.url, {cache: 'no-cache'}).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r.mode === 'navigate' ? './' : r, cp)); } return res; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 1000)).then(old).then(x => x || net)]).catch(old));
});
