import type { Event } from "~/lib/data";
import { eventDate, eventLineup, eventTime, isHappeningNow } from "~/lib/utils";
import { DateBadge, RegionBadge } from "./event-badges";
import { AddToCalendar } from "./add-to-calendar";
import { EventActions } from "./event-details-card";
import { GenreChips } from "./event-genres";


export function EventLargeCard({ event }: { event: Event; }) {

  return (
    <>
      <div className="flex flex-col gap-1 border rounded-xl">
        <div className="relative overflow-hidden rounded-t-xl">
          {/* Blurred copy fills the letterbox around the contained flyer. */}
          <img
            src={event.preview}
            alt=""
            className="absolute inset-0 size-full object-cover scale-110 blur-xl"
          />
          {/* relative: paint above the absolutely-positioned blur. */}
          <img
            src={event.preview}
            alt=""
            className="relative h-64 w-full object-contain"
          />
          <div className="absolute top-2 left-2">
            <DateBadge event={event} />
          </div>
          <div className="absolute top-2 right-2">
            <RegionBadge event={event} />
          </div>
          {isHappeningNow(event) && (
            <span className="absolute bottom-2 right-2 rounded-md bg-red-300 px-3 text-black">
              Happening now
            </span>
          )}
        </div>

        <div>
          <div className="text-center text-xl leading-tight font-heading font-bold px-3 pt-2">{event.name}</div>
          <div className="p-3 text-sm text-muted-foreground">
            <ul>
              {eventLineup(event) && <li>🎧 {eventLineup(event)}</li>}
              {event.promoter && <li>🌀 {event.promoter}</li>}
              <li className="flex justify-between gap-1">
                <span>📅 {eventDate(event)}</span>
                {!isHappeningNow(event) && <AddToCalendar event={event} />}
              </li>
              <li>⏰ {eventTime(event)}</li>
              <li>📍 {event.location}</li>
              {event.venue && (
                <li>🏛️ {event.venue}</li>
              )}
            </ul>
            {/* The card has no fill, so the chips need their own shade on the page. */}
            <GenreChips event={event} className="mt-2" chipClassName="bg-zinc-100" />
          </div>
        </div>

        <EventActions event={event} className="px-3 pb-3" />
      </div>
    </>
  );
}
