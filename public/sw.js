const CACHE_NAME = "linkcart-shell-v2";
const APP_SHELL = ["/", "/order", "/icon-192.svg", "/icon-512.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "NEW_ORDER") return;
  event.waitUntil(
    self.registration.showNotification("You have got another order", {
      body: `${event.data.customerName} placed an order for ${event.data.productName}.`,
      icon: "/icon-192.svg",
      badge: "/icon-192.svg",
      tag: "new-order",
      renotify: true,
      data: { url: "/" },
    })
  );
});

self.addEventListener("push", (event) => {
  const data = event.data?.json() || { title: "You have got another order", body: "A new order was placed.", url: "/" };
  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: "/icon-192.svg",
    badge: "/icon-192.svg",
    tag: "new-order",
    renotify: true,
    data: { url: data.url || "/" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    const dashboard = windows.find((window) => window.url.endsWith("/"));
    return dashboard ? dashboard.focus() : clients.openWindow(event.notification.data?.url || "/");
  }));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("/")))
  );
});
