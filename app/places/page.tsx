"use client";

import { useState, useSyncExternalStore, useRef } from "react";
import Image from "next/image";
import { MapPin, ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { mutedText, secondaryButton, softRed, webStyle } from "@/components/styles";
import ImageAreaMap from "@/components/ImageAreaMap";
import { markCourseEntry } from "@/components/CourseBackButton";
import PlaceCard from "@/components/PlaceCard";
import Toast, { type ToastData } from "@/components/Toast";
import { places, AREAS } from "@/data/places";
import type { Category, Area } from "@/data/places";
import { CATEGORY_LABEL, filterPlaces } from "@/lib/utils";
import SearchBar from "@/components/SearchBar";
import TravelInfoChips, { chipClass } from "@/components/TravelInfoChips";
import Link from "@/components/AppLink";
import { resolveSharedPlace } from "@/lib/travel";

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function PlacesContent({ search }: { search: string }) {
  const params = new URLSearchParams(search);
  const areaParam = params.get("area");
  const categoryParam = params.get("category");
  const areaFilter = AREAS.find(({ value }) => value === areaParam)?.value ?? "all";
  const category = categoryParam && Object.hasOwn(CATEGORY_LABEL, categoryParam) ? categoryParam as Category : "all";
  const sharedPlace = resolveSharedPlace(places, params.get("place"));
  const [areaOverride, setArea] = useState<Area | "all" | null>(null);
  const area = areaOverride ?? areaFilter;
  const [areasExpanded, setAreasExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<ToastData | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  function handleMapSelect(value: Area | "all") {
    setArea(value);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  if (sharedPlace.status !== "none") {
    return (
      <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
        <h1 className="mb-3 text-lg font-bold text-gray-900">공유 장소</h1>
        {sharedPlace.status === "found" ? (
          <PlaceCard place={sharedPlace.place} onCopied={setToast} />
        ) : (
          <p role="alert" className="rounded-2xl border border-gray-100 bg-white p-4 text-sm text-gray-700">
            공유된 장소를 찾을 수 없어요.
          </p>
        )}
        <a href="/places" className={webStyle(`mt-4 ${secondaryButton}`, "mt-4 block rounded-xl border border-red-200 bg-white px-4 py-3 text-center text-sm font-semibold text-red-700")}>
          장소 탐색하기
        </a>
        {toast && <Toast data={toast} onClose={() => setToast(null)} />}
      </main>
    );
  }

  const filtered = filterPlaces(places, { query, category, area });

  return (
    <main className="pt-12 pb-24 bg-stone-50">
      {/* 새 상단은 웹에서 먼저 확인하고, 토스는 기존 상단을 유지해요. */}
      {isToss ? (
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-lg font-bold text-gray-900">탐색</h1>
          <div className="mt-3"><SearchBar value={query} onChange={setQuery} /></div>
          <Link href="/routes" className="mt-3 inline-block text-sm font-semibold text-red-700">반나절 추천 코스 보기</Link>
        </div>
      ) : (
        <div className="bg-gradient-to-b from-red-50 to-stone-50 px-4 pt-3">
          <h1 className="sr-only">탐색</h1>
          <SearchBar value={query} onChange={setQuery} />
          <div className="mt-2">
            <TravelInfoChips>
              <Link href="/routes" onClick={markCourseEntry} className={`${chipClass} ml-auto ${softRed}`}>
                추천 코스 <ChevronRight className="-mr-1 size-3.5 max-[359px]:hidden" aria-hidden="true" />
              </Link>
            </TravelInfoChips>
          </div>
        </div>
      )}

      {/* 지역 필터 */}
      <div className={`bg-white mx-4 ${isToss ? "mt-4" : "mt-3"} rounded-2xl border border-gray-100 shadow-sm px-4 pt-3 pb-3 mb-4`}>
        <div className="grid grid-cols-3 gap-2">
          {AREAS.filter((a) => a.value !== "all")
            .slice(0, areasExpanded ? undefined : 3)
            .map((a) => (
              <button
                key={a.value}
                onClick={() => setArea(area === a.value ? "all" : a.value as Area)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-medium transition-all active:scale-95
                  ${area === a.value
                    ? "bg-red-500 text-white border-red-500"
                    : "bg-stone-50 text-gray-600 border-gray-200 hover:border-red-200 hover:text-red-500"
                  }`}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                {a.label}
              </button>
            ))}
        </div>
        <button
          onClick={() => setAreasExpanded((v) => !v)}
          className={`mt-2 w-full flex items-center justify-center gap-1 py-1.5 text-xs ${mutedText} hover:text-red-400 transition-colors`}
        >
          {areasExpanded
            ? <><ChevronUp className="w-3.5 h-3.5" /> 접기</>
            : <><ChevronDown className="w-3.5 h-3.5" /> 더보기</>
          }
        </button>
      </div>

      {/* 상하이 지도 필터 */}
      <div className="mx-4 mb-4">
        <ImageAreaMap selected={area} onSelect={handleMapSelect} />
      </div>

      {/* 결과 카운트 */}
      <div ref={resultsRef} className="px-4 pb-2">
        {area !== "all" && (
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => setArea("all")}
              className={webStyle(`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${softRed}`, "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 border border-red-100 text-xs font-semibold text-red-500 hover:bg-red-100 transition-colors")}
            >
              <MapPin className="w-3 h-3" />
              {area}
              <span className="ml-0.5 text-red-400 leading-none">✕</span>
            </button>
          </div>
        )}
        {filtered.length > 0 && (
          <p className={`text-xs ${mutedText}`}>
            총 <span className="font-semibold text-gray-700">{filtered.length}</span>개 장소
          </p>
        )}
      </div>

      {/* 리스트 */}
      <div className="px-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400 flex flex-col items-center">
            <Image
              src="/mascot2.png"
              alt="상하이콕"
              width={80}
              height={80}
              className="mb-3 opacity-60"
            />
            <p className={`text-sm font-medium mb-1 ${mutedText}`}>장소를 찾을 수 없어요</p>
            <p className={`text-xs ${mutedText}`}>다른 키워드나 필터를 시도해보세요</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                onCopied={setToast}
              />
            ))}
          </div>
        )}
      </div>

      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}

export default function PlacesPage() {
  const search = useSyncExternalStore(subscribeToLocation, () => window.location.search, () => "");
  return <PlacesContent key={search} search={search} />;
}
