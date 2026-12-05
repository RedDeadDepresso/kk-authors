import {
  LANGS,
  hasLink,
  characterLabel,
  normalizeSearch,
  pixivSearchUrl,
  seriesLabel,
  telegramTags,
  type Author,
  type CharacterInfo,
  type FilterKey,
  type Lang,
  type SeriesInfo,
  type SortOption,
} from "@/lib/authors";
import { useCallback, useDeferredValue, useMemo, useState } from "react";

export type FlagKey =
  | "recommended"
  | "scenes"
  | "archive"
  | "telegram"
  | "favorites";

const NO_FLAGS: Record<FlagKey, boolean> = {
  recommended: false,
  scenes: false,
  archive: false,
  telegram: false,
  favorites: false,
};

/** Search, sort and filter state for the author list, plus the filtered result. */
export function useAuthorFilters(
  authors: Author[],
  favorites: Set<string>,
  seriesInfo: SeriesInfo[] = [],
  lang: Lang = "en_us",
  characterInfo: CharacterInfo[] = [],
) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("favorited");
  const [flags, setFlags] = useState(NO_FLAGS);
  const [series, setSeries] = useState<string[]>([]);
  const [characters, setCharacters] = useState<string[]>([]);
  const [linkFilters, setLinkFilters] = useState<FilterKey[]>([]);
  const [linkMode, setLinkMode] = useState<"any" | "all">("any");
  const deferredSearch = useDeferredValue(search);

  const infoByName = useMemo(
    () => new Map(seriesInfo.map((info) => [info.name, info])),
    [seriesInfo],
  );

  // The name shown for a series in the chosen language. The series stay identified by their
  // authors.json name everywhere (selection, filtering); only the text shown changes.
  const labelFor = useCallback(
    (name: string) => seriesLabel(infoByName.get(name), name, lang),
    [infoByName, lang],
  );

  // All distinct series (by their authors.json name) for the series filter, sorted by the
  // name shown, with the rules of the chosen language
  const seriesOptions = useMemo(() => {
    const names = new Set<string>();
    for (const a of authors) {
      for (const name of a.series ?? []) {
        if (name) names.add(name);
      }
    }
    // series are in English in the languages without series names: sort them as English
    const chosen = LANGS.find((l) => l.code === lang);
    const locale = chosen?.seriesNames ? chosen.locale : "en";
    return [...names].sort((a, b) =>
      labelFor(a).localeCompare(labelFor(b), locale),
    );
  }, [authors, lang, labelFor]);

  // Typing in the series box also finds a series by its names in every language and by its
  // aliases: each series gets the normalized texts the query is looked for in.
  const seriesSearch = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const info of seriesInfo) {
      map.set(
        info.name,
        [info.name, ...Object.values(info.names ?? {})]
          .map(normalizeSearch)
          .concat(info.aliases ?? []),
      );
    }
    return map;
  }, [seriesInfo]);

  const seriesFilter = useCallback(
    (name: string, query: string) => {
      const q = normalizeSearch(query);
      if (!q) return true;
      const texts = seriesSearch.get(name) ?? [normalizeSearch(name)];
      return texts.some((text) => text.includes(q));
    },
    [seriesSearch],
  );

  // The other names of a series (not the one shown), listed next to it in the dropdown so
  // it is clear why a search found it
  const seriesAlt = useCallback(
    (name: string) => {
      const shown = labelFor(name);
      const others = new Set<string>();
      for (const n of [name, ...Object.values(infoByName.get(name)?.names ?? {})]) {
        if (n && n !== shown) others.add(n);
      }
      return [...others].join(" / ");
    },
    [infoByName, labelFor],
  );

  const charInfoByName = useMemo(
    () => new Map(characterInfo.map((info) => [info.name, info])),
    [characterInfo],
  );

  // The name shown for a character in the chosen language (characters stay identified by
  // their authors.json name, like series)
  const characterLabelFor = useCallback(
    (name: string) => characterLabel(charInfoByName.get(name), name, lang),
    [charInfoByName, lang],
  );

  // All distinct characters, sorted by the name shown
  const characterOptions = useMemo(() => {
    const names = new Set<string>();
    for (const a of authors) {
      for (const name of a.characters ?? []) {
        if (name) names.add(name);
      }
    }
    const chosen = LANGS.find((l) => l.code === lang);
    const locale = chosen?.seriesNames ? chosen.locale : "en";
    return [...names].sort((a, b) =>
      characterLabelFor(a).localeCompare(characterLabelFor(b), locale),
    );
  }, [authors, lang, characterLabelFor]);

  // Typing finds a character by its names in every language, its aliases and its series
  const characterSearch = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const info of characterInfo) {
      map.set(
        info.name,
        [info.name, ...Object.values(info.names ?? {}), info.series ?? ""]
          .map(normalizeSearch)
          .concat(info.aliases ?? []),
      );
    }
    return map;
  }, [characterInfo]);

  const characterFilter = useCallback(
    (name: string, query: string) => {
      const q = normalizeSearch(query);
      if (!q) return true;
      const texts = characterSearch.get(name) ?? [normalizeSearch(name)];
      return texts.some((text) => text.includes(q));
    },
    [characterSearch],
  );

  // The series and other names of a character, listed next to it in the dropdown
  const characterAlt = useCallback(
    (name: string) => {
      const info = charInfoByName.get(name);
      const shown = characterLabelFor(name);
      const others = new Set<string>();
      for (const n of [name, ...Object.values(info?.names ?? {})]) {
        if (n && n !== shown) others.add(n);
      }
      const series = info?.series ? labelFor(info.series) : "";
      return [series, [...others].join(" / ")].filter(Boolean).join(" · ");
    },
    [charInfoByName, characterLabelFor, labelFor],
  );

  // Only depend on favorites while the filter is on, so starring a card
  // doesn't re-filter the list or reset how far the user has scrolled.
  const favoritesOnly = flags.favorites ? favorites : null;

  const visibleAuthors = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    const selectedSeries = new Set(series);
    const selectedCharacters = new Set(characters);
    return authors
      .filter((a) => {
        if (flags.recommended && !a.isRecommended) return false;
        if (flags.scenes && !a.makesScenes) return false;
        if (flags.archive && !a.inSceneArchive) return false;
        if (flags.telegram && telegramTags(a.telegram).length === 0)
          return false;
        if (favoritesOnly && !favoritesOnly.has(a.name)) return false;
        if (
          selectedSeries.size > 0 &&
          !a.series?.some((name) => selectedSeries.has(name))
        )
          return false;
        if (
          selectedCharacters.size > 0 &&
          !a.characters?.some((name) => selectedCharacters.has(name))
        )
          return false;
        if (linkFilters.length > 0) {
          const has = (key: FilterKey) => hasLink(a, key);
          const ok =
            linkMode === "all" ? linkFilters.every(has) : linkFilters.some(has);
          if (!ok) return false;
        }
        return (
          a.name.toLowerCase().includes(query) ||
          (a.alias ?? []).some((alias) => alias.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name":
            return a.name.localeCompare(b.name);
          case "-name":
            return b.name.localeCompare(a.name);
          case "favorited":
            return (b.favorited ?? 0) - (a.favorited ?? 0);
          case "-favorited":
            return (a.favorited ?? 0) - (b.favorited ?? 0);
        }
      });
  }, [
    authors,
    flags,
    favoritesOnly,
    series,
    characters,
    linkFilters,
    linkMode,
    deferredSearch,
    sortBy,
  ]);

  const hasActiveFilters =
    Object.values(flags).some(Boolean) ||
    series.length > 0 ||
    characters.length > 0 ||
    linkFilters.length > 0;

  // Pixiv tags are Japanese: use the Japanese name of each selected series and character,
  // or the authors.json name when there is none
  const pixivUrl = useMemo(() => {
    const tags = [
      ...series.map((name) => infoByName.get(name)?.names?.ja_jp || name),
      ...characters.map((name) => charInfoByName.get(name)?.names?.ja_jp || name),
    ];
    return pixivSearchUrl([...new Set(tags)]);
  }, [series, characters, infoByName, charInfoByName]);

  function setFlag(key: FlagKey, value: boolean) {
    setFlags((prev) => ({ ...prev, [key]: value }));
  }

  function toggleLinkFilter(key: FilterKey) {
    setLinkFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function clearFilters() {
    setFlags(NO_FLAGS);
    setSeries([]);
    setCharacters([]);
    setLinkFilters([]);
    setLinkMode("any");
  }

  return {
    search,
    setSearch,
    sortBy,
    setSortBy,
    flags,
    setFlag,
    series,
    setSeries,
    seriesOptions,
    seriesFilter,
    labelFor,
    seriesAlt,
    characters,
    setCharacters,
    characterOptions,
    characterFilter,
    characterLabelFor,
    characterAlt,
    linkFilters,
    toggleLinkFilter,
    linkMode,
    toggleLinkMode: () => setLinkMode((m) => (m === "any" ? "all" : "any")),
    visibleAuthors,
    hasActiveFilters,
    clearFilters,
    pixivUrl,
  };
}

export type AuthorFilters = ReturnType<typeof useAuthorFilters>;
