import { cn } from "@/lib/utils";
import { useLang } from "@/components/lang-provider";
import { AuthorLinks } from "@/components/author-links";
import { Clapperboard, Crown, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FLAG_ICON_CLASS,
  pixivTagUrl,
  telegramTags,
  type Author,
} from "@/lib/authors";
import { memo } from "react";

// Series badges on the banner: a dark, nearly opaque pill with white text and a light
// border stays readable on any banner, light or grey. Links get a lighter hover.
const SERIES_BADGE_CLASS =
  "max-w-full border-white/60 bg-black/75 text-white shadow-sm backdrop-blur-sm [a&]:hover:border-white [a&]:hover:bg-black/90 [a&]:hover:text-white";

// Memoized so unchanged cards don't re-render; banner is a real lazy <img>
export const AuthorCard = memo(function AuthorCard({
  id,
  name,
  isRecommended,
  favorited,
  telegram,
  series,
  seriesTags,
  characters,
  characterTags,
  icon,
  banner,
  links,
  makesScenes,
  inSceneArchive,
  isFavorite,
  onToggleFavorite,
  onOpen,
  activeSeries,
  seriesLabel,
  activeCharacters,
  characterLabel,
}: {
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  /** Called with the author's id when the card is clicked. */
  onOpen: (id: number) => void;
  /** The series selected in the series filter; the card shows the ones the author has. */
  activeSeries: string[];
  /** The name to show for a series (in the chosen language). */
  seriesLabel: (series: string) => string;
  /** The characters selected in the character filter; the card shows the ones the author has. */
  activeCharacters: string[];
  /** The name to show for a character (in the chosen language). */
  characterLabel: (character: string) => string;
} & Pick<
  Author,
  | "id"
  | "name"
  | "isRecommended"
  | "favorited"
  | "telegram"
  | "series"
  | "seriesTags"
  | "characters"
  | "characterTags"
  | "icon"
  | "banner"
  | "links"
  | "makesScenes"
  | "inSceneArchive"
>) {
  const { t } = useLang();
  const tags = telegramTags(telegram).filter((tag) => tag !== name);
  // Only while the series filter is active: the selected series this author has, so
  // there is no need to open the dialog to see why the card matched.
  const matchedSeries =
    activeSeries.length === 0
      ? []
      : (series ?? [])
          .filter((key) => key && activeSeries.includes(key))
          .map((key) => ({
            key,
            label: seriesLabel(key),
            href: pixivTagUrl(links?.pixiv, seriesTags?.[key]),
          }));
  // Same for the characters: the selected ones this author draws, linked to their pixiv tag
  const matchedCharacters =
    activeCharacters.length === 0
      ? []
      : (characters ?? [])
          .filter((key) => key && activeCharacters.includes(key))
          .map((key) => ({
            key,
            label: characterLabel(key),
            href: pixivTagUrl(links?.pixiv, characterTags?.[key]),
          }));
  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={t("card.openDetails", { name })}
      className={cn(
        "relative cursor-pointer overflow-hidden text-white transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
        isFavorite && "border-yellow-400 ring-1 ring-yellow-400",
      )}
      onClick={(e) => {
        // Clicks on buttons/links, and ones bubbling up from menus portaled
        // out of the card, must not open the dialog
        if (!e.currentTarget.contains(e.target as Node)) return;
        if ((e.target as HTMLElement).closest("a,button")) return;
        onOpen(id);
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(id);
        }
      }}
    >
      <img
        src={banner}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-black/50 to-black/80" />
      <CardContent className="relative flex gap-4 items-center">
        <Avatar className="size-20">
          <AvatarImage src={icon} loading="lazy" />
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <CardTitle className="font-bold text-lg flex flex-wrap items-center gap-1.5">
            {name}
            {isRecommended && (
              <Crown
                className={cn("size-5", FLAG_ICON_CLASS.recommended)}
                aria-label={t("flag.recommended")}
              />
            )}
            {makesScenes && (
              <Clapperboard
                className={cn("size-5", FLAG_ICON_CLASS.scenes)}
                aria-label={t("flag.scenes")}
              />
            )}
          </CardTitle>
          {favorited !== undefined && (
            <span>
              <span className="font-bold">{favorited}</span>{" "}
              {t("card.favorites")}
            </span>
          )}
          {tags.length > 0 && (
            <span className="flex items-center gap-1 text-sm text-white/80">
              {t("card.telegramTags", { tags: tags.join(", ") })}
            </span>
          )}
          {matchedSeries.length > 0 && (
            <span className="mt-1.5 flex flex-wrap gap-1.5">
              {matchedSeries.map(({ key, label, href }) =>
                href ? (
                  <Badge key={key} variant="outline" className={SERIES_BADGE_CLASS} asChild>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t("dialog.seriesOnPixiv", { series: label })}
                    >
                      {label}
                    </a>
                  </Badge>
                ) : (
                  <Badge key={key} variant="outline" className={SERIES_BADGE_CLASS}>
                    {label}
                  </Badge>
                ),
              )}
            </span>
          )}
          {matchedCharacters.length > 0 && (
            <span className="mt-1.5 flex flex-wrap gap-1.5">
              {matchedCharacters.map(({ key, label, href }) =>
                href ? (
                  <Badge key={key} variant="outline" className={SERIES_BADGE_CLASS} asChild>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t("dialog.characterOnPixiv", { character: label })}
                    >
                      {label}
                    </a>
                  </Badge>
                ) : (
                  <Badge key={key} variant="outline" className={SERIES_BADGE_CLASS}>
                    {label}
                  </Badge>
                ),
              )}
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="dark ml-auto"
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? t("card.removeFavoriteAria", { name })
              : t("card.addFavoriteAria", { name })
          }
          title={isFavorite ? t("card.removeFavorite") : t("card.addFavorite")}
          onClick={() => onToggleFavorite(id)}
        >
          <Star className={cn(isFavorite && FLAG_ICON_CLASS.favorites)} />
        </Button>
      </CardContent>
      <CardFooter className="relative flex items-end gap-2 h-full">
        <AuthorLinks
          name={name}
          telegram={telegram}
          links={links}
          inSceneArchive={inSceneArchive}
        />
      </CardFooter>
    </Card>
  );
});
