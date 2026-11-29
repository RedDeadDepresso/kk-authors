import { useLang } from "@/components/lang-provider";
import { Download } from "lucide-react";
import { Magnet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DOWNLOAD_BUTTONS,
  FLAG_ICON_CLASS,
  LINK_BUTTONS,
  SCENES_MAGNET_URL,
  TELEGRAM_URL,
  iconFor,
  isValidUrl,
  kknowUrlFor,
  telegramTags,
  type Author,
  type ButtonKey,
  type DownloadKey,
} from "@/lib/authors";
import { useState } from "react";

function LinkButton({
  linkKey,
  href,
  label,
  author,
  telegramQuery,
  title,
  badge,
}: {
  linkKey: ButtonKey;
  href: string;
  label: string;
  author: string;
  telegramQuery?: string;
  title?: string;
  badge?: string; // small marker on the icon, to tell two buttons with the same icon apart
}) {
  const { t } = useLang();
  const [iconFailed, setIconFailed] = useState(false);
  const isMagnet = href.startsWith("magnet:");
  const useLucide = linkKey === "scenes" || iconFailed;

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="relative"
      title={title ?? t("card.linkOn", { author, label })}
    >
      <a
        href={href}
        {...(isMagnet ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        aria-label={t("card.linkOn", { author, label })}
        {...(telegramQuery ? { "data-kkafio-telegram": telegramQuery } : {})}
      >
        {useLucide ? (
          linkKey === "scenes" ? (
            <Magnet className={FLAG_ICON_CLASS.archive} />
          ) : (
            <span className="text-xs font-bold">{label.charAt(0)}</span>
          )
        ) : (
          <img
            src={iconFor(linkKey)}
            alt=""
            loading="lazy"
            className="size-5 rounded-sm"
            onError={() => setIconFailed(true)}
          />
        )}
        {badge && (
          <span className="absolute -top-0.5 -right-0.5 rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
            {badge}
          </span>
        )}
      </a>
    </Button>
  );
}

// Several Telegram tags: one button with a menu, one entry per tag.
function TelegramTagsMenu({ author, tags }: { author: string; tags: string[] }) {
  const { t } = useLang();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          title={t("card.telegramTagsCount", { count: tags.length })}
          aria-label={t("card.telegramTagsAria", { author })}
        >
          <img src={iconFor("telegram")} alt="" className="size-5 rounded-sm" />
          <span className="absolute -top-0.5 -right-0.5 rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
            #{tags.length}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("card.searchOnTelegram")}</DropdownMenuLabel>
        {tags.map((tag) => (
          <DropdownMenuItem key={tag} asChild>
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-kkafio-telegram={tag}
            >
              {tag}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// One Download button. A single host opens its page directly; several hosts
// open a menu (like the Telegram tags), one entry per host.
function DownloadButton({
  author,
  downloads,
}: {
  author: string;
  downloads: { key: DownloadKey; label: string; href: string }[];
}) {
  const { t } = useLang();
  if (downloads.length === 0) return null;

  if (downloads.length === 1) {
    const [{ label, href }] = downloads;
    return (
      <Button
        asChild
        variant="ghost"
        size="icon"
        title={t("card.downloadFrom", { author, label })}
      >
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("card.downloadFrom", { author, label })}
        >
          <Download />
        </a>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          title={t("card.downloadLinks", { count: downloads.length })}
          aria-label={t("card.downloadAuthor", { author })}
        >
          <Download />
          <span className="absolute -top-0.5 -right-0.5 rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
            {downloads.length}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("card.download")}</DropdownMenuLabel>
        {downloads.map(({ key, label, href }) => (
          <DropdownMenuItem key={key} asChild>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <img
                src={iconFor(key)}
                alt=""
                className="size-4 rounded-sm"
                onError={(e) => (e.currentTarget.style.display = "none")}
              />
              {label}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Every link button of an author: sites, KKnow, Telegram (name and tags), scene archive, downloads. */
export function AuthorLinks({
  name,
  telegram,
  links,
  inSceneArchive,
}: Pick<Author, "name" | "telegram" | "links" | "inSceneArchive">) {
  const { t } = useLang();
  const available = LINK_BUTTONS.filter(({ key }) => isValidUrl(links?.[key]));
  const downloads = DOWNLOAD_BUTTONS.flatMap(({ key, label }) => {
    const href = links?.download?.[key];
    return isValidUrl(href) ? [{ key, label, href }] : [];
  });
  const tags = telegramTags(telegram).filter((tag) => tag !== name);
  return (
    <>
      {available.map(({ key, label }) => (
        <LinkButton
          key={key}
          linkKey={key}
          href={links[key]}
          label={label}
          author={name}
        />
      ))}
      <LinkButton
        linkKey="kknow"
        href={kknowUrlFor(name)}
        label="KKnow"
        author={name}
      />
      <LinkButton
        linkKey="telegram"
        href={TELEGRAM_URL}
        label="Telegram"
        author={name}
        telegramQuery={name}
        title={t("card.searchNameOnTelegram", { name })}
      />
      {tags.length === 1 && (
        <LinkButton
          linkKey="telegram"
          href={TELEGRAM_URL}
          label="Telegram"
          author={name}
          telegramQuery={tags[0]}
          title={t("card.searchNameOnTelegram", { name: tags[0] })}
          badge="#"
        />
      )}
      {tags.length > 1 && <TelegramTagsMenu author={name} tags={tags} />}
      {inSceneArchive && (
        <LinkButton
          linkKey="scenes"
          href={SCENES_MAGNET_URL}
          label={t("card.sceneArchive")}
          author={name}
        />
      )}
      <DownloadButton author={name} downloads={downloads} />
    </>
  );
}
