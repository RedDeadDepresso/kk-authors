import { cn } from "@/lib/utils";
import { useLang } from "@/components/lang-provider";
import { AuthorLinks } from "@/components/author-links";
import { Clapperboard, Crown, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import { FLAG_ICON_CLASS, telegramTags, type Author } from "@/lib/authors";
import { memo } from "react";

// Memoized so unchanged cards don't re-render; banner is a real lazy <img>
export const AuthorCard = memo(function AuthorCard({
  name,
  isRecommended,
  favorited,
  telegram,
  icon,
  banner,
  links,
  makesScenes,
  inSceneArchive,
  isFavorite,
  onToggleFavorite,
  onOpen,
}: {
  isFavorite: boolean;
  onToggleFavorite: (name: string) => void;
  /** Called with the author's name when the card is clicked. */
  onOpen: (name: string) => void;
} & Pick<
  Author,
  | "name"
  | "isRecommended"
  | "favorited"
  | "telegram"
  | "icon"
  | "banner"
  | "links"
  | "makesScenes"
  | "inSceneArchive"
>) {
  const { t } = useLang();
  const tags = telegramTags(telegram).filter((tag) => tag !== name);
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
        onOpen(name);
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(name);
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
          onClick={() => onToggleFavorite(name)}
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
