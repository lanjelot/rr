import { useEffect, useSyncExternalStore } from "react";
import { useGenres } from "~/contexts/genre-context";
import { useRegion } from "~/contexts/region-context";
import { isInstalled, isIos } from "./install";
import { supportsServiceWorker } from "./offline";

// The Worker in push-worker/, which stores who to notify. The backend sends the
// notifications (manage.py push) and scripts/sw.js shows them.
const PUSH_API = "https://raveroster-push.raveroster.workers.dev";
// Pairs with VAPID_PRIVATE_KEY in .env. Changing it drops every subscriber.
const VAPID_PUBLIC_KEY = "BBTe6heqX8mnex0sHxujanUVoVsWjwhfoLzu4lcvWhB6NeEIImmFcTPUqO9RlxtHeFpE6bF-b81P13VW2syqrDo";

// What the Worker was last sent, and when. Its presence is what "on" means.
const STORAGE_KEY = "pushSynced";
// Sent again now and then even if nothing changed, in case the Worker lost it.
const RESYNC_MS = 7 * 24 * 60 * 60 * 1000;

type Prefs = { regions: string[]; excludedSubregions: string[]; genres: string[]; hideClubs: boolean };

// "install": iPhones only have notifications in the installed app.
export type PushStatus = "unsupported" | "install" | "blocked" | "off" | "on" | "busy" | "failed";

let transient: "busy" | "failed" | null = null;
const listeners = new Set<() => void>();

function setTransient(next: typeof transient) {
  transient = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function loadSynced(): { body: string; at: number } | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
  } catch {
    return null;
  }
}

function getStatus(): PushStatus {
  if (!supportsServiceWorker()) return "unsupported";
  if (!("PushManager" in window) || !("Notification" in window)) {
    return isIos() && !isInstalled() ? "install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  if (transient) return transient;
  return Notification.permission === "granted" && loadSynced() ? "on" : "off";
}

export function usePushStatus(): PushStatus {
  return useSyncExternalStore(subscribe, getStatus);
}

function decodeKey(base64url: string) {
  const binary = atob(base64url.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function callApi(method: "PUT" | "DELETE", body: string) {
  const response = await fetch(`${PUSH_API}/subscription`, {
    method,
    headers: { "Content-Type": "application/json" },
    body,
  });
  if (!response.ok) throw new Error(`push API: ${response.status}`);
}

// Subscribes the device if it isn't already, and tells the Worker if anything
// changed: its filters, or its address, which browsers replace at times.
async function sync(prefs: Prefs) {
  const { pushManager } = await navigator.serviceWorker.ready;
  const subscription = await pushManager.getSubscription() ?? await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: decodeKey(VAPID_PUBLIC_KEY),
  });
  const body = JSON.stringify({ subscription, ...prefs });
  const synced = loadSynced();
  if (synced?.body === body && Date.now() - synced.at < RESYNC_MS) return;
  await callApi("PUT", body);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ body, at: Date.now() }));
}

// Has to be called from a tap: browsers ignore permission requests otherwise.
export async function enablePush(prefs: Prefs) {
  setTransient("busy");
  try {
    if (await Notification.requestPermission() === "granted") await sync(prefs);
    setTransient(null);
  } catch {
    setTransient("failed");
  }
}

export async function disablePush() {
  setTransient("busy");
  localStorage.removeItem(STORAGE_KEY);
  try {
    const { pushManager } = await navigator.serviceWorker.ready;
    const subscription = await pushManager.getSubscription();
    if (subscription) {
      // Unsubscribing is enough to stop them: the backend drops dead addresses.
      await callApi("DELETE", JSON.stringify({ endpoint: subscription.endpoint })).catch(() => {});
      await subscription.unsubscribe();
    }
  } catch {}
  setTransient(null);
}

// The visitor's own filters, not those of a shared link they're looking at.
export function usePushPrefs(): Prefs {
  const { ownRegions, ownExcludedSubregions } = useRegion();
  const { selectedGenres, hideClubs } = useGenres();
  return { regions: ownRegions, excludedSubregions: ownExcludedSubregions, genres: selectedGenres, hideClubs };
}

// Keeps the Worker up to date with the filters, waiting for a pause in the ticking.
export function usePushSync() {
  const status = usePushStatus();
  const prefs = usePushPrefs();
  const key = JSON.stringify(prefs);

  useEffect(() => {
    if (status !== "on") return;
    // Without signal it's sent the next time the app opens.
    const timer = setTimeout(() => sync(prefs).catch(() => {}), 2000);
    return () => clearTimeout(timer);
  }, [status, key]);
}
