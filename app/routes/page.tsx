"use client";

import { useState } from "react";
import { ChevronDown, Send } from "lucide-react";
import { accentText, softRed, webStyle } from "@/components/styles";
import CourseBackButton from "@/components/CourseBackButton";
import RouteStops from "@/components/RouteStops";
import ShareRouteButton from "@/components/ShareRouteButton";
import Toast, { type ToastData } from "@/components/Toast";
import { walkingRoutes } from "@/data/routes";

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

export default function RoutesPage() {
  const [toast, setToast] = useState<ToastData | null>(null);

  return (
    <main className={`min-h-dvh bg-stone-50 px-4 pb-24 ${isToss ? "pt-16" : "pt-14"}`}>
      {/* 토스는 자체 상단바에 뒤로 가기가 있어요. */}
      <div className="flex items-center">
        {!isToss && <CourseBackButton />}
        <h1 className="text-xl font-bold text-gray-900">반나절 추천 코스</h1>
      </div>
      <p className={`${isToss ? "mt-2" : "mt-1"} text-sm text-gray-600`}>이동 시간은 지도 핀 사이 도보 예상치예요. 전체 예상 시간에는 관람과 식사를 포함해요.</p>
      <div className="mt-5 space-y-3">
        {walkingRoutes.map((route) => (
          <article key={route.id} className="relative rounded-2xl border border-stone-200 bg-white">
            <details className="group">
              <summary className="cursor-pointer list-none p-4 [&::-webkit-details-marker]:hidden">
                <h2 className="break-keep pr-28 text-base font-bold text-gray-900">{route.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{route.description}</p>
                <p className={`mt-2 text-xs font-semibold ${accentText}`}>예상 {route.duration} · 장소 {route.stops.length}곳</p>
                <ChevronDown className="absolute right-4 top-[18px] size-4 text-gray-600 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="rounded-b-2xl border-t border-stone-100 bg-stone-50 px-3 pb-4 pt-3">
                <RouteStops route={route} onCopied={setToast} surface="course" />
              </div>
            </details>
            <ShareRouteButton
              route={route}
              surface="course"
              onToast={setToast}
              className={`absolute right-10 top-2 flex h-9 items-center gap-1 rounded-full px-3 text-xs disabled:opacity-50 ${webStyle(`font-medium ${softRed}`, "bg-red-50 font-semibold text-red-800 hover:bg-red-100 active:bg-red-100")}`}
            >
              <Send className="size-3.5" aria-hidden="true" /> 공유
            </ShareRouteButton>
          </article>
        ))}
      </div>
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
