"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-constants";

// 라이트/다크 테마 상태를 전역으로 제공하는 컨텍스트
// Context that provides the light/dark theme state app-wide
export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// 초기 테마 결정 — layout의 no-flash 스크립트가 html에 심어둔 값을 읽는다
// Resolve the initial theme — reads the value the no-flash script in layout set on <html>
function readInitialTheme(): Theme {
  if (typeof document === "undefined") {
    return "light";
  }
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);

  // 테마 적용 — html 속성을 "동기적으로" 먼저 갱신.
  // (자식 컴포넌트의 이펙트가 부모 이펙트보다 먼저 실행되므로, 속성을 이펙트에서 쓰면
  //  자식이 이전 테마의 CSS 변수를 읽는 레이스가 생긴다 — 밴드 색 채움 버그의 원인)
  // Apply the theme — write the html attribute SYNCHRONOUSLY first.
  // (Child effects run before parent effects, so writing the attribute in an effect
  //  lets children read the previous theme's CSS variables — the band-fill color bug)
  const setTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    setThemeState(next);
  }, []);

  // localStorage 동기화 / sync localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // localStorage 접근 불가(사생활 보호 모드 등) — 저장 없이 동작 지속
      // localStorage unavailable (private mode, etc.) — keep working without persistence
    }
  }, [theme]);

  // light ↔ dark 토글 / Toggle between light and dark
  const toggle = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 테마 컨텍스트 접근 훅 — Provider 밖에서 사용 시 명시적 에러
// Hook to access the theme context — throws clearly if used outside the provider
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
