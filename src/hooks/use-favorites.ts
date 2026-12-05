import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "kk-authors:favorites";

function readFavorites(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((v): v is number => Number.isInteger(v))
        : [],
    );
  } catch {
    // localStorage unavailable (private mode, blocked) or corrupt JSON
    return new Set();
  }
}

/** Favorite author ids, persisted in localStorage and synced across tabs. */
export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<number>>(readFavorites);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /** Marks every id as a favorite (never removes any). Returns how many were new. */
  const addFavorites = useCallback(
    (ids: number[]): number => {
      const added = ids.filter((id) => !favorites.has(id));
      if (added.length) setFavorites((prev) => new Set([...prev, ...added]));
      return added.length;
    },
    [favorites],
  );

  // Persist whenever the set changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
    } catch {
      // ignore write failures (quota exceeded / storage disabled)
    }
  }, [favorites]);

  // Keep other open tabs in sync
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) setFavorites(readFavorites());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return { favorites, toggleFavorite, addFavorites };
}
