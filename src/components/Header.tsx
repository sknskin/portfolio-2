"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-store";
import { BRAND } from "@/data/site";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

// 고정 헤더 — 그라데이션 워드마크 + 테마/언어 토글 + "Menu/Close" 토글 버튼 (DESIGN_1)
// 메뉴 클릭 시 풀스크린 커튼 오버레이가 위에서 내려오며 서비스 메뉴를 대형 타이포로 펼친다.
// 열려 있는 동안 페이지 스크롤(Lenis)은 정지. 토글/빈 영역 클릭/ESC로 닫힌다.
// Fixed header — gradient wordmark + theme/language toggles + "Menu/Close" button (DESIGN_1)
// The menu opens a fullscreen curtain overlay sliding down with the service menu in large
// typography. Page scroll (Lenis) pauses while open. Closes via toggle, empty-area click, or ESC.
export default function Header() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { content } = useLanguage();

  useEffect(() => {
    const panel = panelRef.current;
    // 표시 전용 항목이라 a 대신 data-menu-item 셀렉터로 수집
    // Display-only items — collected via data-menu-item instead of anchors
    const links = panel?.querySelectorAll("[data-menu-item]");
    const rows = panel?.querySelectorAll("[data-menu-row]");
    if (!panel || !links || !rows) {
      return;
    }

    if (open) {
      // 메뉴가 열린 동안 페이지 스크롤 정지 / pause page scroll while the menu is open
      getLenis()?.stop();
      // 커튼 — 위에서 아래로 클립 패스가 열리며 등장 + 항목이 마스크 안에서 순차 상승
      // Curtain — the clip-path opens top-to-bottom + items rise staggered inside their masks
      gsap.set(panel, { display: "flex" });
      gsap.fromTo(
        panel,
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: "expo.inOut" },
      );
      gsap.fromTo(
        links,
        { yPercent: 120 },
        {
          yPercent: 0,
          duration: 0.8,
          stagger: 0.06,
          delay: 0.3,
          ease: "power4.out",
        },
      );
      // 구분선은 좌→우로 그려진다 / divider rules draw left-to-right
      gsap.fromTo(
        rows,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: "left center",
          duration: 0.9,
          stagger: 0.06,
          delay: 0.4,
          ease: "expo.out",
        },
      );
    } else {
      // 커튼이 다시 위로 접히며 닫힘 + 스크롤 재개
      // The curtain folds back upward + scroll resumes
      getLenis()?.start();
      gsap.to(panel, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.55,
        ease: "expo.inOut",
        onComplete: () => gsap.set(panel, { display: "none" }),
      });
    }
  }, [open]);

  // ESC로 닫기 / close on ESC
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  // 언마운트 시 스크롤 복구 보장 / guarantee scroll restoration on unmount
  useEffect(() => {
    return () => {
      getLenis()?.start();
    };
  }, []);

  return (
    <>
      {/* 좌측 브랜드 워드마크 — 헤더(자체 스태킹 컨텍스트) 밖의 독립 fixed 요소.
          차이 블렌드가 페이지 배경과 직접 합성되어 밝은 배경 위에선 검정,
          어두운 배경 위에선 흰색으로 스크롤 내내 자동 반전 (DESIGN_3 방식) */}
      {/* Left brand wordmark — its own fixed element OUTSIDE the header (which forms a
          stacking context that would isolate the blend). The difference blend composites
          directly with the page, flipping black over light / white over dark while
          scrolling (DESIGN_3 approach) */}
      <Link
        href="/"
        className="fixed top-5 left-5 z-[60] font-display text-2xl font-extrabold tracking-tight text-white mix-blend-difference md:left-8"
      >
        {BRAND}
      </Link>

    <header className="fixed top-0 left-0 z-50 flex w-full items-center justify-end px-5 py-5 md:px-8">
      {/* 우측 액션 — 테마 토글 + 한/영 토글 + Menu 토글 */}
      {/* Right actions — theme toggle + KO/EN toggle + Menu toggle */}
      <div className="relative z-50 flex items-center gap-3">
        <ThemeToggle />
        <div className="hidden sm:block">
          <LanguageToggle />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="theme-surface flex items-center gap-3 rounded-pill bg-ink px-5 py-3 text-sm font-medium text-bg"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span className="relative inline-flex h-5 w-12 justify-center overflow-hidden">
            {/* Menu/Close 라벨이 위아래로 교체되는 효과 */}
            {/* Menu/Close labels swap vertically */}
            <span
              className="absolute transition-transform duration-300"
              style={{ transform: open ? "translateY(-150%)" : "translateY(0)" }}
            >
              Menu
            </span>
            <span
              className="absolute transition-transform duration-300"
              style={{ transform: open ? "translateY(0)" : "translateY(150%)" }}
            >
              Close
            </span>
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-bg/20">
            <span className="text-xs">{open ? "×" : "•"}</span>
          </span>
        </button>
      </div>

      {/* 풀스크린 커튼 메뉴 — 대형 타이포 서비스 메뉴 미리보기 (표시 전용) */}
      {/* Fullscreen curtain menu — large-typography service-menu preview (display only) */}
      <div
        ref={panelRef}
        onClick={() => setOpen(false)}
        className="theme-surface fixed inset-0 z-40 hidden flex-col justify-center bg-ink px-6 md:px-16"
        style={{ display: "none", clipPath: "inset(0 0 100% 0)" }}
      >
        <p className="text-[11px] font-medium tracking-[0.32em] uppercase text-bg/40">
          Service Menu
        </p>
        <nav
          className="mt-5 flex flex-col"
          onClick={(event) => event.stopPropagation()}
        >
          {content.menu.map((label, index) => (
            <div key={label} className="group/menu relative">
              {/* 마스크 안에서 항목이 상승 등장 / item rises into view inside its mask */}
              <div className="overflow-hidden">
                {/* 호버 효과와 일치하는 포인터 커서 + 드래그 선택 방지 */}
                {/* pointer cursor matching the hover effect + selection disabled */}
                <span
                  data-menu-item
                  className="font-display flex cursor-pointer items-baseline gap-5 py-2.5 text-3xl font-extrabold tracking-tight text-bg select-none md:gap-8 md:py-3 md:text-[3.2vw]"
                >
                  <span className="w-7 shrink-0 text-xs font-medium text-bg/35 tabular-nums md:text-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="transition-all duration-300 group-hover/menu:translate-x-3 group-hover/menu:text-accent-bright">
                    {label}
                  </span>
                </span>
              </div>
              {/* 좌→우로 그려지는 구분선 / divider rule drawn left-to-right */}
              <span
                data-menu-row
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-full bg-bg/12"
              />
            </div>
          ))}
        </nav>
        {/* 모바일에서 메뉴 안에도 한/영 토글 노출 */}
        {/* Show the KO/EN toggle inside the menu on mobile */}
        <div
          className="mt-8 sm:hidden"
          onClick={(event) => event.stopPropagation()}
        >
          <LanguageToggle />
        </div>
      </div>
    </header>
    </>
  );
}
