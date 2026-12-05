export interface DownloadLinks {
  mega: string;
  drive: string;
  buzzheavier: string;
  fileditch: string;
}

export interface Links {
  pixiv: string;
  download: DownloadLinks;
  pawchive: string;
  bepis: string;
  koikatsucards: string;
}

export interface Author {
  /** Stays the same from run to run, so it identifies the author (favorites are saved by it). */
  id: number;
  name: string;
  aliases: string[];
  series: string[];
  /**
   * The pixiv tag the author's works carry for a series (key: the name in `series`). It can
   * differ from the series name; only series found in the author's pixiv tags are listed.
   */
  seriesTags?: Record<string, string>;
  /**
   * Characters found in the author's pixiv tags, named as in characters.json. Omitted when
   * there are none.
   */
  characters?: string[];
  /** The pixiv tag the author's works carry for a character (key: the name in `characters`). */
  characterTags?: Record<string, string>;
  isRecommended: boolean;
  makesScenes: boolean;
  inSceneArchive: boolean;
  favorited: number;
  telegram: string[];
  icon: string;
  banner: string;
  links: Links;
}

export type SortOption = "name" | "-name" | "favorited" | "-favorited";

export const AUTHORS_URL =
  "https://reddeaddepresso.github.io/kk-author-scraper/indices/author_detailed.json";

export const SERIES_URL =
  "https://reddeaddepresso.github.io/kk-author-scraper/indices/series.json";

export const CHARACTERS_URL =
  "https://reddeaddepresso.github.io/kk-author-scraper/indices/characters.json";

/** Language codes of series.json (the ones AGV uses). */
export type Lang = "en_us" | "ja_jp" | "zh_cn" | "zh_tw" | "ko_kr" | "ru_ru";

/**
 * `seriesNames` tells whether series.json (AGV) has series names in the language. Without
 * them (Korean, Russian) series are shown in English.
 */
export const LANGS: {
  code: Lang;
  label: string;
  locale: string;
  seriesNames: boolean;
}[] = [
  { code: "en_us", label: "English", locale: "en", seriesNames: true },
  { code: "ja_jp", label: "日本語", locale: "ja", seriesNames: true },
  { code: "zh_cn", label: "简体中文", locale: "zh-CN", seriesNames: true },
  { code: "zh_tw", label: "繁體中文", locale: "zh-TW", seriesNames: true },
  { code: "ko_kr", label: "한국어", locale: "ko", seriesNames: false },
  { code: "ru_ru", label: "Русский", locale: "ru", seriesNames: false },
];

/** The language for a visitor who has not chosen one: the browser's, when the site has it. */
export function detectLang(): Lang {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const t = tag.toLowerCase();
    if (t.startsWith("ja")) return "ja_jp";
    if (t.startsWith("zh")) {
      return /tw|hk|mo|hant/.test(t) ? "zh_tw" : "zh_cn";
    }
    if (t.startsWith("ko")) return "ko_kr";
    if (t.startsWith("ru")) return "ru_ru";
    if (t.startsWith("en")) return "en_us";
  }
  return "en_us";
}

/**
 * The name to show for a series: its name in `lang`, else in English, else the name that
 * authors.json uses (which is also what the filter selects by).
 */
export function seriesLabel(
  info: SeriesInfo | undefined,
  name: string,
  lang: Lang,
): string {
  return info?.names?.[lang] || info?.names?.en_us || name;
}

/** One entry of series.json: a series name (as used in `Author.series`) and what else it is called. */
export interface SeriesInfo {
  name: string;
  /** The series name by language code; only the languages it has a name in. */
  names: Partial<Record<Lang, string>>;
  /** Other names that mean it, already normalized with normalizeSearch. */
  aliases: string[];
}

/** One entry of characters.json: a character (as named in `Author.characters`) and what else it is called. */
export interface CharacterInfo {
  name: string;
  /** The character's name by language code; only the languages it has a name in. */
  names: Partial<Record<Lang, string>>;
  /** Its series, as named in `Author.series`. */
  series?: string;
  /** Other names that mean it, already normalized with normalizeSearch. */
  aliases: string[];
}

/**
 * The name to show for a character: its name in `lang`, else in English, else the name that
 * authors.json uses (which is also what the filter selects by).
 */
export function characterLabel(
  info: CharacterInfo | undefined,
  name: string,
  lang: Lang,
): string {
  return info?.names?.[lang] || info?.names?.en_us || name;
}

/**
 * Lowercases and drops everything but letters and digits, full-width letters counted as
 * ASCII. The scraper normalizes the series aliases the same way (normName in pawchive.go),
 * so "blue archive", "Blue-Archive" and "ｂｌｕｅ archive" all find the same series.
 */
