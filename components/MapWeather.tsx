"use client";

import { useState } from "react";
import { useWeather } from "@/components/HeroBanner";
import { getWeatherEmoji, getWeatherLabel, WeatherSheet } from "@/components/UtilitySheet";
import { getShanghaiDay, type CalendarDay } from "@/lib/travel";

/** 지도 위 날씨 버튼. 지역 핀이 없는 황푸강 위쪽에 띄워요. */
export default function MapWeather() {
  const { data, isLoading, isError, refresh } = useWeather();
  const [today, setToday] = useState<CalendarDay | null>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => setToday(getShanghaiDay())}
        aria-label={data ? `상하이 날씨 ${data.temp}도, ${getWeatherLabel(data.code)}. 자세히 보기` : "날씨 보기"}
        className="absolute left-[59%] top-2 flex w-11 -translate-x-1/2 flex-col items-center rounded-2xl border border-gray-100 bg-white/95 py-1.5 shadow-md active:bg-gray-100"
      >
        <span className="text-xl leading-6" aria-hidden="true">{data ? getWeatherEmoji(data.code) : "🌤️"}</span>
        <span className="text-xs font-bold leading-4 text-gray-900">{data ? `${data.temp}°` : "날씨"}</span>
      </button>
      <WeatherSheet isOpen={today !== null} onClose={() => setToday(null)} weather={data} today={today}
        isLoading={isLoading} isError={isError} onRetry={refresh} />
    </>
  );
}
