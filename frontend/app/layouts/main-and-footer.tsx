import { Outlet, useLocation } from "react-router";
import type { Route } from "./+types/main-and-footer";
import { BookmarkIcon, HomeIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router";
import { FooterNavLink } from "~/components/footer-nav-link";
import { ThemeProvider } from "~/contexts/theme-context";
import { RegionProvider } from "~/contexts/region-context";
import { BookmarksProvider } from "~/contexts/bookmarks-context";
import { GenreProvider } from "~/contexts/genre-context";
import { SettingsMenu } from "~/components/settings-menu";
import { NavSearch } from "~/components/nav-search";
import { usePushSync } from "~/lib/push";
import { useRefreshOnResume } from "~/hooks/refresh-on-resume";

// Saved ignores the region and genre filters, and About lists no events.
const ROUTES_WITHOUT_FILTERS = ["/saved", "/about"];

function Navbar() {
  // Here rather than in the layout, which is outside the filters' contexts.
  usePushSync();
  const { pathname } = useLocation();
  const showFilters = !ROUTES_WITHOUT_FILTERS.includes(
    pathname.replace(/\/+$/, "") || "/"
  );

  return (
    <div className="flex items-center gap-3 pb-3 mb-3 border-b dark:border-white/25">
      <Link to="/" className="font-heading font-bold text-lg flex gap-3 items-center">
        <img
          src="/raveroster/avatar.jpg"
          alt=""
          className="size-8 rounded-md"
        />
        <span className="text-rave">The Rave Roster</span>
      </Link>
      <div className="ms-auto flex items-center gap-2">
        <NavSearch />
        <SettingsMenu showFilters={showFilters} />
      </div>
    </div>
  );
}

export default function Component(_: Route.ComponentProps) {
  useRefreshOnResume();

  return (
    <ThemeProvider>
      <RegionProvider>
        <GenreProvider>
          <BookmarksProvider>
            <div className="max-w-3xl mx-auto">
              <main className="min-h-screen p-3 pb-[calc(5rem+env(safe-area-inset-bottom))]">
                <Navbar />

                {/* <hr className="my-3 mx-auto w-full" /> */}

                <Outlet />
              </main>

              {/* Padded clear of the iPhone's home bar, which overlaps the installed app. */}
              <footer className="pb-[env(safe-area-inset-bottom)] fixed bottom-0 left-0 right-0 backdrop-blur-md bg-zinc-100/80 border-t border-black/10 dark:bg-zinc-900/80 dark:border-white/10">
                <div className="max-w-3xl mx-auto flex gap-3 justify-evenly">
                  <FooterNavLink
                    to="/"
                    label="Home"
                    icon={<HomeIcon className="size-6" />}
                  />
                  <FooterNavLink
                    to="/explore"
                    label="Explore"
                    icon={<MagnifyingGlassIcon className="size-6" />}
                  />
                  <FooterNavLink
                    to="/saved"
                    label="Saved"
                    icon={<BookmarkIcon className="size-6" />}
                  />
                </div>
              </footer>
            </div>
          </BookmarksProvider>
        </GenreProvider>
      </RegionProvider>
    </ThemeProvider>
  );
}