export function normalizeSearch(text: string): string {
  let out = "";
  for (let ch of text) {
    const code = ch.codePointAt(0)!;
    if (code >= 0xff01 && code <= 0xff5e) ch = String.fromCodePoint(code - 0xfee0);
    ch = ch.toLowerCase();
    if (/^[\p{L}\p{N}]$/u.test(ch)) out += ch;
  }
  return out;
}

/** The pixiv tag every character card of Koikatsu carries; always part of the pixiv search. */
export const PIXIV_BASE_TAG = "キャラ配布(コイカツ)";

/**
 * The pixiv artwork search (tag mode, all-ages) for the given tags. Pixiv separates several
 * tags in the query with a space, which means all of them have to match.
 */
export function pixivSearchUrl(tags: string[]): string {
  const query = encodeURIComponent([...tags, PIXIV_BASE_TAG].join(" "));
  return `https://www.pixiv.net/search?q=${query}&s_mode=tag&type=artwork&r=1`;
}

export const PAGE_SIZE = 60;

/**
 * The page of an author's pixiv works tagged `tag`: <pixiv author url>/illustrations/<tag>.
 * The author url is rebuilt from the account id so forms like /en/users/<id> or
 * member.php?id=<id> work too. Returns undefined without a usable pixiv link or tag.
 */
export function pixivTagUrl(
  pixivUrl: string | undefined,
  tag: string | undefined,
): string | undefined {
  if (!isValidUrl(pixivUrl) || !tag?.trim()) return undefined;
  const id =
    /\/users\/(\d+)/.exec(pixivUrl)?.[1] ??
    /[?&]id=(\d+)/.exec(pixivUrl)?.[1];
  if (!id) return undefined;
  return `https://www.pixiv.net/users/${id}/illustrations/${encodeURIComponent(tag.trim())}`;
}

export type LinkKey = Exclude<keyof Links, "download">;
export type DownloadKey = keyof DownloadLinks;
/** Anything the "Has link / Has download" filters can select. */
export type FilterKey = LinkKey | DownloadKey;
export type ButtonKey = LinkKey | "kknow" | "telegram" | "scenes";

// Icon files live in public/icons/<key>.png
export const LINK_BUTTONS: { key: LinkKey; label: string }[] = [
  { key: "pixiv", label: "Pixiv" },
  { key: "koikatsucards", label: "KoikatsuCards" },
  { key: "bepis", label: "Bepis" },
  { key: "pawchive", label: "Pawchive" },
];

// Download hosts, in display order
export const DOWNLOAD_BUTTONS: { key: DownloadKey; label: string }[] = [
  { key: "mega", label: "Mega" },
  { key: "drive", label: "Google Drive" },
  { key: "buzzheavier", label: "Buzzheavier" },
  { key: "fileditch", label: "Fileditch" },
];

const DOWNLOAD_KEYS = new Set<string>(DOWNLOAD_BUTTONS.map((d) => d.key));

export function isValidUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/** Whether the author has a valid link (or download host link) for `key`. */
export function hasLink(author: Author, key: FilterKey): boolean {
  return DOWNLOAD_KEYS.has(key)
    ? isValidUrl(author.links?.download?.[key as DownloadKey])
    : isValidUrl(author.links?.[key as LinkKey]);
}

// kknow.cc is a XenForo forum. /search/<id>/ URLs are one-off results that the
// server generates after a search is submitted, so they can't be built by hand.
// /search/search/ is the endpoint that actually runs a new search from a URL.
const KKNOW_SEARCH_URL = "https://kknow.cc/search/search/";

// Always available: search KKnow for the author's name, newest first
export function kknowUrlFor(name: string): string {
  return `${KKNOW_SEARCH_URL}?keywords=${encodeURIComponent(name)}&order=date`;
}

// Telegram Web can't be searched through a URL. The button opens Telegram Web and
// carries the author name in data-kkafio-telegram: the KKAFIO Link Collector
// extension picks that up on click and types the name into Telegram's search box.
// Without the extension it just opens Telegram Web.
export const TELEGRAM_URL = "https://web.telegram.org/k/";

// Normalizes the optional `telegram` field: trimmed, non-empty, unique tags.
export function telegramTags(value: string[]): string[] {
  return [...new Set((value ?? []).map((t) => t.trim()).filter(Boolean))];
}

// Pepper's Scene Archive torrent, shown for authors with inSceneArchive = true
export const SCENES_MAGNET_URL =
  "magnet:?xt=urn:btih:9c8e8b96c3c55322b15310f37dd80cb40f5d274d&dn=Pepper%27s_Scene_Archive&xl=793193494300";

export function iconFor(key: ButtonKey | DownloadKey): string {
  return `${import.meta.env.BASE_URL}icons/${key}.png`;
}

/** Tailwind color classes for the flag icons, shared by the filters and the author cards. */
export const FLAG_ICON_CLASS = {
  favorites: "text-yellow-400 fill-yellow-400",
  recommended: "text-amber-500 fill-amber-500",
  scenes: "text-purple-300",
  archive: "",
  telegram: "text-sky-500",
} as const;