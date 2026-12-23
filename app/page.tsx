"use client";

import { useEffect, useState } from "react";
import { mutedText, softButton, softRed, webStyle } from "@/components/styles";
import Link from "@/components/AppLink";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import CategoryTabs from "@/components/CategoryTabs";
import CompactHero from "@/components/CompactHero";
import HeroBanner from "@/components/HeroBanner";
import PlaceCard from "@/components/PlaceCard";
import SavedPlaceShortcut from "@/components/SavedPlaceShortcut";
import Toast, { type ToastData } from "@/components/Toast";
import { markCourseEntry } from "@/components/CourseBackButton";
import { places } from "@/data/places";
import { walkingRoutes } from "@/data/routes";
import type { Category } from "@/data/places";
import { filterPlaces, sortByPopularity } from "@/lib/utils";
import { getSharedEntryPath, getTossSharedEntryPath } from "@/lib/travel";

// 새 히어로는 웹에서 먼저 확인하고, 토스는 기존 히어로를 유지해요.
const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";
const Hero = isToss ? HeroBanner : CompactHero;

const routeIds = walkingRoutes.map(({ id }) => id);
const popularPlaces = sortByPopularity(places).slice(0, 6);

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_TOSS_BUILD !== "1") return;

    let active = true;
    async function openSharedEntry() {
      let path = getSharedEntryPath(new URLSearchParams(window.location.search), routeIds);
      try {
        const { Environment } = await import("@apps-in-toss/web-framework");
        if (!active) return;
        const initialUrl = Environment.initialURL;
        if (sessionStorage.getItem("opened-place-url") !== initialUrl) {
          const initialPath = getTossSharedEntryPath(initialUrl, routeIds);
          path ??= initialPath;
          if (initialPath !== null) sessionStorage.setItem("opened-place-url", initialUrl);
        }
      } catch {
        // The web query can still be used without the native bridge.
      }

      if (active && path !== null) window.location.replace(path);
    }

    void openSharedEntry();
    return () => { active = false; };
  }, []);

  // 검색어·카테고리 필터 적용 시 전체 데이터에서 검색, 아닐 때는 인기 상위 6개
  const isFiltering = query.trim() !== "" || category !== "all";
  const filteredPopular = isFiltering
    ? filterPlaces(places, { query, category, area: "all" })
    : popularPlaces;
  // 웹은 카테고리가 이 안내들 아래에 있어서, 카테고리를 골라도 버튼이 움직이지 않게 검색할 때만 숨겨요.
  const showShortcuts = isToss ? !isFiltering : query.trim() === "";

  return (
    <main className="pt-12 pb-24 bg-stone-50">
      {isToss && !isFiltering && <SavedPlaceShortcut />}
      {/* Hero Banner + 검색창 */}
      <Hero searchValue={query} onSearchChange={setQuery} />

      {/* 카테고리 — sticky */}
      {isToss && (
        <div className="bg-white border-b border-gray-100 pt-2 pb-2 sticky top-12 z-20 shadow-sm">
          <CategoryTabs selected={category} onChange={setCategory} />
        </div>
      )}

      {/* 검색해도 검색창이 움직이지 않도록 웹에서는 검색창 아래에 둬요. */}
      {!isToss && showShortcuts && <SavedPlaceShortcut />}

      <div className={`px-4 ${webStyle("pt-2", "pt-5")}`}>
        {showShortcuts && (
          <Link href="/routes" onClick={markCourseEntry} className={webStyle(`mb-5 flex h-12 items-center justify-between rounded-xl px-4 text-sm font-medium ${softRed}`, "mb-5 flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800")}>
            반나절 추천 코스 <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        )}
        {/* 장소 섹션 */}
        <section>
          <div className={`flex items-center justify-between ${webStyle("mb-1", "mb-3")}`}>
            <div className="flex flex-col gap-0.5">
              <h2 className="text-sm font-bold text-gray-900">
                {isFiltering ? "검색 결과" : "주요 장소"}
              </h2>
              <span className={`text-xs ${mutedText}`}>
                총 <span className="font-semibold text-gray-700">{isFiltering ? filteredPopular.length : places.length}</span>개 장소
              </span>
            </div>
          </div>

          {/* 웹은 카테고리를 목록 바로 위에 두고, 배경을 이어 붙여 스크롤할 때만 상단에 고정돼요. */}
          {!isToss && (
            <div className="sticky top-12 z-20 -mx-4 mb-1 bg-stone-50 pb-1 pt-2">
              <CategoryTabs selected={category} onChange={setCategory} />
            </div>
          )}

          {filteredPopular.length === 0 ? (
            <div className="text-center py-12 flex flex-col items-center">
              <Image
                src="/mascot2.png"
                alt="상하이콕"
                width={80}
                height={80}
                className="mb-3 opacity-50"
              />
              <p className={`text-sm ${mutedText}`}>장소를 찾을 수 없어요</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredPopular.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  onCopied={setToast}
                />
              ))}
            </div>
          )}

          {!isFiltering && (
            <Link
              href="/places"
              className={webStyle(`mt-4 w-full ${softButton}`, "mt-4 flex items-center justify-center gap-1.5 w-full py-3 rounded-xl border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-all")}
            >
              전체 {places.length}개 장소 보기 <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </section>
      </div>

      <footer className="px-4 pt-8 pb-2 text-center">
        <Link href="/privacy" className={`text-xs underline ${mutedText}`}>
          개인정보처리방침
        </Link>
      </footer>

      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
