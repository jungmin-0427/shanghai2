export const WEATHER_API_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=31.2304&longitude=121.4737&current=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=Asia/Shanghai&forecast_days=2";
export const RATE_API_URL = "https://api.frankfurter.dev/v1/latest?from=CNY&to=KRW";

/** 이 시간이 지난 값은 다시 불러와요. */
export const INFO_TTL = 30 * 60 * 1000;
/** 다시 불러오지 못했을 때, 이보다 오래된 날씨는 틀릴 수 있어 보여주지 않아요. */
export const WEATHER_MAX_AGE = 3 * 60 * 60 * 1000;

export interface WeatherData {
  temp: number;
  code: number;
  todayMax: number;
  todayMin: number;
  tomorrowCode: number;
  tomorrowMax: number;
  tomorrowMin: number;
}

export type Stamped<T> = T & { cachedAt: number };
export interface TravelInfo {
  weather: Stamped<WeatherData> | null;
  exchange: Stamped<{ rate: number }> | null;
}

export function parseWeather(json: unknown): WeatherData {
  const { current, daily } = (json ?? {}) as {
    current?: Record<string, unknown>;
    daily?: Record<string, unknown[]>;
  };
  const values = [
    current?.temperature_2m, current?.weathercode,
    daily?.temperature_2m_max?.[0], daily?.temperature_2m_min?.[0],
    daily?.weathercode?.[1], daily?.temperature_2m_max?.[1], daily?.temperature_2m_min?.[1],
  ];
  if (!values.every((v): v is number => typeof v === "number" && Number.isFinite(v))) throw new Error("Invalid weather response");
  const [temp, code, todayMax, todayMin, tomorrowCode, tomorrowMax, tomorrowMin] = values;
  return {
    temp: Math.round(temp), code,
    todayMax: Math.round(todayMax), todayMin: Math.round(todayMin),
    tomorrowCode, tomorrowMax: Math.round(tomorrowMax), tomorrowMin: Math.round(tomorrowMin),
  };
}

export function parseRate(json: unknown): number {
  const rate = (json as { rates?: { KRW?: unknown } } | null)?.rates?.KRW;
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) throw new Error("Invalid exchange rate");
  return rate;
}

/** 가장 최근에 받은 값을 골라요. */
export function newest<T>(...items: (Stamped<T> | null | undefined)[]): Stamped<T> | null {
  return items.reduce<Stamped<T> | null>((best, item) => (item && (!best || item.cachedAt > best.cachedAt) ? item : best), null);
}

export const isFresh = (item: { cachedAt: number }, now = Date.now()) => now - item.cachedAt >= 0 && now - item.cachedAt < INFO_TTL;

/** 서버 전용: 홈 화면을 15분마다 새 값으로 만들어 둬요. 실패하면 비워 두고 기기에서 불러와요. */
export async function getTravelInfo(): Promise<TravelInfo> {
  async function load<T>(url: string, parse: (json: unknown) => T): Promise<Stamped<T> | null> {
    try {
      const res = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      // 캐시된 응답이면 실제로 받은 시각을 써요.
      const receivedAt = Date.parse(res.headers.get("date") ?? "");
      return { ...parse(await res.json()), cachedAt: Number.isFinite(receivedAt) ? receivedAt : Date.now() };
    } catch {
      return null;
    }
  }
  const [weather, exchange] = await Promise.all([
    load(WEATHER_API_URL, parseWeather),
    load(RATE_API_URL, (json) => ({ rate: parseRate(json) })),
  ]);
  return { weather, exchange };
}
