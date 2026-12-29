import { useEffect } from "react";
import type { Event } from "./data";

declare global {
  interface Window {
    // Defined by the inline Google Analytics script in root.tsx.
    gtag?: (command: "event", name: string, params?: Record<string, string>) => void;
  }
}

// New params also need a custom dimension in GA (Admin → Custom definitions)
// before reports can show them.
export function track(name: string, params?: Record<string, string>) {
  window.gtag?.("event", name, params);
}

export function trackRave(name: string, event: Event) {
  track(name, {
    rave_id: String(event.id),
    rave_name: event.name.slice(0, 100), // GA's limit
    rave_region: event.state,
  });
}

// Counts a view each time the component shows a different event.
export function useTrackRaveView(event: Event) {
  useEffect(() => trackRave("view_rave", event), [event.id]);
}
