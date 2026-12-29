import { useEffect, useRef } from "react";
import { useRevalidator } from "react-router";
import { fetchEvents } from "~/lib/data";

// How long GitHub Pages lets events.json be cached, so asking sooner is pointless.
const MAX_AGE_MS = 10 * 60 * 1000;

// Phones keep an installed app in memory for days, and reopening it resumes the
// page as it was. Refetch the events when that happens.
export function useRefreshOnResume() {
  const { revalidate } = useRevalidator();
  const refreshedAt = useRef(Date.now());
  const refreshing = useRef(false);

  useEffect(() => {
    const onVisibilityChange = async () => {
      if (document.visibilityState !== "visible" || refreshing.current) return;
      if (Date.now() - refreshedAt.current < MAX_AGE_MS) return;
      refreshing.current = true;
      try {
        // A loader that fails replaces the page with an error, so check the
        // events can be had first. The loader then gets them from the HTTP cache.
        await fetchEvents();
        await revalidate();
        refreshedAt.current = Date.now();
      } catch {
        // No signal: keep the page as it is and try again on the next resume.
      } finally {
        refreshing.current = false;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [revalidate]);
}
