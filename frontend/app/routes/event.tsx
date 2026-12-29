import { redirect, type ShouldRevalidateFunctionArgs } from "react-router";
import type { Route } from "./+types/event";
import { fetchEvent, fetchEvents } from "~/lib/data";
import { EventDetails } from "~/components/event-details";
import { RelatedEvents } from "~/components/related-events";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Event Details | The Rave Roster" },
    { name: "description", content: "Details for this event" },
  ];
}

// Never refreshed in place: once the event is over it's gone from the list, and
// the loader would send whoever is reading it off to Explore.
export function shouldRevalidate({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  if (currentUrl.pathname === nextUrl.pathname) return false;
  return defaultShouldRevalidate;
}

export async function clientLoader({
  params,
}: Route.ClientLoaderArgs) {
  const events = await fetchEvents();
  const event = events.find((e) => String(e.id) === params.eventId) ?? await fetchEvent(params.eventId);
  if (!event) throw redirect("/explore");
  return { event, events };
}

export default function Event({
  loaderData,
}: Route.ComponentProps) {
  const { event, events } = loaderData;
  return (
    <div className="flex flex-col gap-8">
      {/* Keyed so going on to a related event starts afresh. */}
      <EventDetails key={event.id} event={event} />
      <RelatedEvents event={event} events={events} />
    </div>
  );
}

