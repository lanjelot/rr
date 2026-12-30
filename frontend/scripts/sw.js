// Service worker of the static build, so the app opens without signal.
// event-pages.mjs fills in the two placeholders and writes it to <build>/sw.js.
//
// A new version waits for every tab of the old one to close before taking over,
// so an open page keeps the files it was built with.

const VERSION = "__VERSION__";
const PRECACHE = __PRECACHE__;

const SHELL_CACHE = `shell-${VERSION}`;
const DATA_CACHE = "data";
// Filled by the page with the flyers of bookmarked events, see app/lib/offline.ts
const FLYER_CACHE = "saved-flyers";

const EVENTS_URL = "/data/events.json";
// On a festival's one bar of signal, requests hang rather than fail.
const NETWORK_TIMEOUT_MS = 2500;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await shell.addAll(PRECACHE.map((url) => new Request(url, { cache: "reload" })));
    // The first visit's events were fetched before this worker could see them.
    const data = await caches.open(DATA_CACHE);
    await data.add(EVENTS_URL).catch(() => {});
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("shell-") && name !== SHELL_CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// The network's answer, or the fallback if it fails or takes too long.
async function networkFirst(network, fallback) {
  const cached = await fallback();
  if (!cached) return network;
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS, cached));
  return Promise.race([network.catch(() => cached), timeout]);
}

async function fetchEvents(request) {
  const response = await fetch(request);
  if (!response.ok) throw new Error(`events.json: ${response.status}`);
  const cache = await caches.open(DATA_CACHE);
  await cache.put(EVENTS_URL, response.clone());
  return response;
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  return (await cache.match(request)) ?? fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // Every page is the same app shell, which reads the URL once it boots.
    event.respondWith(networkFirst(fetch(request), async () => (await caches.open(SHELL_CACHE)).match("/")));
  } else if (url.pathname === EVENTS_URL) {
    const network = fetchEvents(request);
    // Let a slow response still update the cache after the timeout has passed.
    event.waitUntil(network.catch(() => {}));
    event.respondWith(networkFirst(network, async () => (await caches.open(DATA_CACHE)).match(EVENTS_URL)));
  } else if (url.pathname.startsWith("/data/")) {
    event.respondWith(cacheFirst(request, FLYER_CACHE));
  } else if (PRECACHE.includes(url.pathname)) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
  }
});

// Sent by the backend, see backend/raveroster/push.py
self.addEventListener("push", (event) => {
  // Browsers want every push shown, so there's always something to show.
  let message = {};
  try {
    message = event.data.json();
  } catch {}
  const { title = "The Rave Roster", body = "See what's coming up", url = "/", image, tag } = message;
  event.waitUntil(self.registration.showNotification(title, {
    body,
    image, // only Android and Windows show it
    tag, // replaces an earlier one with the same tag
    icon: "/raveroster/icons/icon-192.png",
    badge: "/raveroster/icons/badge-96.png",
    data: { url },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window" });
    if (!open) return self.clients.openWindow(url);
    await open.focus();
    return open.navigate(url);
  })());
});
