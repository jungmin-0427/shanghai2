"use client";

import { useState } from "react";
import { Bookmark, Copy, Map, MapPin, ScanText, Send } from "lucide-react";
import { mutedText, primaryButton, secondaryButton, webStyle } from "@/components/styles";
import type { Place } from "@/data/places";
import { placeChecks } from "@/data/placeChecks";
import { openAmap } from "@/lib/amap";
import { getPlaceShareUrl } from "@/lib/travel";
import { CATEGORY_COLOR, CATEGORY_LABEL, CATEGORY_EMOJI } from "@/lib/utils";
import type { ToastData } from "@/components/Toast";
import PlaceAddressDialog from "@/components/PlaceAddressDialog";
import { useSavedPlaces } from "@/components/SavedPlacesProvider";
import { ADDRESS_COPY_ERROR, copyPlaceText } from "@/lib/placeClipboard";
import { trackRetention, type RetentionSurface } from "@/lib/retentionEvents";

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

interface PlaceCardProps {
  place: Place;
  onCopied?: (data: ToastData) => void;
  onClick?: () => void;
  surface?: RetentionSurface;
}

export default function PlaceCard({ place, onCopied, onClick, surface }: PlaceCardProps) {
  const [addressDialog, setAddressDialog] = useState<{ notice?: string; status?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { state: savedPlaces, setSaved, recordDestinationUse } = useSavedPlaces();
  const isSaved = savedPlaces.status === "ready" && savedPlaces.ids.includes(place.id);
  const addressText = place.addressZh?.trim() || "주소 정보 없음";
  const copyPayload = place.addressZh?.trim() || `${place.nameZh} 上海市`;
  const check = placeChecks[place.id];

  async function handleSave(e: React.MouseEvent) {
    e.stopPropagation();
    setSaving(true);
    try {
      await setSaved(place.id, !isSaved, surface);
      onCopied?.({ label: place.nameKo, message: isSaved ? "저장을 해제했어요." : "내 장소에 저장했어요." });
    } catch {
      onCopied?.({ message: "저장 상태를 바꾸지 못했어요.", kind: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function copyAddress() {
    try {
      await copyPlaceText(copyPayload);
      recordDestinationUse(place.id, "address_copy", surface);
      if (surface === "saved_list") {
        trackRetention("saved_place_open", surface);
        trackRetention("saved_place_address_copy", surface);
      }
      onCopied?.({ label: place.nameKo, message: "주소 복사 완료!" });
    } catch {
      setAddressDialog({ status: ADDRESS_COPY_ERROR });
    }
  }

  async function handleAmap(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await openAmap(place);
      recordDestinationUse(place.id, "map_open", surface);
      if (surface === "saved_list") {
        trackRetention("saved_place_open", surface);
        trackRetention("saved_place_map_open", surface);
      }
    } catch {
      setAddressDialog({ notice: "고덕지도를 열 수 없어요. 아래 주소를 보여주거나 복사해 주세요." });
    }
  }

  async function handleShare(e: React.MouseEvent) {
    e.stopPropagation();
    const text = `${place.nameKo} (${place.nameZh})${place.addressZh ? `\n📍 ${place.addressZh}` : ""}`;
    try {
      if (isToss) {
        const { Environment, Share } = await import("@apps-in-toss/web-framework");
        const path = getPlaceShareUrl(place.id, true, Environment.initialURL);
        const link = await Share.createLink({ path });
        await Share.sendMessage({ message: `${text}\n${link}` });
        return;
      }

      const url = getPlaceShareUrl(place.id);
      if (typeof navigator.share === "function") {
        await navigator.share({ title: place.nameKo, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        onCopied?.({ label: place.nameKo, message: "공유 링크를 복사했어요." });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      onCopied?.({ message: "공유하지 못했어요. 잠시 후 다시 시도해 주세요.", kind: "error" });
    }
  }

  const copyButton = (
    <button
      onClick={(e) => {
        e.stopPropagation();
        void copyAddress();
      }}
      className={webStyle(`flex-1 ${secondaryButton}`, "flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all bg-red-50 text-red-400 hover:bg-red-100 active:bg-red-100")}
    >
      <Copy className="w-4 h-4" />
      주소 복사
    </button>
  );
  const amapButton = (
    <button
      onClick={handleAmap}
      className={webStyle(`w-full ${primaryButton}`, "flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium bg-red-500 text-white hover:bg-red-600 active:bg-red-700 transition-all")}
    >
      <Map className="w-4 h-4" />
      고덕지도 열기
    </button>
  );
  const driverButton = (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (surface === "saved_list") trackRetention("saved_place_open", surface);
        setAddressDialog({});
      }}
      className={webStyle(`flex-1 ${secondaryButton}`, "mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 active:bg-gray-100")}
    >
      <ScanText className="size-4" aria-hidden="true" />
      기사님께 보여주기
    </button>
  );

  return (
    <div
      id={place.id}
      onClick={onClick}
      className={`rounded-2xl border border-gray-100 bg-white p-4 shadow-sm ${onClick ? "cursor-pointer transition-shadow hover:shadow-md" : ""}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLOR[place.category]}`}
          >
            <span>{CATEGORY_EMOJI[place.category]}</span>
            {CATEGORY_LABEL[place.category]}
          </span>
          <span className={`text-xs ${mutedText} bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100`}>
            {place.area}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || savedPlaces.status !== "ready"}
            aria-label={`${place.nameKo} 저장`}
            aria-pressed={isSaved}
            title={isSaved ? "저장 해제" : "내 장소에 저장"}
            className={`grid size-10 place-items-center rounded-full transition-colors hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50 ${isSaved ? webStyle("text-red-500", "text-red-600") : "text-gray-900"}`}
          >
            <Bookmark className={`size-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="grid size-10 place-items-center rounded-full text-gray-900 transition-colors hover:bg-gray-100 active:bg-gray-200"
            aria-label="공유하기"
          >
            <Send className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mb-1">
        <h3 className="text-base font-bold text-gray-900">{place.nameKo}{place.branch && ` · ${place.branch}`}</h3>
        <p className="text-sm text-gray-500">{place.nameZh}</p>
      </div>

      {place.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2 leading-relaxed">{place.description}</p>
      )}

      <div className="flex items-start gap-1.5 mb-3 bg-gray-50 rounded-lg px-3 py-2">
        <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-600 leading-relaxed break-all">{addressText}</p>
      </div>

      {check && (
        <details className="mb-3 rounded-lg border border-stone-100 px-3 py-2 text-xs text-gray-700" onClick={(e) => e.stopPropagation()}>
          <summary className={`cursor-pointer font-medium ${check.status === "check" ? "text-amber-900" : "text-gray-700"}`}>
            {check.status === "check" ? "방문 전 영업 확인" : "방문 상세 정보"}
          </summary>
          <p className="mt-2 leading-relaxed">{check.note}</p>
          {!isToss && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <a href={`https://www.amap.com/place/${place.amapPoiId}`} target="_blank" rel="noreferrer" className="underline">고덕지도 지점</a>
              {check.source && <a href={check.source} target="_blank" rel="noreferrer" className="underline">방문 정보 출처</a>}
            </div>
          )}
        </details>
      )}

      {isToss ? (
        <>
          <div className="flex gap-2">
            {copyButton}
            {amapButton}
          </div>
          {driverButton}
        </>
      ) : (
        <>
          {amapButton}
          <div className="mt-2 flex gap-2">
            {copyButton}
            {driverButton}
          </div>
        </>
      )}

      {addressDialog && (
        <PlaceAddressDialog
          place={place}
          notice={addressDialog.notice}
          status={addressDialog.status}
          surface={surface}
          onClose={() => setAddressDialog(null)}
        />
      )}
    </div>
  );
}
