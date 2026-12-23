"use client";

import { useState } from "react";
import { Bookmark, Pin } from "lucide-react";
import { accentText, secondaryButton, webStyle } from "@/components/styles";
import Link from "@/components/AppLink";
import PlaceAddressDialog from "@/components/PlaceAddressDialog";
import { useSavedPlaces } from "@/components/SavedPlacesProvider";
import { places, type Place } from "@/data/places";
import { trackRetention } from "@/lib/retentionEvents";
import { getSavedPlaceShortcut } from "@/lib/savedPlaces";

const placesById = new Map(places.map((place) => [place.id, place]));

export default function SavedPlaceShortcut() {
  const { state } = useSavedPlaces();
  const [addressPlace, setAddressPlace] = useState<Place | null>(null);
  const shortcut = state.status === "ready" ? getSavedPlaceShortcut(state, placesById) : null;
  if (!shortcut) return null;

  const { place, pinned } = shortcut;
  const Icon = pinned ? Pin : Bookmark;

  return (
    <section className="px-4 pb-3 pt-3" aria-label="저장 장소 바로가기">
      <div className="rounded-2xl border border-red-100 bg-white p-3 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className={`flex items-center gap-1.5 text-xs font-semibold ${accentText}`}>
              <Icon className="size-4 shrink-0" aria-hidden="true" /> {pinned ? "고정한 숙소" : "최근 저장한 장소"}
            </h2>
            <p className="mt-1 break-words text-sm font-bold text-gray-900">{place.nameKo}</p>
          </div>
          <Link href="/saved" className="inline-flex min-h-10 shrink-0 items-center px-2 text-xs font-semibold text-gray-700 underline underline-offset-2">
            내 장소
          </Link>
        </div>
        <button type="button" onClick={() => {
          setAddressPlace(place);
          trackRetention("saved_place_open", "home_shortcut");
        }} className={webStyle(`mt-2 w-full ${secondaryButton}`, "mt-2 min-h-11 w-full rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-100")}>
          {pinned ? "숙소 주소 보여주기" : "주소 보기"}
        </button>
      </div>
      {addressPlace && <PlaceAddressDialog place={addressPlace} surface="home_shortcut" onClose={() => setAddressPlace(null)} />}
    </section>
  );
}
