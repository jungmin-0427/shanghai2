"use client";

import { useState } from "react";
import { ChevronDown, Footprints } from "lucide-react";
import PlaceCard from "@/components/PlaceCard";
import Toast, { type ToastData } from "@/components/Toast";
import { places } from "@/data/places";
import { walkingRoutes } from "@/data/routes";

const placesById = new Map(places.map((place) => [place.id, place]));

export default function RoutesPage() {
  const [toast, setToast] = useState<ToastData | null>(null);

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      <h1 className="text-xl font-bold text-gray-900">반나절 추천 코스</h1>
      <p className="mt-2 text-sm text-gray-600">이동 시간은 지도 핀 사이 도보 예상치예요. 전체 예상 시간에는 관람과 식사를 포함해요.</p>
      <div className="mt-5 space-y-3">
        {walkingRoutes.map((route) => (
          <details key={route.id} className="group rounded-2xl border border-stone-200 bg-white">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <div>
                <h2 className="text-base font-bold text-gray-900">{route.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{route.description}</p>
                <p className="mt-2 text-xs font-semibold text-red-800">예상 {route.duration}</p>
              </div>
              <ChevronDown className="mt-1 size-4 shrink-0 text-gray-600 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="border-t border-stone-100 bg-stone-50 px-3 pb-4 pt-3">
              <ol className="space-y-3">
                {route.stops.map(({ placeId, walkFromPrevious }, index) => {
                  const place = placesById.get(placeId);
                  if (!place) return null;
                  return (
                    <li key={placeId}>
                      {walkFromPrevious && (
                        <p className="mb-2 flex items-center gap-1.5 pl-1 text-xs text-gray-600">
                          <Footprints className="size-4" aria-hidden="true" /> 이전 장소에서 도보 약 {walkFromPrevious}
                        </p>
                      )}
                      <p className="mb-1 pl-1 text-xs font-semibold text-red-800">{index + 1}번째 방문</p>
                      <PlaceCard place={place} onCopied={setToast} />
                    </li>
                  );
                })}
              </ol>
              {process.env.NEXT_PUBLIC_TOSS_BUILD !== "1" && (
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-1 text-xs text-gray-600">
                  {route.sources.map(({ label, url }) => (
                    <a key={url} href={url} rel="noreferrer" target="_blank" className="underline">{label}</a>
                  ))}
                </div>
              )}
            </div>
          </details>
        ))}
      </div>
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
