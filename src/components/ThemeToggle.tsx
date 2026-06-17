"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@/lib/theme";

// 구독할 외부 변화가 없으므로 빈 구독 함수 사용 (마운트 감지 전용)
// Empty subscribe function — there is no external change to track (mount detection only)
const emptySubscribe = () => () => {};

// 라이트/다크 테마 토글 — 해/달 아이콘이 전환되는 알약 버튼
// 저장된 테마는 클라이언트에서만 알 수 있어, 마운트 후에 실제 아이콘을 반영해
// 서버 HTML과의 하이드레이션 불일치를 방지한다
// Light/dark theme toggle — pill button with a swapping sun/moon icon
// The saved theme is only known on the client, so the real icon is applied
// after mount to avoid a hydration mismatch with the server HTML
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  // 서버 스냅샷은 false, 클라이언트는 true — 하이드레이션 안전한 마운트 감지
  // Server snapshot is false, client is true — hydration-safe mount detection
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // 마운트 전에는 서버와 동일한 기본(라이트) 아이콘을 유지
  // Before mount, keep the same default (light) icon as the server
  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      className="theme-surface flex h-[42px] w-[42px] items-center justify-center rounded-pill border border-line bg-panel text-ink transition-colors hover:border-accent"
      aria-label="Toggle color theme"
    >
      {isDark ? (
        // 해 아이콘 — 라이트 모드로 전환 / sun icon — switch to light mode
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        // 달 아이콘 — 다크 모드로 전환 / moon icon — switch to dark mode
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
