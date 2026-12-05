import { cn } from "@/lib/utils";
import { useLang } from "@/components/lang-provider";
import { AuthorLinks } from "@/components/author-links";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FLAG_ICON_CLASS,
  pixivTagUrl,
  telegramTags,
  type Author,
} from "@/lib/authors";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Crown,
  Send,
  Star,
} from "lucide-react";
import { useEffect } from "react";

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      el.isContentEditable)
  );
}

/**
 * Details of one author, with previous/next buttons (and A/D or arrow keys) to move
 * through the authors that pass the active filters. Wraps around at both ends.
 */
export function AuthorDialog({
  author,
  position,
  total,
  onPrev,
  onNext,
  onClose,
  isFavorite,
  onToggleFavorite,
  seriesLabel,
  characterLabel,
}: {
  author: Author | null;
  /** 1-based position among the filtered authors; null if the author no longer matches. */
  position: number | null;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  seriesLabel: (series: string) => string;
  characterLabel: (character: string) => string;
}) {
  const { t } = useLang();
  const open = author !== null;

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (isTyping(e.target)) return;
      // an open dropdown menu owns the arrow keys
      if (document.querySelector('[role="menu"]')) return;
      // `code` keeps A/D working on non-Latin keyboard layouts
      if (e.key === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        onNext();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onPrev, onNext]);

  const canNavigate = total > 1;
  const name = author?.name ?? "";
  const aliases = (author?.aliases ?? []).filter(Boolean);
  // each series with its label and, when pixiv has a tag for it, the link to that tag
  const seriesItems = (author?.series ?? []).filter(Boolean).map((key) => ({
    key,
    label: seriesLabel(key),
    href: pixivTagUrl(author?.links?.pixiv, author?.seriesTags?.[key]),
  }));
  const characterItems = (author?.characters ?? []).filter(Boolean).map((key) => ({
    key,
    label: characterLabel(key),
    href: pixivTagUrl(author?.links?.pixiv, author?.characterTags?.[key]),
  }));
  const tags = author ? telegramTags(author.telegram) : [];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        {author && (
          <>
            <div className="relative shrink-0 text-white">
              <img
                key={author.banner}
                src={author.banner}
                alt=""
                decoding="async"
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-b from-black/50 to-black/80" />
              <div className="relative flex items-center gap-4 p-6 pr-14">
                <Avatar className="size-24 shrink-0">
                  <AvatarImage src={author.icon} />
                  <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex flex-col gap-1">
                  <DialogTitle className="flex flex-wrap items-center gap-2 text-2xl font-bold">
                    {name}
                    {author.isRecommended && (
                      <Crown
                        className={cn("size-5", FLAG_ICON_CLASS.recommended)}
                        aria-label={t("flag.recommended")}
                      />
                    )}
                    {author.makesScenes && (
                      <Clapperboard
                        className={cn("size-5", FLAG_ICON_CLASS.scenes)}
                        aria-label={t("flag.scenes")}
                      />
                    )}
                    {author.inSceneArchive && (
                      <Archive
                        className="size-5"
                        aria-label={t("flag.archive")}
                      />
                    )}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    {t("dialog.description", { name })}
                  </DialogDescription>
                  {author.favorited !== undefined && (
                    <span>
                      <span className="font-bold">{author.favorited}</span>{" "}
                      {t("card.favorites")}
                    </span>
                  )}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="dark ml-auto shrink-0"
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite
                      ? t("card.removeFavoriteAria", { name })
                      : t("card.addFavoriteAria", { name })
                  }
                  title={
                    isFavorite ? t("card.removeFavorite") : t("card.addFavorite")
                  }
                  onClick={() => onToggleFavorite(author.id)}
                >
                  <Star className={cn(isFavorite && FLAG_ICON_CLASS.favorites)} />
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {aliases.length > 0 && (
                <section className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    {t("dialog.aliases")}
                  </h3>
                  <p>{aliases.join(", ")}</p>
                </section>
              )}

              {tags.length > 0 && (
                <section className="space-y-1.5">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                    <Send className={cn("size-3.5", FLAG_ICON_CLASS.telegram)} />
                    Telegram
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              {seriesItems.length > 0 && (
                <section className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    {t("dialog.series")} ({seriesItems.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {seriesItems.map(({ key, label, href }) =>
                      href ? (
                        <Badge key={key} variant="secondary" asChild>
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
                        <Badge key={key} variant="secondary">
                          {label}
                        </Badge>
                      ),
                    )}
                  </div>
                </section>
              )}

              {characterItems.length > 0 && (
                <section className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    {t("dialog.characters")} ({characterItems.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {characterItems.map(({ key, label, href }) =>
                      href ? (
                        <Badge key={key} variant="secondary" asChild>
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
                        <Badge key={key} variant="secondary">
                          {label}
                        </Badge>
                      ),
                    )}
                  </div>
                </section>
              )}

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-muted-foreground">
                  {t("dialog.links")}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <AuthorLinks
                    name={name}
                    telegram={author.telegram}
                    links={author.links}
                    inSceneArchive={author.inSceneArchive}
                  />
                </div>
              </section>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2 border-t p-3">
              <Button
                type="button"
                variant="outline"
                onClick={onPrev}
                disabled={!canNavigate}
                aria-label={t("dialog.prev")}
                title={`${t("dialog.prev")} (A / ←)`}
              >
                <ChevronLeft />
                <span className="hidden sm:inline">{t("dialog.prev")}</span>
              </Button>
              <div className="flex flex-col items-center text-center text-sm">
                {position !== null && (
                  <span className="font-medium">
                    {t("dialog.position", { current: position, total })}
                  </span>
                )}
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {t("dialog.hint")}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={onNext}
                disabled={!canNavigate}
                aria-label={t("dialog.next")}
                title={`${t("dialog.next")} (D / →)`}
              >
                <span className="hidden sm:inline">{t("dialog.next")}</span>
                <ChevronRight />
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
