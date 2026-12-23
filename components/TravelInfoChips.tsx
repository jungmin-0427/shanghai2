"use client";

import { useState } from "react";
import { useWeather } from "@/components/HeroBanner";
import {
  ExchangeSheet, formatKrw, getWeatherEmoji, getWeatherLabel, useExchangeRate, WeatherSheet,
} from "@/components/UtilitySheet";
import { getShanghaiDay, type CalendarDay } from "@/lib/travel";
import type { TravelInfo } from "@/lib/travelInfo";

const chipClass =
  "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-red-100 px-3 text-[13px] font-semibold";

/** 값을 기다리는 동안 버튼 크기가 바뀌지 않도록 자리를 잡아 둬요. */
function Loading({ className }: { className: string }) {
  return <span aria-hidden="true" className={`h-3 animate-pulse rounded-full bg-gray-200 ${className}`} />;
}

/** 홈 상단의 날씨·환율 버튼 */
export default function TravelInfoChips({ info }: { info?: TravelInfo }) {
  const [today, setToday] = useState<CalendarDay | null>(null);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const weather = useWeather(info?.weather);
  const exchange = useExchangeRate(true, info?.exchange);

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
          {weather.data ? `${weather.data.temp}°` : weather.isError ? "날씨" : <Loading className="w-5" />}
        </button>
        <button
          type="button"
          onClick={openExchange}
          className={`${chipClass} bg-white text-gray-700 active:bg-gray-100`}
          aria-label={exchange.rate ? `1위안 ${formatKrw(exchange.rate)}원. 환율 계산기 열기` : "환율 계산기"}
        >
          <span aria-hidden="true" className="max-[359px]:hidden">💱</span>
          {exchange.rate ? `1위안 ${formatKrw(exchange.rate)}원` : exchange.isError ? "환율" : <Loading className="w-[74px]" />}
        </button>
      </div>
      <WeatherSheet isOpen={today !== null} onClose={() => setToday(null)} weather={weather.data} today={today}
        isLoading={weather.isLoading} isError={weather.isError} onRetry={weather.refresh} />
      <ExchangeSheet isOpen={exchangeOpen} onClose={() => setExchangeOpen(false)} exchange={exchange} />
    </>
  );
}
