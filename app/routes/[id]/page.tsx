import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SharedRoute from "@/components/SharedRoute";
import { walkingRoutes } from "@/data/routes";
import { getRouteOgImage, getRoutePath, WEB_ORIGIN } from "@/lib/travel";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return walkingRoutes.map(({ id }) => ({ id }));
}

async function getRoute(params: Props["params"]) {
  const { id } = await params;
  return walkingRoutes.find((route) => route.id === id) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = await getRoute(params);
  const title = `${route.title} | 상하이콕`;
  const url = `${WEB_ORIGIN}${getRoutePath(route.id)}`;
  const image = getRouteOgImage(route.id);

  return {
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
      images: [{ url: image, width: 1200, height: 600, alt: route.title }],
    },
    twitter: { card: "summary_large_image", title, description: route.description, images: [image] },
  };
}

export default async function RoutePage({ params }: Props) {
  return <SharedRoute route={await getRoute(params)} />;
}
