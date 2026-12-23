"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import SearchBar from '@/components/SearchBar';
import { WeatherSheet, ExchangeSheet, useExchangeRate } from '@/components/UtilitySheet';
import { getShanghaiDay, type CalendarDay } from '@/lib/travel';
import { isFresh, newest, parseWeather, WEATHER_API_URL, WEATHER_MAX_AGE, type Stamped, type WeatherData } from '@/lib/travelInfo';

// ── 날씨 ────────────────────────────────────────────
const WEATHER_CACHE_KEY = "weather_cache";

// 다른 탭에 다녀와도 깜빡이지 않도록 마지막 값을 기억해요. (브라우저에서만 바뀌어요)
let latestWeather: Stamped<WeatherData> | null = null;

function loadWeatherCache(): Stamped<WeatherData> | null {
  // Storage restrictions or a malformed cache must not prevent a network request.
  try {
    const d = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) ?? "null");
    return d && Date.now() - d.cachedAt < WEATHER_MAX_AGE &&
      [d.temp, d.code, d.todayMax, d.todayMin, d.tomorrowCode, d.tomorrowMax, d.tomorrowMin].every(Number.isFinite) ? d : null;
  } catch { return null; }
}

/** initial은 서버가 화면에 미리 담아 보낸 값이에요. */
export function useWeather(initial?: Stamped<WeatherData> | null) {
  const [data, setData] = useState<WeatherData | null>(() => newest(initial, latestWeather));
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetch_ = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    const known = newest(initial, latestWeather, loadWeatherCache());
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      if (known && isFresh(known)) {
        latestWeather = known;
        setData(known);
        return;
      }
      // 새 값을 받는 동안 최근 값을 먼저 보여줘요.
      if (known && Date.now() - known.cachedAt < WEATHER_MAX_AGE) setData(known);
      const res = await fetch(WEATHER_API_URL, { signal: controller.signal });
      if (!res.ok) throw new Error(`Weather API: ${res.status}`);
      latestWeather = { ...parseWeather(await res.json()), cachedAt: Date.now() };
      setData(latestWeather);
      try { localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(latestWeather)); } catch {}
    } catch {
      setIsError(true);
      if (known && Date.now() - known.cachedAt > WEATHER_MAX_AGE) setData(null);
    } finally {
      clearTimeout(timeout);
      setIsLoading(false);
    }
  }, [initial]);

  useEffect(() => {
    const timer = setTimeout(() => { void fetch_(); }, 0);
    return () => clearTimeout(timer);
  }, [fetch_]);
  return { data, isLoading, isError, refresh: fetch_ };
}

interface FloatingElementProps {
  x: number;
  y: number;
  size: string;
  rotation: number;
  children: React.ReactNode;
}

function FloatingElement({ x, y, size, rotation, children }: FloatingElementProps) {
  return (
    <div
      className={`absolute ${size} select-none pointer-events-none`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `rotate(${rotation}deg)`,
        opacity: 0.88,
      }}
    >
      {children}
    </div>
  );
}

const TIPS = [
  "핫플 장소들 고덕지도로 바로 연결해요 💫",
  "상하이 날씨가 궁금하다면 ? ➡️",
  "1위안은 얼마일까? ➡️",
  "와이탄 야경은 저녁 7시가 최고예요 ✨",
  "디즈니 티켓은 미리 예매하세요! 🎢",
  "예원은 저녁 방문이 더 예뻐요 🏮",
  "난징동루에서 쇼핑 즐기세요 🛍️",
  "신천지 카페 거리 꼭 가보세요 ☕",
  "푸동 야경은 와이탄에서 봐요 🌃",
];

interface HeroBannerProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export default function HeroBanner({ searchValue, onSearchChange }: HeroBannerProps) {
  const [tipIndex, setTipIndex] = useState(0);
  const [today, setToday] = useState<CalendarDay | null>(null);
  const [weatherOpen, setWeatherOpen] = useState(false);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const weather = useWeather();
  const exchange = useExchangeRate(exchangeOpen);

