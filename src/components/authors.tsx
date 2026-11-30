import { AuthorCard } from "@/components/author-card";
import { AuthorDialog } from "@/components/author-dialog";
import { AuthorFilters } from "@/components/author-filters";
import { BackToTop } from "@/components/back-to-top";
import { FavoritesImport } from "@/components/favorites-import";
import { Spinner } from "@/components/ui/spinner";
import { useAuthorFilters } from "@/hooks/use-author-filters";
import { useAuthors } from "@/hooks/use-authors";
import { useFavorites } from "@/hooks/use-favorites";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import { useCharacterInfo } from "@/hooks/use-character-info";
import { useSeriesInfo } from "@/hooks/use-series-info";
import { useLang } from "@/components/lang-provider";
import { useCallback, useState } from "react";

export function Authors() {
  const { authors, loading, error } = useAuthors();
  const { favorites, toggleFavorite, addFavorites } = useFavorites();
  const seriesInfo = useSeriesInfo();
  const characterInfo = useCharacterInfo();
  const { lang, t } = useLang();
  const filters = useAuthorFilters(
    authors,
    favorites,
    seriesInfo,
    lang,
    characterInfo,
  );
  const {
    visibleAuthors,
    labelFor,
    series: activeSeries,
    characters: activeCharacters,
    characterLabelFor,
  } = filters;
  const { shown, hasMore, sentinelRef } = useInfiniteList(visibleAuthors);

  // The open author's name, plus its index in the filtered list when it was opened or last
  // navigated to: if the author stops matching the filters (e.g. unfavorited while only
  // favorites are shown), navigation continues from where it was.
  const [selected, setSelected] = useState<{
    name: string;
    index: number;
  } | null>(null);

  const openAuthor = useCallback(
    (name: string) =>
      setSelected({
        name,
        index: visibleAuthors.findIndex((a) => a.name === name),
      }),
    [visibleAuthors],
  );

  const total = visibleAuthors.length;
  const currentIndex = selected
    ? visibleAuthors.findIndex((a) => a.name === selected.name)
    : -1;
  const dialogAuthor = selected
    ? (authors.find((a) => a.name === selected.name) ?? null)
    : null;

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!selected || total === 0) return;
      const from =
        currentIndex >= 0
          ? currentIndex
          : dir > 0
            ? selected.index - 1
            : selected.index;
      const index = (((from + dir) % total) + total) % total;
      setSelected({ name: visibleAuthors[index].name, index });
    },
    [selected, currentIndex, total, visibleAuthors],
  );
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);
  const close = useCallback(() => setSelected(null), []);

  return (
    <section className="space-y-8">
      <h2 className="text-3xl lg:text-4xl font-bold text-center">
        {t("authors.title")}
      </h2>
      <AuthorFilters
        filters={filters}
        loading={loading}
        totalCount={authors.length}
      />
      <div className="flex justify-end">
        <FavoritesImport
          authors={authors}
          loading={loading}
          onAdd={addFavorites}
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading && (
          <div className="col-span-full flex justify-center py-24">
            <Spinner aria-label={t("authors.loading")} className="size-16" />
          </div>
        )}
        {error && (
          <p className="text-xl text-red-500">
            {t("authors.loadError", { detail: error })}
          </p>
        )}
        {!loading && !error && visibleAuthors.length === 0 && (
          <p className="text-lg col-span-full text-center">
            {t("authors.none")}
          </p>
        )}
        {!error &&
          shown.map((a) => (
            <AuthorCard
              key={a.name}
              {...a}
              isFavorite={favorites.has(a.name)}
              onToggleFavorite={toggleFavorite}
              onOpen={openAuthor}
              activeSeries={activeSeries}
              seriesLabel={labelFor}
              activeCharacters={activeCharacters}
              characterLabel={characterLabelFor}
            />
          ))}
      </div>

      {hasMore && <div ref={sentinelRef} className="h-10" />}

      <AuthorDialog
        author={dialogAuthor}
        position={currentIndex >= 0 ? currentIndex + 1 : null}
        total={total}
        onPrev={prev}
        onNext={next}
        onClose={close}
        isFavorite={dialogAuthor ? favorites.has(dialogAuthor.name) : false}
        onToggleFavorite={toggleFavorite}
        seriesLabel={labelFor}
        characterLabel={characterLabelFor}
      />

      <BackToTop />
    </section>
  );
}
