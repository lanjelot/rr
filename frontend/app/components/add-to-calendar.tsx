import { useState } from "react";
import { ArrowDownTrayIcon, CalendarDaysIcon } from "@heroicons/react/24/outline";
import type { Event } from "~/lib/data";
import { downloadIcs, googleCalendarUrl } from "~/lib/calendar";
import { isFutureEvent } from "~/lib/utils";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

// Sits beside the date on the large card, and on its own line under the details
// elsewhere, where the date can fill a line on a phone. Google gets a prefilled event; every other
// calendar app opens the .ics file.
export function AddToCalendar({ event }: { event: Event }) {
  const [open, setOpen] = useState(false);

  if (!isFutureEvent(event)) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          <CalendarDaysIcon className="size-4" /> Add to calendar
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1 gap-1">
        <Button variant="ghost" className="justify-start" asChild>
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            <img src="/raveroster/google-calendar.svg" alt="" className="size-4" /> Google Calendar
          </a>
        </Button>
        <Button
          variant="ghost"
          className="justify-start"
          onClick={() => {
            downloadIcs([event], `raveroster-${event.id}.ics`);
            setOpen(false);
          }}
        >
          <ArrowDownTrayIcon /> Apple, Outlook, other
        </Button>
      </PopoverContent>
    </Popover>
  );
}
