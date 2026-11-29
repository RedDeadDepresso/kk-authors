import type { Author } from "@/lib/authors";

/**
 * Importing favorites from a KKAFIO "Export Favorite Authors" file.
 *
 * The file lists profile links, e.g.
 *   { "format": "kkafio-favorite-authors", "version": 1,
 *     "pixiv":    ["https://www.pixiv.net/users/85712366"],
 *     "pawchive": ["https://pawchive.pw/patreon/user/58585170"] }
 *
 * Links are matched to authors by the account they point at (pixiv user id,
 * pawchive service + id), not by the exact text, so `/users/1`, `/en/users/1`
 * and `member.php?id=1` all find the same author.
 */

/**
 * A favorites file that can't be used. `code` says why, so the page can show the message in
 * its language; `message` is the English text.
 */
export class FavoritesFileError extends Error {
  constructor(
    readonly code: "invalidJson" | "notFavorites",
    message: string,
  ) {
    super(message);
  }
}

/** pixiv user id out of `/users/<id>`, `/en/users/<id>` or `member.php?id=<id>`. */
export function pixivUserId(url: string): string | null {
  const m =
    /^https?:\/\/(?:www\.)?pixiv\.net\/(?:[a-z]{2}(?:-[a-z]+)?\/)?users\/(\d+)/i.exec(url) ??
    /^https?:\/\/(?:www\.)?pixiv\.net\/member\.php\?(?:[^#]*&)?id=(\d+)/i.exec(url);
  return m ? m[1] : null;
}

/** `<service>/<id>` out of `https://pawchive.pw/<service>/user/<id>`. */
export function pawchiveCreatorId(url: string): string | null {
  const m = /^https?:\/\/(?:www\.)?pawchive\.pw\/([^/?#]+)\/user\/([^/?#]+)/i.exec(url);
  return m ? `${m[1].toLowerCase()}/${decodeURIComponent(m[2])}` : null;
}

/** A site-qualified key that is equal for two links to the same account, or null. */
export function linkKey(url: string | undefined): string | null {
  const link = (url ?? "").trim();
  if (!link) return null;
  const pixiv = pixivUserId(link);
  if (pixiv) return `pixiv:${pixiv}`;
  const pawchive = pawchiveCreatorId(link);
  return pawchive ? `pawchive:${pawchive}` : null;
}

/** All links in an export file. Also accepts a plain JSON array of links. */
export function parseFavoritesFile(text: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new FavoritesFileError("invalidJson", "That file is not valid JSON.");
  }

  const strings = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

  if (Array.isArray(data)) return strings(data);
  if (data && typeof data === "object") {
    const { pixiv, pawchive } = data as Record<string, unknown>;
    if (Array.isArray(pixiv) || Array.isArray(pawchive)) {
      return [...strings(pixiv), ...strings(pawchive)];
    }
  }
  throw new FavoritesFileError(
    "notFavorites",
    "That doesn't look like a KKAFIO favorites file (no pixiv or pawchive links).",
  );
}

export interface FavoritesMatch {
  /** Names of the authors whose pixiv or pawchive link is in the file. */
  names: string[];
  /** Links in the file that point at an author in the list. */
  matchedLinks: number;
  /** Links in the file that no author in the list has (or that aren't pixiv/pawchive links). */
  unmatchedLinks: number;
}

export function matchFavorites(authors: Author[], links: string[]): FavoritesMatch {
  const byKey = new Map<string, string[]>();
  for (const author of authors) {
    for (const url of [author.links?.pixiv, author.links?.pawchive]) {
      const key = linkKey(url);
      if (key) byKey.set(key, [...(byKey.get(key) ?? []), author.name]);
    }
  }

  // Each distinct link counts once, whatever its spelling.
  const keys = new Set(links.map((l) => linkKey(l) ?? `?${l}`));
  const names = new Set<string>();
  let matchedLinks = 0;
  for (const key of keys) {
    const hit = byKey.get(key);
    if (hit) {
      matchedLinks++;
      hit.forEach((n) => names.add(n));
    }
  }
  return { names: [...names], matchedLinks, unmatchedLinks: keys.size - matchedLinks };
}
