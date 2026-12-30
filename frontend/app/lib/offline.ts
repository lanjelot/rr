import { fetchEvents, STATIC_DATA } from "./data";

// Only the static build has a service worker (see scripts/sw.js).
const OFFLINE_SUPPORT = import.meta.env.PROD && STATIC_DATA;
// Same name as in scripts/sw.js, which serves flyers from it.
const FLYER_CACHE = "saved-flyers";

export function supportsServiceWorker(): boolean {
  return OFFLINE_SUPPORT && "serviceWorker" in navigator && "caches" in window;
}

export function registerServiceWorker() {
  if (supportsServiceWorker()) navigator.serviceWorker.register("/sw.js").catch(() => {});
}

async function syncFlyers(eventIds: number[]) {
  await navigator.serviceWorker.ready;
  const events = (await fetchEvents()).filter((event) => eventIds.includes(event.id));
  const wanted = new Set(events.flatMap(({ preview, flyer }) => [preview, flyer]));

  const cache = await caches.open(FLYER_CACHE);
  const stored = new Set<string>();
  for (const { url } of await cache.keys()) {
    const { pathname } = new URL(url);
    if (wanted.has(pathname)) stored.add(pathname);
    else await cache.delete(url);
  }
  // One failing (no signal) is picked up by the next sync.
  await Promise.allSettled([...wanted].filter((path) => !stored.has(path)).map((path) => cache.add(path)));
}

// One sync at a time, so quick bookmark toggles don't undo each other.
let queue: Promise<void> = Promise.resolve();

// Keeps the flyers of bookmarked events on the device, and only those.
export function keepFlyersOffline(eventIds: number[]) {
  if (supportsServiceWorker()) queue = queue.then(() => syncFlyers(eventIds)).catch(() => {});
}
