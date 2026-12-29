import { useTrackRaveView } from "~/lib/analytics";
import type { Event } from "~/lib/data";
import { isHappeningNow, eventDate, eventLineup, eventTime } from "~/lib/utils";
import { renderTextWithLinksAndBreaks } from "./render-text-with-links";
import { useLocation, useNavigate } from "react-router";
import { Button } from "./ui/button";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useFlyerOverlay, FlyerOverlay } from "../hooks/flyer-overlay";
import { DateBadge, RegionBadge } from "./event-badges";
import { AddToCalendar } from "./add-to-calendar";
import { EventActions } from "./event-details-card";
import { EventLocationMap } from "./event-location-map";
import { EventGenres } from "./event-genres";


export function EventDetails({ event }: { event: Event; }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { open, setOpen, closeOverlay } = useFlyerOverlay(event.id);
  useTrackRaveView(event);

  return (
    <>
      <div className="flex flex-col gap-3">
        <Button
          variant="outline"
          className="w-24 cursor-pointer"
          onClick={() => {
            // location.key is 'default' if it's the very first page loaded in this session
            if (location.key !== 'default') {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
        >
          <ArrowLeftIcon /> Back
        </Button>
        <div className="relative">
          <img
            src={event.preview}
            alt=""
            className="w-full object-cover h-96 rounded-xl"
            onClick={() => setOpen(true)}
          />
          <div className="absolute top-2 left-2">
            <DateBadge event={event} />
          </div>
          <div className="absolute top-2 right-2">
            <RegionBadge event={event} />
          </div>

          <h1 className="text-center text-2xl leading-tight font-heading font-bold m-3">{event.name}</h1>
          <div className="flex flex-col gap-3 text-sm text-foreground/85">
            <ul>
              {eventLineup(event) && (
                <li>🎧 {eventLineup(event)}</li>
              )}
              {event.promoter && (
                <li>🌀 {event.promoter}</li>
              )}
            </ul>
            <ul>
              <li className="flex flex-wrap justify-between gap-x-1">
                <span>📅 {eventDate(event)}</span>
                {isHappeningNow(event) && <span className="bg-red-300 rounded-md px-3 text-black">Happening now</span>}
              </li>
              <li>⏰ {eventTime(event)}</li>
              {!isHappeningNow(event) && <li><AddToCalendar event={event} /></li>}
            </ul>
            <ul>
              <li>📍 {event.location}</li>
              {event.venue && (
                <li>🏛️ {event.venue}</li>
              )}
            </ul>
            <ul>
              <EventGenres event={event} />
            </ul>
            {/* {event.notes && (
              <div>✨ {renderTextWithLinksAndBreaks(event.notes)}</div>
            )} */}
            <EventActions event={event} />
            {typeof event.latitude === "number" && typeof event.longitude === "number" && (
              <EventLocationMap latitude={event.latitude} longitude={event.longitude} />
            )}
          </div>
        </div >
      </div>

      <FlyerOverlay src={event.flyer} open={open} onClose={closeOverlay} />
    </>
  );
}
