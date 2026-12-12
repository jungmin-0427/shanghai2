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

export function getPlaceShareUrl(id: string): string {
  const url = new URL("/places", "https://shanghaikok.vercel.app");
  url.searchParams.set("place", id);
  return url.toString();
}
