import { CHARACTERS_URL, type CharacterInfo } from "@/lib/authors";
import { useEffect, useState } from "react";

/**
 * Loads characters.json once on mount. It only adds names and aliases to the character
 * filter, so a failure is not an error: the filter then searches the character names alone.
 */
export function useCharacterInfo() {
  const [characterInfo, setCharacterInfo] = useState<CharacterInfo[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(CHARACTERS_URL)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setCharacterInfo(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return characterInfo;
}
