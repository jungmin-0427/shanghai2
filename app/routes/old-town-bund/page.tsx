import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SharedRoute from "@/components/SharedRoute";
import { walkingRoutes } from "@/data/routes";
import { PILOT_ROUTE_ID, PILOT_ROUTE_OG_IMAGE, PILOT_ROUTE_PATH, WEB_ORIGIN } from "@/lib/travel";

const route = walkingRoutes.find(({ id }) => id === PILOT_ROUTE_ID);
if (!route) throw new Error("The shareable route must be in the route catalog");

const title = `${route.title} | 상하이콕`;
const url = `${WEB_ORIGIN}${PILOT_ROUTE_PATH}`;

export const metadata: Metadata = {
  title: { absolute: title },
  description: route.description,
  alternates: { canonical: url },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "상하이콕",
    title,
    description: route.description,
    url,
    images: [{ url: PILOT_ROUTE_OG_IMAGE, width: 1200, height: 600, alt: route.title }],
  },
  twitter: { card: "summary_large_image", title, description: route.description, images: [PILOT_ROUTE_OG_IMAGE] },
};

export default function OldTownBundPage() {
  if (!route) notFound();
  return <SharedRoute route={route} />;
}
