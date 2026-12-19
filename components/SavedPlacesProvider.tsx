"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { changePinnedHotel, changeSavedPlace, isSharedPlaceReused, loadSavedPlaces, persistSavedPlaces, SAVED_PLACES_KEY, type SavedPlaces } from "@/lib/savedPlaces";
import { getRetentionDay, trackRetention, type DestinationAction, type RetentionSurface } from "@/lib/retentionEvents";

type SavedPlacesState =
  | { status: "loading" | "error" }
  | ({ status: "ready" } & SavedPlaces);

const SavedPlacesContext = createContext<{
  state: SavedPlacesState;
  reload: () => Promise<void>;
  setSaved: (id: string, saved: boolean, surface?: RetentionSurface) => Promise<void>;
  setPinnedHotel: (id: string | null) => Promise<void>;
  recordDestinationUse: (id: string, action: DestinationAction, surface?: RetentionSurface) => void;
} | null>(null);

export default function SavedPlacesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SavedPlacesState>({ status: "loading" });
  const pending = useRef(Promise.resolve());

  const enqueue = useCallback((operation: () => Promise<void>) => {
    const result = pending.current.then(operation);
    pending.current = result.catch(() => {});
    return result;
  }, []);

  const reload = useCallback(() => enqueue(async () => {
    try {
      setState({ status: "ready", ...await loadSavedPlaces() });
    } catch {
      setState({ status: "error" });
    }
  }), [enqueue]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === SAVED_PLACES_KEY || event.key === null) void reload();
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) void reload();
    }

    void reload();
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [reload]);

  function update(updateSavedPlaces: (current: SavedPlaces) => SavedPlaces, onSuccess: () => void) {
    return enqueue(async () => {
      setState({ status: "ready", ...await persistSavedPlaces(updateSavedPlaces) });
      onSuccess();
    });
  }

  function setSaved(id: string, saved: boolean, surface: RetentionSurface = "place_card") {
    let newlySaved = false;
    let firstSave = false;
    return update((current) => {
      newlySaved = saved && !current.ids.includes(id);
      firstSave = newlySaved && !current.hasSavedBefore && current.ids.length === 0;
      return changeSavedPlace(current, id, saved, newlySaved && surface === "shared_course" ? getRetentionDay() : undefined);
    }, () => {
      if (firstSave) trackRetention("first_place_saved", surface);
      if (newlySaved && (surface === "course" || surface === "shared_course")) trackRetention("course_place_saved", surface);
    });
  }

  function setPinnedHotel(id: string | null) {
    let changed = false;
    return update((current) => {
      changed = id !== null && current.pinnedHotelId !== id;
      return changePinnedHotel(current, id);
    }, () => {
      if (changed) trackRetention("hotel_pinned", "saved_list");
    });
  }

  function recordDestinationUse(id: string, action: DestinationAction, surface: RetentionSurface = "place_card") {
    trackRetention("destination_used", surface, action);
    if (state.status === "ready" && isSharedPlaceReused(state, id, getRetentionDay())) {
      trackRetention("shared_course_place_reused", surface, action);
    }
  }

  return (
    <SavedPlacesContext.Provider value={{
      state,
      reload,
      setSaved,
      setPinnedHotel,
      recordDestinationUse,
    }}>
      {children}
    </SavedPlacesContext.Provider>
  );
}

export function useSavedPlaces() {
  const context = useContext(SavedPlacesContext);
  if (!context) throw new Error("SavedPlacesProvider is required");
  return context;
}
