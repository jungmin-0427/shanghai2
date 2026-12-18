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

function parseTossUrl(initialUrl: string): URL | null {
  try {
    const url = new URL(initialUrl);
    if (["intoss:", "intoss-private:"].includes(url.protocol) && url.hostname === TOSS_APP_NAME) return url;
  } catch {
    // A launch URI may be absent outside a Toss WebView.
  }
  return null;
}

export function getPlaceShareUrl(id: string, isToss = false, initialUrl = ""): string {
  const initial = isToss && initialUrl ? parseTossUrl(initialUrl) : null;
  const deploymentId = initial?.protocol === "intoss-private:" ? initial.searchParams.get("_deploymentId") : null;
  const url = new URL(isToss ? `intoss${deploymentId ? "-private" : ""}://${TOSS_APP_NAME}` : "https://shanghaikok.vercel.app/places");
  if (deploymentId) {
    url.searchParams.set("_deploymentId", deploymentId);
    const host = initial?.searchParams.get("host");
    if (host) url.searchParams.set("host", host);
  }
  url.searchParams.set("place", id);
  return url.toString();
}

export function getTossPlaceId(initialUrl: string): string | null {
  return parseTossUrl(initialUrl)?.searchParams.get("place") ?? null;
}

export function resolveSharedPlace<T extends { id: string }>(
  places: readonly T[],
  id: string | null,
) {
  if (id === null) return { status: "none" } as const;
  const place = places.find((place) => place.id === id);
  return place ? { status: "found", place } as const : { status: "missing" } as const;
}
