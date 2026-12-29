import { useEffect, useState } from "react";
import { fetchEvents, type Event } from "~/lib/data";
import { cn, isFutureEvent } from "~/lib/utils";

const MAX_FLYERS = 18;

// The next flyers up, taking one from each region in turn so the wall isn't all
// Melbourne and Sydney.
function pickFlyers(events: Event[]): Event[] {
  const byRegion = new Map<string, Event[]>();
  for (const event of events.filter(isFutureEvent)) {
    byRegion.set(event.region, [...(byRegion.get(event.region) ?? []), event]);
  }
  const queues = [...byRegion.values()];
  const picked: Event[] = [];
  for (let i = 0; picked.length < MAX_FLYERS && queues.some((queue) => i < queue.length); i++) {
    picked.push(...queues.flatMap((queue) => queue[i] ?? []));
  }
  return picked.slice(0, MAX_FLYERS);
}

// Upcoming flyers filling the screen behind its parent, which has to be
// `isolate`. Purely decorative: without events it's just the plain background.
export function FlyerWall() {
  const [flyers, setFlyers] = useState<Event[]>([]);

  useEffect(() => {
    let stale = false;
    fetchEvents()
      .then((events) => { if (!stale) setFlyers(pickFlyers(events)); })
      .catch(() => {});
    return () => { stale = true; };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
        {flyers.map((event, i) => (
          <img
            key={event.id}
            src={event.preview}
            alt=""
            loading="lazy"
            // Only what fills a phone or tablet: a hidden lazy image isn't fetched.
            className={cn(
              "w-full aspect-[4/5] object-cover rounded-lg animate-in fade-in duration-700",
              i >= 8 && "hidden sm:block",
              i >= 12 && "sm:hidden lg:block"
            )}
          />
        ))}
      </div>
      {/* Darkest behind the text and map, letting the flyers through at the edges. */}
      <div className="absolute inset-0 bg-background/25" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_34rem_65%_at_center,var(--background)_45%,transparent)] opacity-90" />
    </div>
  );
}
