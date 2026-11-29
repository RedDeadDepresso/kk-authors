import {
  LANGS,
  hasLink,
  normalizeSearch,
  seriesLabel,
  telegramTags,
  type Author,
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
) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("favorited");
  const [flags, setFlags] = useState(NO_FLAGS);
  const [series, setSeries] = useState<string[]>([]);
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

  // Only depend on favorites while the filter is on, so starring a card
  // doesn't re-filter the list or reset how far the user has scrolled.
  const favoritesOnly = flags.favorites ? favorites : null;

  const visibleAuthors = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    const selectedSeries = new Set(series);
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
    linkFilters,
    linkMode,
    deferredSearch,
    sortBy,
  ]);

  const hasActiveFilters =
    Object.values(flags).some(Boolean) ||
    series.length > 0 ||
    linkFilters.length > 0;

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
    linkFilters,
    toggleLinkFilter,
    linkMode,
    toggleLinkMode: () => setLinkMode((m) => (m === "any" ? "all" : "any")),
    visibleAuthors,
    hasActiveFilters,
    clearFilters,
  };
}

export type AuthorFilters = ReturnType<typeof useAuthorFilters>;
