"use client";

import { useState, type ReactNode } from "react";
import type { ToastData } from "@/components/Toast";
import type { WalkingRoute } from "@/data/routes";
import { copyPlaceText } from "@/lib/placeClipboard";
import { trackRetention, type RetentionSurface } from "@/lib/retentionEvents";
import { getRouteOgImage, getRouteShareUrl } from "@/lib/travel";

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

export default function ShareRouteButton({ route, surface, onToast, className, children }: {
  route: WalkingRoute;
  surface: RetentionSurface;
  onToast: (toast: ToastData) => void;
  className: string;
  children: ReactNode;
}) {
  const [sharing, setSharing] = useState(false);

  async function shareRoute() {
    setSharing(true);
    try {
      if (isToss) {
        const { Environment, Share } = await import("@apps-in-toss/web-framework");
        const url = await Share.createLink({ path: getRouteShareUrl(route.id, true, Environment.initialURL), ogImageUrl: getRouteOgImage(route.id) });
        await Share.sendMessage({ message: `${route.title} · 상하이콕\n${url}` });
      } else {
        const url = getRouteShareUrl(route.id);
        const shareData = { title: `${route.title} | 상하이콕`, url };
        if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
          await navigator.share(shareData);
        } else {
          await copyPlaceText(url);
          onToast({ message: "코스 링크를 복사했어요." });
        }
      }
      trackRetention("course_share_used", surface);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        onToast({ message: "코스 링크를 공유하지 못했어요. 다시 시도해 주세요.", kind: "error" });
      }
    } finally {
      setSharing(false);
    }
  }

  return (
    <button type="button" onClick={() => void shareRoute()} disabled={sharing} aria-label={`${route.title} 코스 공유하기`} className={className}>
      {children}
    </button>
  );
}
