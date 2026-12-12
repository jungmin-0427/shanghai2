"use client";

import { useEffect, type ComponentProps } from "react";
import { SerwistProvider as WebSerwistProvider } from "@serwist/turbopack/react";

export function SerwistProvider(props: ComponentProps<typeof WebSerwistProvider>) {
  const isTossBuild = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

  useEffect(() => {
    if (!isTossBuild || !("serviceWorker" in navigator)) return;
    // A previous PWA worker must not serve an older Toss deployment's chunks.
    navigator.serviceWorker.getRegistrations().then(async (registrations) => {
      for (const registration of registrations) {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        if (worker && new URL(worker.scriptURL).pathname === "/serwist/sw.js") {
          await registration.unregister();
        }
      }
    }).catch(() => {});
  }, [isTossBuild]);

  if (isTossBuild) return <>{props.children}</>;
  return <WebSerwistProvider {...props} />;
}
