"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { BRAND } from "@/data/site";
import { useLanguage } from "@/lib/i18n";

// 워드마크와 헤딩이 공유하는 좌측 이동량(이 값으로 우측 잘림 정도가 결정됨)
// "DEVELOPER"(9글자)가 네 번째 글자 "E"의 중간을 살짝 지난 지점에서 잘리도록 15vw로 조정.
// (ELDO가 "O"에서 잘리던 효과를 DEVE|LOPER 로 재현)
// Shared left shift for the wordmark and heading (this value controls how much the right side is clipped).
// Tuned to 15vw so "DEVELOPER" (9 letters) clips just past the midpoint of the 4th letter "E"
// — reproducing ELDO's "O" clip as DEVE|LOPER.
const MARK_SHIFT = "15vw";

// 풀스크린 히어로 (DESIGN_1) — 33vw 워드마크를 우측으로 밀어 네 번째 "E"가 절반 이상 보인 채 잘리고,
// 헤딩은 워드마크 시작점에 정렬, SCROLL은 최좌측 / Portfolio 시그니처는 우측.
// 하단에는 인디고 톤 분위기를 유지해 디자인 소스의 무드를 따른다.
// Fullscreen hero (DESIGN_1) — the 33vw wordmark is pushed right so the 4th "E" clips past halfway;
// the heading aligns to the wordmark's start, SCROLL sits far-left, the "Portfolio" signature right.
// The indigo-toned mood underneath follows the design source.
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { content, locale } = useLanguage();

  useGSAP(
    () => {
      // 진입 타임라인 — 부드러운 expo 이징
      // Entrance timeline — smooth expo easing
      const intro = gsap.timeline({
        defaults: { ease: "expo.out", duration: 1.4 },
      });
      intro
        .from(".hero-mark-inner", { yPercent: 115 })
        .from(".hero-line > span", { yPercent: 110, duration: 1.1 }, "-=1.1")
        .from(
          [".hero-scroll", ".hero-greta"],
          { opacity: 0, duration: 0.8, stagger: 0.1 },
          "-=0.7",
        );

      // 스크롤 패럴랙스 — scrub 1.2로 완만히 따라붙는다
      // Scroll parallax — scrub 1.2 eases behind the scroll
      gsap.to(".hero-mark", {
        yPercent: -14,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
        },
      });

      ScrollTrigger.refresh();
    },
    // 언어 전환 시 텍스트가 바뀌므로 애니메이션 재초기화
    // Re-initialize animations on locale change (text content changes)
    { scope: root, dependencies: [locale], revertOnUpdate: true },
  );

  return (
    <section
      id="top"
      ref={root}
      className="relative flex min-h-[calc(100svh+2rem)] flex-col justify-center overflow-hidden px-5 pt-28 md:px-8"
      style={{ ["--mark-shift" as string]: MARK_SHIFT } as React.CSSProperties}
    >
      <h1 className="sr-only">
        {BRAND} — {content.hero.heading}
      </h1>

      {/*
        거대 워드마크 — 크기는 33vw로 유지하고 좌측 여백(--mark-shift)으로 오른쪽으로 밀어
        우측 "O"가 화면 밖으로 잘리게 한다. -mr로 우측 패딩을 상쇄해 화면 끝까지 블리드.
        Giant wordmark — kept at 33vw and pushed right via --mark-shift so the "O" is clipped off-screen.
        Negative right margin cancels the padding so it bleeds to the true viewport edge.
      */}
      <div
        aria-hidden="true"
        className="hero-mark relative z-10 -mr-5 overflow-hidden md:-mr-8"
      >
        <div
          className="hero-mark-inner font-display inline-block text-[33vw] leading-[0.8] font-bold tracking-tight whitespace-nowrap md:text-[33vw]"
          style={{ marginLeft: "var(--mark-shift)" }}
        >
          <span className="eldo-gradient-text">{BRAND}</span>
        </div>
      </div>

      {/*
        하단 — SCROLL(최좌측) / by GRETA(파란 영역 바로 아래, 위) + 헤딩(아래).
        정렬 기준은 박스가 아닌 "E"의 실제 글자(잉크) 시작점: --mark-shift 에 좌측 베어링(≈2.5vw) 보정.
        Bottom — SCROLL (far-left) / by GRETA (right below the blue area, above) + heading (below).
        Aligned to the "E" glyph (ink) start, not the box: --mark-shift plus the left side-bearing (≈2.5vw).
      */}
      <div className="relative z-10 mt-1">
        {/* 스크롤 인디케이터 — 마우스 아이콘 + 흐르는 점 (DESIGN_6) */}
        {/* Scroll indicator — mouse icon + flowing dot (DESIGN_6) */}
        <span className="hero-scroll absolute bottom-0 left-0 flex flex-col items-start gap-3 text-ink/50">
          <svg
            width="16"
            height="26"
            viewBox="0 0 16 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="0.75"
              y="0.75"
              width="14.5"
              height="24.5"
              rx="7.25"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.55"
            />
            <circle cx="8" cy="7.5" r="1.5" fill="currentColor">
              <animate
                attributeName="cy"
                values="7.5;16;7.5"
                dur="1.8s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="1;0.15;1"
                dur="1.8s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
          <span className="text-sm tracking-widest uppercase">Scroll</span>
        </span>
        <div style={{ marginLeft: "calc(var(--mark-shift) + 2.5vw)" }}>
          <p className="hero-greta mb-2 text-sm font-medium tracking-widest text-ink/50">
            {content.hero.signature}
          </p>
          {/* 헤딩만 좌측으로 3px 미세 이동 (by GRETA 글자와 시각 정렬 보정) */}
          {/* Nudge only the heading 3px to the left (visual alignment with the "by GRETA" glyph) */}
          <p
            className="hero-line overflow-hidden"
            style={{ marginLeft: "-3px" }}
          >
            <span className="font-display inline-block text-2xl font-bold md:text-4xl">
              {content.hero.heading}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
