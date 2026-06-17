"use client";

import { useLanguage } from "@/lib/i18n";

// 한/영 전환 토글 — 현재 언어를 강조(액센트)하고, 클릭 시 반대 언어로 전환 (DESIGN_1)
// KO/EN language toggle — highlights the active locale (accent), switches on click (DESIGN_1)
export default function LanguageToggle() {
  const { locale, toggle } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggle}
      className="theme-surface flex items-center gap-2 rounded-pill border border-line bg-panel px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-accent"
      aria-label={locale === "en" ? "Switch to Korean" : "Switch to English"}
    >
      {/* 지구본 아이콘 / globe icon */}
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
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18" />
      </svg>
      {/* EN | KO — 활성 언어 강조 / active locale highlighted */}
      <span className="flex items-center gap-1">
        <span className={locale === "en" ? "text-accent" : "text-ink/40"}>
          EN
        </span>
        <span className="text-ink/30">/</span>
        <span className={locale === "ko" ? "text-accent" : "text-ink/40"}>
          KO
        </span>
      </span>
    </button>
  );
}
