"use client";

import { ThemeProvider } from "next-themes";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Locale } from "@/i18n/config";
import { locales, defaultLocale, rtlLocales } from "@/i18n/config";
import enMessages from "@/messages/en.json";

type Messages = Record<string, unknown>;

type TranslationContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  isRTL: boolean;
};

const TranslationContext = createContext<TranslationContextType | null>(null);

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
}

function lookup(obj: Messages, path: string): string | undefined {
  let current: unknown = obj;
  for (const key of path.split(".")) {
    if (current && typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

const english = enMessages as Messages;

export function Providers({ children }: { children: ReactNode }) {
  // English is bundled, so the server HTML already contains real text.
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [messages, setMessages] = useState<Messages>(english);

  // Restore the saved language after hydration (browser only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem("locale") as Locale | null;
      if (saved && locales.includes(saved)) {
        setLocaleState(saved);
      }
    } catch {
      /* localStorage unavailable */
    }
  }, []);

  // Load other languages on demand; keep English visible meanwhile.
  useEffect(() => {
    let cancelled = false;

    document.documentElement.lang = locale;
    document.documentElement.dir = rtlLocales.includes(locale) ? "rtl" : "ltr";

    if (locale === defaultLocale) {
      setMessages(english);
      return;
    }

    import(`@/messages/${locale}.json`)
      .then((m) => {
        if (!cancelled) setMessages(m.default as Messages);
      })
      .catch(() => {
        if (!cancelled) setMessages(english);
      });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem("locale", newLocale);
    } catch {
      /* ignore */
    }
  }, []);

  // Selected language -> English -> key (last resort only).
  const t = useCallback(
    (key: string): string =>
      lookup(messages, key) ?? lookup(english, key) ?? key,
    [messages]
  );

  const isRTL = rtlLocales.includes(locale);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <TranslationContext.Provider value={{ locale, setLocale, t, isRTL }}>
        {children}
      </TranslationContext.Provider>
    </ThemeProvider>
  );
}