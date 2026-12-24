// DJ Hogar: recibe las notificaciones, abre la app en la pestaña que corresponde y la deja abrir aunque no haya señal.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.titulo || 'DJ Hogar', {
    body: d.texto || 'Toca para abrir la app.', icon: 'icon-192.png', data: { tab: d.tab || 'pagos' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data || {}).tab || 'pagos';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    if (cs.length) { cs[0].postMessage({ tab }); return cs[0].focus(); }
    return self.clients.openWindow('./#' + tab);
  }));
});

// La página (sin datos, solo la interfaz) queda guardada. Siempre se busca la versión nueva primero;
// la guardada se usa solo si la red falla o tarda más de 3 segundos.
const PAGINA = 'dj-hogar-pagina';
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: pregunta siempre a GitHub, que si no deja ver hasta 10 minutos la versión anterior.
  const red = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(PAGINA)).put('./', r.clone());
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith((async () => {
    const guardada = await (await caches.open(PAGINA)).match('./');
    if (!guardada) return red;
    const tarde = new Promise(ok => setTimeout(ok, 3000, guardada));
    return Promise.race([red.catch(() => guardada), tarde]);
  })());
});
