"use client";

import { useEffect, useState } from "react";
import { scrollToTarget } from "@/lib/lenis-store";

// 표시 기준 스크롤 비율 — 뷰포트 높이의 60%를 넘기면 나타난다
// Visibility threshold — appears after scrolling past 60% of the viewport height
const SHOW_RATIO = 0.6;

// 우측 하단 플로팅 최상단 이동 버튼 — 히어로를 지나면 떠오르고, 클릭 시 맨 위로
// Floating scroll-to-top button at the bottom-right — rises after the hero, scrolls to top on click
export default function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // 스크롤 위치에 따라 표시 여부 갱신 (rAF 스로틀)
    // Update visibility from the scroll position (throttled via rAF)
    let ticking = false;
    const handleScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      window.requestAnimationFrame(() => {
        setVisible(window.scrollY > window.innerHeight * SHOW_RATIO);
        ticking = false;
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 맨 위로 스크롤 — 앵커와 동일한 Lenis 이징으로 통일
  // Scroll to top — unified with the same Lenis easing as anchors
  const scrollToTop = () => {
    scrollToTarget(0);
  };

  // 좌측 상단 로고와 동일한 차이 블렌드 — 밝은 배경 위에선 검정, 어두운 배경 위에선 흰색으로 자가 반전
  // Same difference blend as the top-left logo — self-inverts: black over light, white over dark
  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed right-6 bottom-6 z-50 flex h-12 w-12 items-center justify-center rounded-pill bg-white text-black mix-blend-difference transition-all duration-500 hover:scale-110 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <span aria-hidden="true" className="text-lg">
        ↑
      </span>
    </button>
  );
}
