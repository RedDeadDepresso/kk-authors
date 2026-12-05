import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLang } from "@/components/lang-provider";
import type { AuthorFilters, FlagKey } from "@/hooks/use-author-filters";
import type { TranslationKey } from "@/lib/i18n";
import {
  DOWNLOAD_BUTTONS,
  FLAG_ICON_CLASS,
  LINK_BUTTONS,
  iconFor,
  type SortOption,
} from "@/lib/authors";
import {
  Clapperboard,
  Crown,
  ExternalLink,
  Hash,
  Magnet,
  Star,
} from "lucide-react";
import { Fragment } from "react";

// Icons use colors matching the emoji they replace
const FLAG_BUTTONS: {
  key: FlagKey;
  label: TranslationKey;
  icon: React.ReactNode;
}[] = [
  {
    key: "favorites",
    label: "flag.favorites",
    icon: <Star className={FLAG_ICON_CLASS.favorites} />,
  },
  {
    key: "recommended",
    label: "flag.recommended",
    icon: <Crown className={FLAG_ICON_CLASS.recommended} />,
  },
  {
    key: "scenes",
    label: "flag.scenes",
    icon: <Clapperboard className={FLAG_ICON_CLASS.scenes} />,
  },
  {
    key: "archive",
    label: "flag.archive",
    icon: <Magnet className={FLAG_ICON_CLASS.archive} />,
  },
  {
    key: "telegram",
    label: "flag.telegram",
    icon: <Hash className={FLAG_ICON_CLASS.telegram} />,
  },
];

/** A row of toggle buttons ("Has link:", "Has download:", "Show only:"). */
function FilterButtonRow<K extends string>({
  heading,
  options,
  selected,
  onToggle,
  getIcon,
  children,
}: {
  heading: string;
  options: { key: K; label: string; icon?: React.ReactNode }[];
  selected: K[];
  onToggle: (key: K) => void;
  /** Optional: returns an icon URL to show before each option's label. */
  getIcon?: (key: K) => string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{heading}</span>
      {options.map(({ key, label, icon }) => (
        <Button
          key={key}
          type="button"
          size="sm"
          variant={selected.includes(key) ? "default" : "outline"}
          aria-pressed={selected.includes(key)}
          onClick={() => onToggle(key)}
        >
          {icon}
          {getIcon && (
            <img
              src={getIcon(key)}
              alt=""
              loading="lazy"
              className="size-4 rounded-sm"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
          {label}
        </Button>
      ))}
      {children}
    </div>
  );
}

export function AuthorFilters({
  filters,
  loading,
  totalCount,
}: {
  filters: AuthorFilters;
  loading: boolean;
  totalCount: number;
}) {
  const { t } = useLang();
  const seriesAnchor = useComboboxAnchor();
  const characterAnchor = useComboboxAnchor();
  const {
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
    toggleLinkMode,
    visibleAuthors,
    hasActiveFilters,
    clearFilters,
    pixivUrl,
  } = filters;

  return (
    <div className="flex flex-col gap-4 w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Input
          type="search"
          placeholder={t("search.placeholder")}
          aria-label={t("search.aria")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Select
          value={sortBy}
          onValueChange={(value) => setSortBy(value as SortOption)}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("sort.placeholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">{t("sort.nameAsc")}</SelectItem>
            <SelectItem value="-name">{t("sort.nameDesc")}</SelectItem>
            <SelectItem value="favorited">{t("sort.popular")}</SelectItem>
            <SelectItem value="-favorited">{t("sort.leastPopular")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Combobox
        multiple
        autoHighlight
        items={seriesOptions}
        filter={seriesFilter}
        value={series}
        onValueChange={(value) => setSeries(value)}
      >
        <ComboboxChips ref={seriesAnchor} className="w-full">
          <ComboboxValue>
            {(values: string[]) => (
              <Fragment>
                {values.map((value) => (
                  <ComboboxChip key={value}>{labelFor(value)}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={
                    values.length === 0 ? t("series.placeholder") : ""
                  }
                  aria-label={t("series.aria")}
                />
              </Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={seriesAnchor}>
          <ComboboxEmpty>{t("series.empty")}</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {labelFor(item)}
                {seriesAlt(item) && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    {seriesAlt(item)}
                  </span>
                )}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <Combobox
        multiple
        autoHighlight
        items={characterOptions}
        filter={characterFilter}
        limit={100}
        value={characters}
        onValueChange={(value) => setCharacters(value)}
      >
        <ComboboxChips ref={characterAnchor} className="w-full">
          <ComboboxValue>
            {(values: string[]) => (
              <Fragment>
                {values.map((value) => (
                  <ComboboxChip key={value}>
                    {characterLabelFor(value)}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={
                    values.length === 0 ? t("character.placeholder") : ""
                  }
                  aria-label={t("character.aria")}
                />
              </Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={characterAnchor}>
          <ComboboxEmpty>{t("character.empty")}</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {characterLabelFor(item)}
                {characterAlt(item) && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    {characterAlt(item)}
                  </span>
                )}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <FilterButtonRow
        heading={t("filters.showOnly")}
        options={FLAG_BUTTONS.map(({ key, label, icon }) => ({
          key,
          label: t(label),
          icon,
        }))}
        selected={FLAG_BUTTONS.filter(({ key }) => flags[key]).map((f) => f.key)}
        onToggle={(key) => setFlag(key, !flags[key])}
      />

      <FilterButtonRow
        heading={t("filters.hasLink")}
        options={LINK_BUTTONS}
        selected={linkFilters}
        onToggle={toggleLinkFilter}
        getIcon={iconFor}
      />
      <FilterButtonRow
        heading={t("filters.hasDownload")}
        options={DOWNLOAD_BUTTONS}
        selected={linkFilters}
        onToggle={toggleLinkFilter}
        getIcon={iconFor}
      >
        {linkFilters.length > 1 && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={toggleLinkMode}
            title={t("filters.matchTitle")}
          >
            {linkMode === "any" ? t("filters.matchAny") : t("filters.matchAll")}
          </Button>
        )}
      </FilterButtonRow>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {loading
            ? ""
            : t("filters.count", {
                shown: visibleAuthors.length,
                total: totalCount,
              })}
        </span>
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" variant="outline" asChild>
            <a href={pixivUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              {t("filters.pixivSearch")}
            </a>
          </Button>
          {hasActiveFilters && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={clearFilters}
            >
              {t("filters.clear")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}