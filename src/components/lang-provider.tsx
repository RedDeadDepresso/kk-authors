import { LANGS, detectLang, type Lang } from "@/lib/authors";
import { createTranslate, type Translate } from "@/lib/i18n";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "kk-authors-lang";

type LangState = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Translates an interface text into the chosen language. */
  t: Translate;
};

const LangContext = createContext<LangState>({
  lang: "en_us",
  setLang: () => null,
  t: createTranslate("en_us"),
});

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.some((l) => l.code === saved)) return saved as Lang;
  } catch {
    // storage unavailable: fall through to the browser's language
  }
  return detectLang();
}

/** The language of the interface and of the series names. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  // <html lang> follows the choice (screen readers, hyphenation, CJK font selection)
  useEffect(() => {
    document.documentElement.lang =
      LANGS.find((l) => l.code === lang)?.locale ?? "en";
  }, [lang]);

  const value = useMemo<LangState>(
    () => ({
      lang,
      t: createTranslate(lang),
      setLang: (next) => {
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // not persisted, still applied
        }
        setLangState(next);
      },
    }),
    [lang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
