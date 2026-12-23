"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, Share2 } from "lucide-react";
import { accentText, primaryButton, webStyle } from "@/components/styles";
import Link from "@/components/AppLink";
import RouteStops from "@/components/RouteStops";
import ShareRouteButton from "@/components/ShareRouteButton";
import Toast, { type ToastData } from "@/components/Toast";
import type { WalkingRoute } from "@/data/routes";
import { trackRetention } from "@/lib/retentionEvents";

const subscribe = () => () => {};
const readShareMarker = () => new URLSearchParams(window.location.search).get("from") === "share";

export default function SharedRoute({ route }: { route: WalkingRoute }) {
  const [toast, setToast] = useState<ToastData | null>(null);
  const fromShare = useSyncExternalStore(subscribe, readShareMarker, () => false);
  const surface = fromShare ? "shared_course" : "course";
  const trackedEntry = useRef(false);

  useEffect(() => {
    if (fromShare && !trackedEntry.current) {
      trackedEntry.current = true;
      trackRetention("course_share_link_open", "shared_course");
    }
  }, [fromShare]);

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      {/* 목록에서 뒤로 갔을 때 이 화면으로 되돌아오지 않도록 기록을 바꿔요. */}
      <Link href="/routes" replace className={`inline-flex min-h-10 items-center gap-1 text-sm font-medium ${accentText}`}>
        <ChevronLeft className="size-4" aria-hidden="true" /> 전체 추천 코스
      </Link>
      <header className="mb-5 mt-2 rounded-2xl border border-red-100 bg-red-50 p-4">
        <h1 className="text-xl font-bold text-gray-900">{route.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-700">{route.description}</p>
        <p className={`mt-2 text-xs font-semibold ${accentText}`}>예상 {route.duration} · 장소 {route.stops.length}곳</p>
        <ShareRouteButton route={route} surface={surface} onToast={setToast} className={webStyle(`mt-4 w-full ${primaryButton}`, "mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50")}>
          <Share2 className="size-4" aria-hidden="true" /> 코스 공유하기
        </ShareRouteButton>
      </header>
      <RouteStops route={route} onCopied={setToast} surface={surface} />
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
