"use client";

import { useLanguage } from "@/lib/i18n";
import { scrollToTarget } from "@/lib/lenis-store";
import { CONTACT_EMAIL, GITHUB_URL } from "@/data/site";

// 푸터 — 화면 전체 높이(상단 라운드 모서리 유지)의 다크 패널.
// 상단: 대형 섹션 링크 / 중간: Get in touch 연락 블록 / 하단: GitHub + 저작권
// Footer — a full-viewport-height dark panel (rounded top corners kept).
// Top: large section links / middle: the Get-in-touch block / bottom: GitHub + rights
export default function Footer() {
  const { content } = useLanguage();
  const { footer, nav } = content;

  // pt-24 — 좌측 상단 고정 DEVELOPER 로고(차이 블렌드)와 첫 링크 사이 여백 확보
  // pt-24 — breathing room between the fixed top-left DEVELOPER logo and the first link
  return (
    <footer className="theme-surface relative z-20 -mt-8 flex min-h-screen flex-col overflow-hidden rounded-t-card-lg bg-ink px-5 pt-24 pb-6 text-bg [box-shadow:0_-1px_0_var(--ink)] md:px-10">
      {/* 대형 링크 목록 — 호버 시 액센트 색 + 우측으로 살짝 이동 */}
      {/* Large link list — accent color + a slight rightward shift on hover */}
      <div className="flex flex-col border-b border-bg/10 pb-5">
        {nav.map((link) => (
          <a
            key={link.label}
            href={link.href}
            onClick={(event) => {
              // 순간이동 대신 Lenis 이징으로 부드럽게 이동
              // Smooth Lenis-eased travel instead of an instant jump
              event.preventDefault();
              scrollToTarget(link.href);
            }}
            className="group border-b border-bg/10 py-5 last:border-b-0"
          >
            <span className="font-display block text-3xl font-extrabold tracking-tight transition-all duration-300 group-hover:translate-x-3 group-hover:text-accent-bright md:text-5xl">
              {link.label}
            </span>
          </a>
        ))}
      </div>

      {/* Get in touch — 연락 정보 블록 / Get in touch — the contact block */}
      <div className="flex flex-1 flex-col justify-center py-4">
        <p className="text-sm font-medium tracking-[0.18em] uppercase text-bg/50 md:text-base">
          {footer.getInTouch}
        </p>
        {/* 협업 개방 문구 / collaboration line */}
        <p className="mt-2 text-sm leading-relaxed text-bg/70 md:text-base">
          {footer.collab}
        </p>
        {/* 대형 이메일 링크 / large mailto link */}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-display mt-2 inline-block self-start text-xl font-extrabold tracking-tight break-all transition-colors hover:text-accent-bright sm:text-3xl md:text-[2.7vw]"
        >
          {CONTACT_EMAIL}
        </a>
      </div>

      {/* 하단 — 좌: GitHub 링크, 우: 저작권 / Bottom — left: GitHub link, right: rights */}
      <div className="flex flex-col justify-between gap-6 border-t border-bg/10 pt-4 md:flex-row md:items-end">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs tracking-[0.1em] uppercase text-bg/60 transition-colors hover:text-accent-bright"
        >
          GitHub ↗ github.com/sknskin
        </a>
        <p className="text-[11px] tracking-[0.1em] uppercase text-bg/50">
          {footer.rights}
        </p>
      </div>
    </footer>
  );
}
