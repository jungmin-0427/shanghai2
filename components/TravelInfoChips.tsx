"use client";

import { useState, type ReactNode } from "react";
import { useWeather } from "@/components/HeroBanner";
import {
  ExchangeSheet, formatKrw, getWeatherEmoji, getWeatherLabel, useExchangeRate, WeatherSheet,
} from "@/components/UtilitySheet";
import { getShanghaiDay, type CalendarDay } from "@/lib/travel";

export const chipClass =
  "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-red-100 px-3 text-[13px] font-semibold";

/** 홈과 탐색에서 함께 쓰는 날씨·환율 버튼. children은 같은 줄 끝에 붙어요. */
export default function TravelInfoChips({ children }: { children?: ReactNode }) {
  const [today, setToday] = useState<CalendarDay | null>(null);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const weather = useWeather();
  const exchange = useExchangeRate(true);

  function openExchange() {
    void exchange.fetchRate();
    setExchangeOpen(true);
  }

  return (
    <>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setToday(getShanghaiDay())}
          className={`${chipClass} bg-white text-gray-700 active:bg-gray-100`}
          aria-label={weather.data ? `상하이 날씨 ${weather.data.temp}도, ${getWeatherLabel(weather.data.code)}. 자세히 보기` : "날씨 보기"}
        >
          <span aria-hidden="true">{weather.data ? getWeatherEmoji(weather.data.code) : "🌤️"}</span>
          {weather.data ? `${weather.data.temp}°` : "날씨"}
        </button>
        <button
          type="button"
          onClick={openExchange}
          className={`${chipClass} bg-white text-gray-700 active:bg-gray-100`}
          aria-label={exchange.rate ? `1위안 ${formatKrw(exchange.rate)}원. 환율 계산기 열기` : "환율 계산기"}
        >
          <span aria-hidden="true" className="max-[359px]:hidden">💱</span>
          {exchange.rate ? `1위안 ${formatKrw(exchange.rate)}원` : "환율"}
        </button>
        {children}
      </div>
      <WeatherSheet isOpen={today !== null} onClose={() => setToday(null)} weather={weather.data} today={today}
        isLoading={weather.isLoading} isError={weather.isError} onRetry={weather.refresh} />
      <ExchangeSheet isOpen={exchangeOpen} onClose={() => setExchangeOpen(false)} exchange={exchange} />
    </>
  );
}
