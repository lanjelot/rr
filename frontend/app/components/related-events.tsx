import { useNavigate } from "react-router";
import type { Event } from "~/lib/data";
import { normalize } from "~/lib/search";
import { formatDate, isFutureEvent } from "~/lib/utils";
import { EventGridCard } from "./event-grid-card";

const MAX_EVENTS = 6;

function RelatedSection({ title, events }: { title: string; events: Event[] }) {
  const navigate = useNavigate();
  if (events.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading font-bold text-lg">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {events.map((event) => (
          <EventGridCard key={event.id} event={event} onClick={() => navigate(`/events/${event.id}/`)} />
        ))}
      </div>
    </section>
  );
}

// Somewhere to go next from an event's own page, which is where shared links
// land. Goes by the event's region, as the visitor may not have picked theirs.
export function RelatedEvents({ event, events }: { event: Event; events: Event[] }) {
  const others = events
    .filter((other) => other.id !== event.id && isFutureEvent(other))
    .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));

  const promoter = normalize(event.promoter ?? "");
  const samePromoter = others
    .filter((other) => promoter !== "" && normalize(other.promoter ?? "") === promoter)
    .slice(0, MAX_EVENTS);

  // start_at carries the event's own UTC offset, so its date part is the local day.
  const day = event.start_at.slice(0, 10);
  const sameDay = others
    .filter((other) => other.region === event.region && other.start_at.slice(0, 10) === day && !samePromoter.includes(other))
    .slice(0, MAX_EVENTS);

  return (
    <>
      <RelatedSection title={`Also on ${formatDate(event.start_at, "dddd D MMMM")}`} events={sameDay} />
      <RelatedSection title={`More from ${event.promoter}`} events={samePromoter} />
    </>
  );
}
