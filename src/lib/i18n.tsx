"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { CONTENT, type Locale, type SiteContent } from "@/data/site";

// 한/영 언어 상태와 해당 언어의 콘텐츠를 전역으로 제공하는 컨텍스트
// Context that provides the KO/EN language state and the matching content tree app-wide
interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggle: () => void;
  content: SiteContent;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// 기본 언어 — 한국어 / Default locale — Korean
const DEFAULT_LOCALE: Locale = "ko";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  // html lang을 현재 언어와 동기화 — 한국어 어절 단위 줄바꿈(:lang(ko) CSS)과 접근성에 필요
  // Sync html lang with the active locale — needed for Korean word-unit
  // line breaking (:lang(ko) CSS) and accessibility
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // en ↔ ko 토글 / Toggle between en and ko
  const toggle = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "ko" : "en"));
  }, []);

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, toggle, content: CONTENT[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// 언어 컨텍스트 접근 훅 — Provider 밖에서 사용 시 명시적 에러
// Hook to access the language context — throws clearly if used outside the provider
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
