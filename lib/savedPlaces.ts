export const SAVED_PLACES_KEY = "shanghaikok:saved-places";

export type SavedPlaces = {
  ids: string[];
  pinnedHotelId: string | null;
  hasSavedBefore?: true;
  sharedSaveDays?: Record<string, number>;
};

export function isSharedPlaceReused(saved: SavedPlaces, id: string, day: number) {
  const savedDay = saved.sharedSaveDays?.[id];
  return saved.ids.includes(id) && typeof savedDay === "number" && day > savedDay && day <= savedDay + 7;
}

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
      const state: SavedPlaces = { ids, pinnedHotelId: pin !== null && ids.includes(pin) ? pin : null };
      if ("hasSavedBefore" in saved && saved.hasSavedBefore === true) state.hasSavedBefore = true;
      if ("sharedSaveDays" in saved && saved.sharedSaveDays && typeof saved.sharedSaveDays === "object") {
        const entries = Object.entries(saved.sharedSaveDays).filter(([id, day]) => ids.includes(id) && Number.isSafeInteger(day));
        if (entries.length) state.sharedSaveDays = Object.fromEntries(entries);
      }
      return state;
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

export function changeSavedPlace(current: SavedPlaces, id: string, saved: boolean, sharedSaveDay?: number): SavedPlaces {
  const ids = updateSavedPlaceIds(current.ids, id, saved);
  const next: SavedPlaces = { ...current, ids, pinnedHotelId: !saved && current.pinnedHotelId === id ? null : current.pinnedHotelId };
  if (saved || current.ids.length > 0) next.hasSavedBefore = true;
  if (saved && sharedSaveDay !== undefined && !current.ids.includes(id)) {
    next.sharedSaveDays = { ...current.sharedSaveDays, [id]: sharedSaveDay };
  } else if (!saved && next.sharedSaveDays && Object.hasOwn(next.sharedSaveDays, id)) {
    const days = { ...next.sharedSaveDays };
    delete days[id];
    if (Object.keys(days).length) next.sharedSaveDays = days;
    else delete next.sharedSaveDays;
  }
  return next;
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
