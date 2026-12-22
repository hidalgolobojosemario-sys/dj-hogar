// DJ Hogar: recibe las notificaciones y abre la app en la pestaña que corresponde.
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
