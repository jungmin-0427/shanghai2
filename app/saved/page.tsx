"use client";

import { useState } from "react";
import { Bookmark, Pin } from "lucide-react";
import { accentText, primaryButton, secondaryButton, webStyle } from "@/components/styles";
import Link from "@/components/AppLink";
import PlaceCard from "@/components/PlaceCard";
import { useSavedPlaces } from "@/components/SavedPlacesProvider";
import Toast, { type ToastData } from "@/components/Toast";
import { places } from "@/data/places";

const placesById = new Map(places.map((place) => [place.id, place]));
const shortcutHintKey = "shanghaikok:home-shortcut-hint-shown";

async function consumeShortcutHint() {
  if (process.env.NEXT_PUBLIC_TOSS_BUILD !== "1") return false;
  try {
    const { Environment, Storage } = await import("@apps-in-toss/web-framework");
    if (!Environment.isMinVersionSupported({ android: "5.246.0", ios: "5.246.0" })) return false;
    if (await Storage.getItem(shortcutHintKey)) return false;
    await Storage.setItem(shortcutHintKey, "1");
    return true;
  } catch {
    return false;
  }
}

export default function SavedPlacesPage() {
  const { state, reload, setPinnedHotel } = useSavedPlaces();
  const [toast, setToast] = useState<ToastData | null>(null);
  const [pinning, setPinning] = useState(false);
  const [showShortcutHint, setShowShortcutHint] = useState(false);
  const savedPlaces = state.status === "ready"
    ? state.ids.map((id) => placesById.get(id)).filter((place) => place !== undefined)
    : [];
  const pinnedHotel = state.status === "ready"
    ? savedPlaces.find((place) => place.category === "hotel" && place.id === state.pinnedHotelId)
    : undefined;

  async function pinHotel(id: string | null) {
    setPinning(true);
    try {
      await setPinnedHotel(id);
      setToast({ message: id ? "숙소를 상단에 고정했어요." : "숙소 고정을 해제했어요." });
      if (id === null) setShowShortcutHint(false);
      else if (await consumeShortcutHint()) setShowShortcutHint(true);
    } catch {
      setToast({ message: "숙소 고정을 변경하지 못했어요.", kind: "error" });
    } finally {
      setPinning(false);
    }
  }

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      <h1 className="text-lg font-bold text-gray-900">내 장소</h1>
      {state.status === "loading" && (
        <p role="status" className="mt-4 text-sm text-gray-600">저장한 장소를 불러오는 중이에요.</p>
      )}
      {state.status === "error" && (
        <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4">
          <p role="alert" className="text-sm text-gray-700">저장한 장소를 불러오지 못했어요.</p>
          <button type="button" onClick={() => void reload()} className={webStyle(`mt-3 px-4 ${secondaryButton}`, "mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700")}>
            다시 시도
          </button>
        </div>
      )}
      {state.status === "ready" && (savedPlaces.length ? (
        <>
          <p className="mb-3 mt-2 text-sm text-gray-600">저장한 장소 {savedPlaces.length}개</p>
          {pinnedHotel && (
            <section className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-2" aria-labelledby="pinned-hotel">
              <div className="flex items-center justify-between gap-2 px-2 pb-1">
                <h2 id="pinned-hotel" className={`flex items-center gap-1.5 text-sm font-bold ${accentText}`}>
                  <Pin className="size-4" aria-hidden="true" /> 고정한 숙소
                </h2>
                <button type="button" disabled={pinning} onClick={() => void pinHotel(null)} className="min-h-10 text-sm font-medium text-gray-700">
                  고정 해제
                </button>
              </div>
              {showShortcutHint && (
                <div className="mb-2 rounded-xl bg-white px-3 py-2 text-sm text-gray-700">
                  <p>여행 중 빠르게 다시 열려면 토스 상단 <strong>더보기 → 홈 화면에 추가하기</strong>를 눌러 보세요.</p>
                  <button type="button" onClick={() => setShowShortcutHint(false)} className={`mt-1 min-h-9 px-1 font-semibold ${accentText}`}>닫기</button>
                </div>
              )}
              <PlaceCard place={pinnedHotel} onCopied={setToast} surface="saved_list" />
            </section>
          )}
          <div className="flex flex-col gap-3">
            {savedPlaces.filter((place) => place.id !== pinnedHotel?.id).map((place) => (
              <div key={place.id}>
                <PlaceCard place={place} onCopied={setToast} surface="saved_list" />
                {place.category === "hotel" && (
                  <button
                    type="button"
                    disabled={pinning}
                    onClick={() => void pinHotel(place.id)}
                    aria-label={`${place.nameKo} 숙소로 고정`}
                    className={`mt-1 flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium ${accentText} hover:bg-red-50 disabled:opacity-50`}
                  >
                    <Pin className="size-4" aria-hidden="true" /> 숙소로 고정
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-6 py-10 text-center">
          <Bookmark className={`mb-3 size-6 ${webStyle("text-red-500", "text-red-600")}`} aria-hidden="true" />
          <h2 className="text-sm font-semibold text-gray-900">아직 저장한 장소가 없어요</h2>
          <p className="mt-2 text-sm text-gray-600">장소 카드의 북마크를 누르면 여기에 모여요.</p>
          <Link href="/places" className={webStyle(`mt-5 ${primaryButton}`, "mt-5 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700")}>
            장소 탐색하기
          </Link>
        </div>
      ))}
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