  useEffect(() => {
    const initialDate = setTimeout(() => setToday(getShanghaiDay()), 0);
    const timer = setInterval(() => {
      setToday(getShanghaiDay());
      setTipIndex((prev) => (prev + 1) % TIPS.length);
    }, 10000);
    return () => { clearTimeout(initialDate); clearInterval(timer); };
  }, []);

  return (
    <div className="relative h-[250px] overflow-hidden bg-gradient-to-b from-red-50 to-white">
      {/* 상단 중앙 말풍선 */}
      <div className="absolute top-7 left-1/2 -translate-x-1/2 z-10">
        <div className="bg-amber-50 border border-amber-100 rounded-2xl px-3 py-1.5 shadow-sm whitespace-nowrap">
          <p className="text-[11px] font-medium text-gray-600 leading-snug">
            {TIPS[tipIndex]}
          </p>
        </div>
      </div>

      {/* 우측 상단 통합 pill 버튼 */}
      <div className="absolute top-3 right-3 z-10 flex items-center bg-white/90 backdrop-blur-sm rounded-full border border-gray-200 shadow-sm overflow-hidden">
        <button
          onClick={() => setWeatherOpen(true)}
          className={`flex items-center justify-center px-3 py-1.5 transition-colors ${weatherOpen ? "bg-red-500" : "active:bg-gray-100"}`}
          aria-label="날씨 보기"
        >
          <span className={`text-xs font-semibold transition-colors ${weatherOpen ? "text-white" : "text-gray-700"}`}>날씨</span>
        </button>
        <div className="w-px h-4 bg-gray-200" />
        <button
          onClick={() => setExchangeOpen(true)}
          className={`flex items-center justify-center px-3 py-1.5 transition-colors ${exchangeOpen ? "bg-red-500" : "active:bg-gray-100"}`}
          aria-label="환율 계산기"
        >
          <span className={`text-xs font-semibold transition-colors ${exchangeOpen ? "text-white" : "text-gray-700"}`}>환율</span>
        </button>
      </div>

      {/* 중앙: 마스코트 */}
      <div className="absolute inset-x-0 top-16 flex flex-col items-center">
        <Image
          src="/mascot2.png"
          alt="마스코트"
          width={150}
          height={150}
          className="object-contain"
        />
      </div>

      {/* 검색창 */}
      <div className="absolute bottom-3 left-4 right-4">
        <SearchBar value={searchValue} onChange={onSearchChange} />
      </div>

      {/* 바텀시트 */}
      <WeatherSheet isOpen={weatherOpen} onClose={() => setWeatherOpen(false)} weather={weather.data} today={today}
        isLoading={weather.isLoading} isError={weather.isError} onRetry={weather.refresh} />
      <ExchangeSheet isOpen={exchangeOpen} onClose={() => setExchangeOpen(false)} exchange={exchange} />

      {/* 왼쪽 열 (x ≤ 25%) */}
      <FloatingElement x={7.5} y={30}  size="text-2xl" rotation={5}>🏯</FloatingElement>
      <FloatingElement x={20} y={27} size="text-3xl" rotation={-15}>🗼</FloatingElement>
      <FloatingElement x={32} y={41} size="text-2xl" rotation={-5}>🥢</FloatingElement>
      <FloatingElement x={15} y={55} size="text-2xl" rotation={-5}>🍵</FloatingElement>

      {/* 오른쪽 열 (x ≥ 72%) */}
      <FloatingElement x={65} y={55} size="text-2xl" rotation={10}>🥟</FloatingElement>
      <FloatingElement x={70} y={33} size="text-2xl" rotation={15}>🍜</FloatingElement>
      <FloatingElement x={80} y={55} size="text-xl"  rotation={8}>🛍️</FloatingElement>
    </div>
  );
}
