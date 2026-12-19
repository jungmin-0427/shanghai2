export const SAVED_PLACES_KEY = "shanghaikok:saved-places";

export type SavedPlaces = { ids: string[]; pinnedHotelId: string | null };

export function getSavedPlaceShortcut<T extends { category: string }>(
  saved: SavedPlaces,
  placesById: ReadonlyMap<string, T>,
) {
  const pinned = saved.pinnedHotelId ? placesById.get(saved.pinnedHotelId) : undefined;
  if (pinned?.category === "hotel") return { place: pinned, pinned: true };

  for (const id of saved.ids) {
    const place = placesById.get(id);
    if (place) return { place, pinned: false };
  }
  return null;
}

export function updateSavedPlaceIds(ids: string[], id: string, saved: boolean): string[] {
  if (!saved) return ids.filter((savedId) => savedId !== id);
  if (ids.includes(id)) return ids;
  return [id, ...ids];
}

export function readSavedPlaces(value: string | null): SavedPlaces {
  try {
    const saved: unknown = JSON.parse(value ?? "null");
    if (saved && typeof saved === "object" && "ids" in saved) {
      const ids = sanitizeIds(saved.ids);
      const pin = "pinnedHotelId" in saved && typeof saved.pinnedHotelId === "string" ? saved.pinnedHotelId : null;
      return { ids, pinnedHotelId: pin !== null && ids.includes(pin) ? pin : null };
    }
    return { ids: sanitizeIds(saved), pinnedHotelId: null };
  } catch {
    return { ids: [], pinnedHotelId: null };
  }
}

function sanitizeIds(ids: unknown): string[] {
  return Array.isArray(ids)
    ? [...new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0))]
    : [];
}

export function changeSavedPlace(current: SavedPlaces, id: string, saved: boolean): SavedPlaces {
  const ids = updateSavedPlaceIds(current.ids, id, saved);
  return { ids, pinnedHotelId: !saved && current.pinnedHotelId === id ? null : current.pinnedHotelId };
}

export function changePinnedHotel(current: SavedPlaces, id: string | null): SavedPlaces {
  if (id !== null && !current.ids.includes(id)) throw new Error("The hotel must be saved before pinning");
  return { ...current, pinnedHotelId: id };
}

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

export async function loadSavedPlaces(): Promise<SavedPlaces> {
  if (isToss) {
    const { Storage } = await import("@apps-in-toss/web-framework");
    return readSavedPlaces(await Storage.getItem(SAVED_PLACES_KEY));
  }
  return readSavedPlaces(window.localStorage.getItem(SAVED_PLACES_KEY));
}

export async function persistSavedPlaces(update: (current: SavedPlaces) => SavedPlaces): Promise<SavedPlaces> {
  if (isToss) {
    const { Storage } = await import("@apps-in-toss/web-framework");
    const next = update(readSavedPlaces(await Storage.getItem(SAVED_PLACES_KEY)));
    await Storage.setItem(SAVED_PLACES_KEY, JSON.stringify(next));
    return next;
  }

  function updateLocalStorage() {
    const next = update(readSavedPlaces(window.localStorage.getItem(SAVED_PLACES_KEY)));
    window.localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(next));
    return next;
  }
  return navigator.locks
    ? navigator.locks.request(SAVED_PLACES_KEY, updateLocalStorage)
    : updateLocalStorage();
}
