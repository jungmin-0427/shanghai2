"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import Link from "@/components/AppLink";
import PlaceCard from "@/components/PlaceCard";
import { useSavedPlaces } from "@/components/SavedPlacesProvider";
import Toast, { type ToastData } from "@/components/Toast";
import { places } from "@/data/places";

const placesById = new Map(places.map((place) => [place.id, place]));

export default function SavedPlacesPage() {
  const { state, reload } = useSavedPlaces();
  const [toast, setToast] = useState<ToastData | null>(null);
  const savedPlaces = state.status === "ready"
    ? state.ids.map((id) => placesById.get(id)).filter((place) => place !== undefined)
    : [];

  return (
    <main className="min-h-dvh bg-stone-50 px-4 pb-24 pt-16">
      <h1 className="text-lg font-bold text-gray-900">내 장소</h1>
      {state.status === "loading" && (
        <p role="status" className="mt-4 text-sm text-gray-600">저장한 장소를 불러오는 중이에요.</p>
      )}
      {state.status === "error" && (
        <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4">
          <p role="alert" className="text-sm text-gray-700">저장한 장소를 불러오지 못했어요.</p>
          <button type="button" onClick={() => void reload()} className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
            다시 시도
          </button>
        </div>
      )}
      {state.status === "ready" && (savedPlaces.length ? (
        <>
          <p className="mb-3 mt-2 text-sm text-gray-600">저장한 장소 {savedPlaces.length}개</p>
          <div className="flex flex-col gap-3">
            {savedPlaces.map((place) => <PlaceCard key={place.id} place={place} onCopied={setToast} />)}
          </div>
        </>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-6 py-10 text-center">
          <Bookmark className="mb-3 size-6 text-red-600" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-gray-900">아직 저장한 장소가 없어요</h2>
          <p className="mt-2 text-sm text-gray-600">장소 카드의 북마크를 누르면 여기에 모여요.</p>
          <Link href="/places" className="mt-5 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700">
            장소 탐색하기
          </Link>
        </div>
      ))}
      {toast && <Toast data={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
