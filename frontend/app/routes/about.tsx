import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/about";
import {
  ArrowTopRightOnSquareIcon,
  ChatBubbleLeftRightIcon,
  TicketIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { Button } from "~/components/ui/button";

const WHATSAPP_COMMUNITY = "https://chat.whatsapp.com/IpCM00onsZrJMpNWCG6lYU";
const WHATSAPP_FEEDBACK = "https://chat.whatsapp.com/CCVdKsZa4yhJVqoN8ShKLS?s=cl&p=a&ilr=0";

const SOURCES = [
  { Icon: TicketIcon, title: "Ticketing sites", description: "Humanitix, Eventbrite and more" },
  { Icon: ChatBubbleLeftRightIcon, title: "WhatsApp", description: "The Rave Roster community", href: WHATSAPP_COMMUNITY },
  { Icon: UserGroupIcon, title: "Facebook groups", description: "Doof and rave communities" },
];

// Keep in sync with the list in README.md
// Icons are 64x64 copies of each site's favicon, in public/raveroster/similar/
const SIMILAR_PROJECTS = [
  { name: "Paddock Dwellers", icon: "paddock-dwellers.png", url: "https://sites.google.com/view/paddockdwellers/festival-directory", description: "Festival directory and calendar" },
  { name: "Bandsintown", icon: "bandsintown.png", url: "https://www.bandsintown.com/", description: "Concert listings and artist tour alerts" },
  { name: "JamBase", icon: "jambase.png", url: "https://www.jambase.com/", description: "Concert finder and live music news" },
  { name: "Outza", icon: "outza.png", url: "https://outza.abacusai.app/", description: "Gigs, markets and things to do across Australia" },
  { name: "Sub Connect", icon: "sub-connect.png", url: "https://subconnect.au/events", description: "Underground electronic events, artists and venues" },
  { name: "musick", icon: "musick.png", url: "https://musick.com.au", description: "Australian gigs and set times" },
  { name: "undertow", icon: "undertow.png", url: "https://undertow.au/", description: "Local live music gig guide" },
  { name: "LINES", icon: "lines.png", url: "https://www.linesapp.co/", description: "Club nights, gigs and parties in Australia and London" },
  { name: "Setline", icon: "setline.png", url: "https://www.instagram.com/setlineapp/", description: "Festival app with personalised set times and maps" },
  { name: "Festival Following AU", icon: "festival-following.png", url: "https://linktr.ee/the.culturepixie", description: "Festival calendar you can subscribe to" },
  { name: "Gather", icon: "gather.png", url: "https://gather.rsvp/", description: "Event invites, ticketing and local listings" },
  { name: "Keen", icon: "keen.png", url: "https://keen.social/", description: "What's on in your city, and which mates are free" },
];

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "About | The Rave Roster" },
    { name: "description", content: "About The Rave Roster, a curated directory of raves, doofs and festivals across Australia" },
  ];
}

function ExternalLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function Section({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold text-lg">{title}</h2>
        <p className="text-muted-foreground leading-relaxed">{intro}</p>
      </div>
      {children}
    </section>
  );
}

export default function About() {
  return (
    <div className="flex flex-col gap-10 py-3">
      <header className="flex flex-col items-start gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
          Every rave, doof and festival in{" "}
          <span className="bg-linear-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
            one spot
          </span>
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-prose">
          The Rave Roster is a curated directory of upcoming raves, doofs, and
          festivals across Australia, making it easy to see what's coming up next.
        </p>
        <Button asChild size="lg">
          <Link to="/">Browse events</Link>
        </Button>
      </header>

      <Section
        title="Where events come from"
        intro="New events are constantly collected from the places below, organised using AI, and reviewed by a human."
      >
        <ul className="grid sm:grid-cols-3 gap-3">
          {SOURCES.map(({ Icon, title, description, href }) => (
            <li key={title} className="flex sm:flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <Icon className="size-6 shrink-0 text-purple-600 dark:text-purple-400" />
              <div className="text-sm">
                <h3 className="font-medium">{title}</h3>
                {href ? (
                  <ExternalLink href={href} className="text-blue-600 dark:text-blue-400 hover:underline">
                    {description}
                  </ExternalLink>
                ) : (
                  <p className="text-muted-foreground">{description}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <section className="flex flex-col sm:flex-row items-center gap-6 rounded-xl bg-card p-6 ring-1 ring-foreground/10">
        <div className="flex flex-1 flex-col items-start gap-3">
          <h2 className="font-semibold text-lg">Get in touch</h2>
          <p className="text-muted-foreground leading-relaxed">
            Got feedback or just want to say hi? Join the chat on WhatsApp, or
            scan the code with your phone.
          </p>
          <Button asChild variant="outline" size="lg">
            <ExternalLink href={WHATSAPP_FEEDBACK}>
              <ChatBubbleLeftRightIcon /> Open WhatsApp
            </ExternalLink>
          </Button>
        </div>
        {/* the code needs a white margin to scan in dark mode */}
        <img
          src="/raveroster/qr_code.png"
          alt="QR code to the WhatsApp feedback chat"
          className="size-40 rounded-lg bg-white p-2"
        />
      </section>

      <Section
        title="Similar projects"
        intro="The Rave Roster isn't the only one helping people find a good time. Check these out too:"
      >
        <ul className="grid sm:grid-cols-2 gap-3">
          {SIMILAR_PROJECTS.map(({ name, icon, url, description }) => (
            <li key={name}>
              <ExternalLink
                href={url}
                className="group flex h-full items-start gap-3 rounded-xl bg-card p-4 text-sm ring-1 ring-foreground/10 transition hover:bg-muted hover:ring-purple-500/50"
              >
                <img
                  src={`/raveroster/similar/${icon}`}
                  alt=""
                  loading="lazy"
                  className="size-8 shrink-0 rounded-md"
                />
                <span className="flex-1">
                  <span className="block font-medium">{name}</span>
                  <span className="block text-muted-foreground">{description}</span>
                </span>
                <ArrowTopRightOnSquareIcon className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
              </ExternalLink>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
