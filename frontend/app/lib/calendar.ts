import moment from "moment";
import type { Event } from "./data";
import { eventLineup } from "./utils";

export const GOOGLE_CALENDAR_SUBSCRIBE = "https://calendar.google.com/calendar/r?cid=theraveroster%40gmail.com";

// In UTC, so the entry lands at the right moment whatever timezone the event
// and the viewer's calendar are in.
function utcStamp(date?: string): string {
  return moment.utc(date).format("YYYYMMDD[T]HHmmss[Z]");
}

function eventUrl(event: Event): string {
  return `${window.location.origin}/events/${event.id}/`;
}

function calendarLocation(event: Event): string {
  const place = event.venue === event.location ? [event.location] : [event.venue, event.location];
  return [...place, event.state, "Australia"].filter(Boolean).join(", ");
}

function calendarDescription(event: Event): string {
  return [eventLineup(event), event.ticket && `Tickets: ${event.ticket}`, eventUrl(event)]
    .filter(Boolean)
    .join("\n\n");
}

export function googleCalendarUrl(event: Event): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.name,
    dates: `${utcStamp(event.start_at)}/${utcStamp(event.finish_at)}`,
    location: calendarLocation(event),
    details: calendarDescription(event),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function escapeText(text: string): string {
  return text.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");
}

// iCalendar lines are capped at 75 bytes; longer ones continue on the next
// line after a space. Split by character so an emoji is never cut in half.
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += char;
    bytes += size;
  }
  return folded;
}

export function buildIcs(events: Event[]): string {
  const now = utcStamp();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Rave Roster//theraveroster.com//EN",
    ...events.flatMap((event) => [
      "BEGIN:VEVENT",
      // Stable, so importing the same event again updates it.
      `UID:event-${event.id}@theraveroster.com`,
      `DTSTAMP:${now}`,
      `DTSTART:${utcStamp(event.start_at)}`,
      `DTEND:${utcStamp(event.finish_at)}`,
      `SUMMARY:${escapeText(event.name)}`,
      `LOCATION:${escapeText(calendarLocation(event))}`,
      `DESCRIPTION:${escapeText(calendarDescription(event))}`,
      `URL:${eventUrl(event)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(event.name)}`,
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export function downloadIcs(events: Event[], filename: string) {
  const url = URL.createObjectURL(new Blob([buildIcs(events)], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Not straight away: Safari is still reading it when click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
