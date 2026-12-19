export const SAVED_PLACES_KEY = "shanghaikok:saved-places";

export function readSavedPlaceIds(value: string | null): string[] {
  if (value === null) return [];
  try {
    const ids: unknown = JSON.parse(value);
    return Array.isArray(ids)
      ? [...new Set(ids.filter((id): id is string => typeof id === "string" && id.length > 0))]
      : [];
  } catch {
    return [];
  }
}

export function updateSavedPlaceIds(ids: string[], id: string, saved: boolean): string[] {
  if (!saved) return ids.filter((savedId) => savedId !== id);
  if (ids.includes(id)) return ids;
  return [id, ...ids];
}

const isToss = process.env.NEXT_PUBLIC_TOSS_BUILD === "1";

export async function loadSavedPlaceIds(): Promise<string[]> {
  if (isToss) {
    const { Storage } = await import("@apps-in-toss/web-framework");
    return readSavedPlaceIds(await Storage.getItem(SAVED_PLACES_KEY));
  }
  return readSavedPlaceIds(window.localStorage.getItem(SAVED_PLACES_KEY));
}

export async function persistSavedPlace(id: string, saved: boolean): Promise<string[]> {
  if (isToss) {
    const { Storage } = await import("@apps-in-toss/web-framework");
    const ids = readSavedPlaceIds(await Storage.getItem(SAVED_PLACES_KEY));
    const next = updateSavedPlaceIds(ids, id, saved);
    await Storage.setItem(SAVED_PLACES_KEY, JSON.stringify(next));
    return next;
  }

  function updateLocalStorage() {
    const ids = readSavedPlaceIds(window.localStorage.getItem(SAVED_PLACES_KEY));
    const next = updateSavedPlaceIds(ids, id, saved);
    window.localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(next));
    return next;
  }
  return navigator.locks
    ? navigator.locks.request(SAVED_PLACES_KEY, updateLocalStorage)
    : updateLocalStorage();
}
