"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "@/components/AppLink";
import RouteStops from "@/components/RouteStops";
import Toast, { type ToastData } from "@/components/Toast";
import { walkingRoutes } from "@/data/routes";
import { PILOT_ROUTE_ID, PILOT_ROUTE_PATH } from "@/lib/travel";

export default function RoutesPage() {
  const [toast, setToast] = useState<ToastData | null>(null);

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      <h1 className="text-xl font-bold text-gray-900">반나절 추천 코스</h1>
      <p className="mt-2 text-sm text-gray-600">이동 시간은 지도 핀 사이 도보 예상치예요. 전체 예상 시간에는 관람과 식사를 포함해요.</p>
      <div className="mt-5 space-y-3">
        {walkingRoutes.map((route) => (
          <article key={route.id} className="rounded-2xl border border-stone-200 bg-white">
            {route.id === PILOT_ROUTE_ID && (
              <Link href={PILOT_ROUTE_PATH} className="flex min-h-11 items-center justify-between gap-2 rounded-t-2xl border-b border-red-100 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800">
                {route.title} · 코스 공유 <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            )}
            <details className="group">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <div>
                <h2 className="text-base font-bold text-gray-900">{route.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{route.description}</p>
                <p className="mt-2 text-xs font-semibold text-red-800">예상 {route.duration}</p>
              </div>
              <ChevronDown className="mt-1 size-4 shrink-0 text-gray-600 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="border-t border-stone-100 bg-stone-50 px-3 pb-4 pt-3">
              <RouteStops route={route} onCopied={setToast} surface={route.id === PILOT_ROUTE_ID ? "course" : undefined} />
            </div>
            </details>
          </article>
        ))}
      </div>
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
