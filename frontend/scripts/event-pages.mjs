// Writes a copy of the app shell to <build>/events/<id>/index.html for every
// event in the static data snapshot, with the event's title and flyer as Open
// Graph tags. GitHub Pages serves those files as-is, so a shared event link
// gets a proper preview in WhatsApp and the like (crawlers don't run the app),
// then the app boots on the event page as usual. The homepage gets its own tags.
// Also writes the service worker, which has to list the build's files.
//
//   node scripts/event-pages.mjs build/client

import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const buildDir = process.argv[2] ?? "build/client";

const events = JSON.parse(readFileSync(join(buildDir, "data/events.json"), "utf8"));
const origin = `https://${readFileSync(join(buildDir, "CNAME"), "utf8").trim()}`;

// Same as previewPath in app/lib/data.ts: /data/flyers/abc.png → /data/previews/abc.jpg
const previewPath = (flyer) =>
  flyer.replace("/flyers/", "/previews/").replace(/\.\w+$/, ".jpg");

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// start_at carries the venue's UTC offset; format its local part as-is, so the
// date reads in the event's own timezone, e.g. "Wed 14 Oct, 8:00 pm".
function formatStart(startAt) {
  return new Date(`${startAt.slice(0, 19)}Z`).toLocaleString("en-AU", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function pageTags({ title, heading, description, url, image }) {
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:site_name" content="The Rave Roster"/>`,
    `<meta property="og:url" content="${escape(url)}"/>`,
    `<meta property="og:title" content="${escape(heading)}"/>`,
    `<meta property="og:description" content="${escape(description)}"/>`,
    `<meta property="og:image" content="${escape(image)}"/>`,
    `<meta name="twitter:card" content="summary_large_image"/>`,
  ].join("");
}

const homeTags = pageTags({
  title: "The Rave Roster",
  heading: "The Rave Roster",
  description: "Every rave, doof and festival in one spot. See what's coming up across Australia.",
  url: `${origin}/`,
  image: `${origin}/raveroster/preview.jpg`,
}) + `<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>`;

// Without the homepage's tags, in case this already ran on the same build.
const shell = readFileSync(join(buildDir, "index.html"), "utf8").replace(homeTags, "");
// A function, so a "$" in an event's name isn't read as a replacement pattern.
const withTags = (tags) => shell.replace("</head>", () => `${tags}</head>`);

for (const event of events) {
  const url = `${origin}/events/${event.id}/`;
  const title = `${event.name} | The Rave Roster`;
  const description = [
    formatStart(event.start_at),
    [event.venue, event.location].filter(Boolean).join(", "),
    event.artists || event.djs,
  ].filter(Boolean).join(" · ");

  const tags = pageTags({ title, heading: event.name, description, url, image: origin + previewPath(event.flyer) });

  const dir = join(buildDir, "events", String(event.id));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), withTags(tags));
}

writeFileSync(join(buildDir, "index.html"), withTags(homeTags));

// The app shell and everything it can load, for the service worker to keep.
const precache = [
  "/",
  "/raveroster/avatar.jpg",
  "/raveroster/google-calendar.svg",
  ...readdirSync(join(buildDir, "assets")).sort().map((name) => `/assets/${name}`),
];
const template = readFileSync(new URL("sw.js", import.meta.url), "utf8");
// Asset names carry a hash of their content, so the list changes with any of them.
const version = createHash("sha256")
  .update(template).update(withTags(homeTags)).update(precache.join("\n"))
  .digest("hex").slice(0, 12);
writeFileSync(
  join(buildDir, "sw.js"),
  template
    .replace("__VERSION__", version)
    .replace("__PRECACHE__", () => JSON.stringify(precache, null, 2)),
);

console.log(`Wrote ${events.length} event pages to ${join(buildDir, "events")}`);
