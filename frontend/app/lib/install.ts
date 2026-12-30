import { useSyncExternalStore } from "react";
import { track } from "./analytics";

// Not in TypeScript's DOM types: only Chromium browsers have it.
type InstallPromptEvent = globalThis.Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };

let installPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setInstallPrompt(event: InstallPromptEvent | null) {
  installPrompt = event;
  listeners.forEach((listener) => listener());
}

// Fires once, soon after the page loads, so root.tsx imports this to be listening
// by then. Prevented to offer it from the settings menu rather than a browser banner.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setInstallPrompt(event as InstallPromptEvent);
  });
  // Chromium only: iPhones never report an install, so root.tsx also tags all
  // analytics with app_mode.
  window.addEventListener("appinstalled", () => {
    setInstallPrompt(null);
    track("pwa_install");
  });
}

export function isInstalled(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

// iPads report themselves as Macs, but no Mac has a touch screen.
export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

// How this browser can install the app: "prompt" with promptInstall(), "ios" by
// hand from the share sheet, or null if it can't or already is.
export function useInstallMethod(): "prompt" | "ios" | null {
  const prompt = useSyncExternalStore(subscribe, () => installPrompt);
  if (isInstalled()) return null;
  if (prompt) return "prompt";
  return isIos() ? "ios" : null;
}

export async function promptInstall() {
  const prompt = installPrompt;
  // Each event can only be used once; the browser sends another if dismissed.
  setInstallPrompt(null);
  await prompt?.prompt();
}
