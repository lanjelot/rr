import type { Route } from "./+types/explore";
import { fetchEvents } from "~/lib/data";
import { refetchUnlessParamsChanged } from "~/lib/revalidate";
import { Explore } from "~/components/explore";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Explore | The Rave Roster" },
    { name: "description", content: "Search and filter upcoming events across Australia" },
  ];
}

export const shouldRevalidate = refetchUnlessParamsChanged;

export async function clientLoader({
  params,
}: Route.ClientLoaderArgs) {
  const events = await fetchEvents();
  return { events };
}

export default function ExplorePage({
  loaderData,
}: Route.ComponentProps) {
  const { events } = loaderData;
  return <Explore events={events} />;
}
