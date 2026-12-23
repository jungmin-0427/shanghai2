export type CalendarDay = { year: number; month: number; day: number };

export function getShanghaiDay(now = new Date()): CalendarDay {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

export function getNextDay(today: CalendarDay): CalendarDay {
  const next = new Date(Date.UTC(today.year, today.month - 1, today.day + 1));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() };
}

export function isValidRate(rate: unknown): rate is number {
  return typeof rate === "number" && Number.isFinite(rate) && rate > 0;
}

export const TOSS_APP_NAME = "shanghaikok";
export const WEB_ORIGIN = "https://shanghaikok.vercel.app";

export const getRoutePath = (id: string) => `/routes/${id}`;
/** 코스를 추가하면 public에 `<id>-share.png`(1200×600)도 함께 넣어 주세요. */
export const getRouteOgImage = (id: string) => `${WEB_ORIGIN}/${id}-share.png`;

function parseTossUrl(initialUrl: string): URL | null {
  try {
    const url = new URL(initialUrl);
    if (["intoss:", "intoss-private:"].includes(url.protocol) && url.hostname === TOSS_APP_NAME) return url;
  } catch {
    // A launch URI may be absent outside a Toss WebView.
  }
  return null;
}

function getTossShareUrl(initialUrl: string): URL {
  const initial = parseTossUrl(initialUrl);
  const deploymentId = initial?.protocol === "intoss-private:" ? initial.searchParams.get("_deploymentId") : null;
  const url = new URL(`intoss${deploymentId ? "-private" : ""}://${TOSS_APP_NAME}`);
  if (deploymentId) {
    url.searchParams.set("_deploymentId", deploymentId);
    const host = initial?.searchParams.get("host");
    if (host) url.searchParams.set("host", host);
  }
  return url;
}

export function getPlaceShareUrl(id: string, isToss = false, initialUrl = ""): string {
  const url = isToss ? getTossShareUrl(initialUrl) : new URL("/places", WEB_ORIGIN);
  url.searchParams.set("place", id);
  return url.toString();
}

export function getRouteShareUrl(id: string, isToss = false, initialUrl = ""): string {
  const url = isToss ? getTossShareUrl(initialUrl) : new URL(getRoutePath(id), WEB_ORIGIN);
  if (isToss) url.searchParams.set("route", id);
  else url.searchParams.set("from", "share");
  return url.toString();
}

export function getTossPlaceId(initialUrl: string): string | null {
  return parseTossUrl(initialUrl)?.searchParams.get("place") ?? null;
}

export function getSharedEntryPath(params: URLSearchParams, routeIds: readonly string[]): string | null {
  const place = params.get("place");
  if (place !== null) return `/places?${new URLSearchParams({ place })}`;
  const route = params.get("route");
  if (route === null) return null;
  return routeIds.includes(route) ? `${getRoutePath(route)}?from=share` : "/routes";
}

export function getTossSharedEntryPath(initialUrl: string, routeIds: readonly string[]): string | null {
  const url = parseTossUrl(initialUrl);
  return url ? getSharedEntryPath(url.searchParams, routeIds) : null;
}
export function resolveSharedPlace<T extends { id: string }>(
  places: readonly T[],
  id: string | null,
) {
  if (id === null) return { status: "none" } as const;
  const place = places.find((place) => place.id === id);
  return place ? { status: "found", place } as const : { status: "missing" } as const;
}
