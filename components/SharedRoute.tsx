"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, Share2 } from "lucide-react";
import Link from "@/components/AppLink";
import RouteStops from "@/components/RouteStops";
import Toast, { type ToastData } from "@/components/Toast";
import type { WalkingRoute } from "@/data/routes";
import { copyPlaceText } from "@/lib/placeClipboard";
import { trackRetention } from "@/lib/retentionEvents";
import { getRouteShareUrl, PILOT_ROUTE_OG_IMAGE } from "@/lib/travel";

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";
const subscribe = () => () => {};
const readShareMarker = () => new URLSearchParams(window.location.search).get("from") === "share";

export default function SharedRoute({ route }: { route: WalkingRoute }) {
  const [toast, setToast] = useState<ToastData | null>(null);
  const [sharing, setSharing] = useState(false);
  const fromShare = useSyncExternalStore(subscribe, readShareMarker, () => false);
  const surface = fromShare ? "shared_course" : "course";
  const trackedEntry = useRef(false);

  useEffect(() => {
    if (fromShare && !trackedEntry.current) {
      trackedEntry.current = true;
      trackRetention("course_share_link_open", "shared_course");
    }
  }, [fromShare]);

  async function shareRoute() {
    setSharing(true);
    try {
      if (isToss) {
        const { Environment, Share } = await import("@apps-in-toss/web-framework");
        const url = await Share.createLink({ path: getRouteShareUrl(true, Environment.initialURL), ogImageUrl: PILOT_ROUTE_OG_IMAGE });
        await Share.sendMessage({ message: `${route.title} · 상하이콕\n${url}` });
      } else {
        const url = getRouteShareUrl();
        const shareData = { title: `${route.title} | 상하이콕`, url };
        if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
          await navigator.share(shareData);
        } else {
          await copyPlaceText(url);
          setToast({ message: "코스 링크를 복사했어요." });
        }
      }
      trackRetention("course_share_used", surface);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setToast({ message: "코스 링크를 공유하지 못했어요. 다시 시도해 주세요.", kind: "error" });
      }
    } finally {
      setSharing(false);
    }
  }

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      <Link href="/routes" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-red-800">
        <ChevronLeft className="size-4" aria-hidden="true" /> 전체 추천 코스
      </Link>
      <header className="mb-5 mt-2 rounded-2xl border border-red-100 bg-red-50 p-4">
        <h1 className="text-xl font-bold text-gray-900">{route.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-700">{route.description}</p>
        <p className="mt-2 text-xs font-semibold text-red-800">예상 {route.duration} · 장소 {route.stops.length}곳</p>
        <button type="button" onClick={() => void shareRoute()} disabled={sharing} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50">
          <Share2 className="size-4" aria-hidden="true" /> 코스 공유하기
        </button>
      </header>
      <RouteStops route={route} onCopied={setToast} surface={surface} />
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
