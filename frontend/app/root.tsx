import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import { useEffect } from "react";
import type { Route } from "./+types/root";
import "./app.css";
import { LoadingScreen } from "./components/loading-screen";
import "./lib/install";
import { registerServiceWorker } from "./lib/offline";

export const links: Route.LinksFunction = () => [
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "apple-touch-icon", href: "/raveroster/icons/apple-touch-icon.png" },
];

export function HydrateFallback() {
  return <LoadingScreen />;
}

export function Layout({ children }: { children: React.ReactNode }) {
  // the inline theme script below adds `dark` to <html> before hydration,
  // which React would otherwise flag as an attribute mismatch
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#090c11" />
        <meta name="apple-mobile-web-app-title" content="Rave Roster" />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t=localStorage.getItem('theme')??'dark';if(t==='dark')document.documentElement.classList.add('dark');})();` }} />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-W4YMRP9BCT" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-W4YMRP9BCT',{app_mode:matchMedia('(display-mode: standalone)').matches?'app':'browser'});`,
          }}
        />
      </head>
      <body className="">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useEffect(registerServiceWorker, []);

  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
