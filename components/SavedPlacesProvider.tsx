"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { loadSavedPlaceIds, persistSavedPlace, SAVED_PLACES_KEY } from "@/lib/savedPlaces";

type SavedPlacesState =
  | { status: "loading" | "error" }
  | { status: "ready"; ids: string[] };

const SavedPlacesContext = createContext<{
  state: SavedPlacesState;
  reload: () => Promise<void>;
  setSaved: (id: string, saved: boolean) => Promise<void>;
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
      const ids = await loadSavedPlaceIds();
      setState({ status: "ready", ids });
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

  function setSaved(id: string, saved: boolean) {
    return enqueue(async () => {
      const ids = await persistSavedPlace(id, saved);
      setState({ status: "ready", ids });
    });
  }

  return <SavedPlacesContext.Provider value={{ state, reload, setSaved }}>{children}</SavedPlacesContext.Provider>;
}

export function useSavedPlaces() {
  const context = useContext(SavedPlacesContext);
  if (!context) throw new Error("SavedPlacesProvider is required");
  return context;
}
