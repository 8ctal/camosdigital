"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Locale core. Spanish is the primary language (served at `/`); English is
 * the secondary surface (served at `/en`). Each route group mounts
 * <LocaleProvider locale=...> in its root layout; components keep their copy
 * in local `{ es, en }` dictionaries and read the active one via useLocale():
 *
 *   const COPY = { es: { title: "..." }, en: { title: "..." } } as const;
 *   const t = COPY[useLocale()];
 *
 * Terminal micro-tokens that read as code (flee-001, v1, SEO/GEO) stay
 * untranslated by design; anything a buyer reads gets both languages.
 */
export type Locale = "es" | "en";

export const LOCALES: readonly Locale[] = ["es", "en"] as const;
export const DEFAULT_LOCALE: Locale = "es";

/** Route prefix for a locale ("" for the default-locale root). */
export function localePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/" : `/${locale}`;
}

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}
