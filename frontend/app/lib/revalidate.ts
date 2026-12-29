import type { ShouldRevalidateFunctionArgs } from "react-router";

// The pages keep their state (day, open event, search) in the URL, so only
// refetch when navigating to another page, or when the URL hasn't changed at
// all: that's useRefreshOnResume() asking.
export function refetchUnlessParamsChanged({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  if (currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search) return false;
  return defaultShouldRevalidate;
}
