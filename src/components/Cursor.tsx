"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

// 인터랙티브 요소 위에서 커서가 커지는 배율 / cursor scale-up factor over interactive elements
const HOVER_SCALE = 2.6;

// 추적 이징 시간(초) / follow easing duration (seconds)
const FOLLOW_DURATION = 0.5;

// 마우스를 따라다니는 커스텀 커서 — 이벤트 위임 방식이라 동적 DOM에도 동작 (DESIGN_4)
// Custom cursor that follows the mouse — event delegation, works with dynamic DOM (DESIGN_4)
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) {
      return;
    }

    // quickTo로 부드러운 위치 추적 생성
    // Create smooth position tracking via quickTo
    const xTo = gsap.quickTo(dot, "x", {
      duration: FOLLOW_DURATION,
      ease: "power3",
    });
    const yTo = gsap.quickTo(dot, "y", {
      duration: FOLLOW_DURATION,
      ease: "power3",
    });

    const handleMove = (event: MouseEvent) => {
      xTo(event.clientX);
      yTo(event.clientY);
    };

    // 위임된 호버 감지 — a/button/[data-cursor] 진입 시 확대, 이탈 시 복귀
    // Delegated hover detection — grow on entering a/button/[data-cursor], shrink on leave
    const handleOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("a, button, [data-cursor='hover']")) {
        gsap.to(dot, { scale: HOVER_SCALE, duration: 0.3, ease: "power3" });
      }
    };
    const handleOut = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("a, button, [data-cursor='hover']")) {
        gsap.to(dot, { scale: 1, duration: 0.3, ease: "power3" });
      }
    };

    window.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    document.addEventListener("mouseout", handleOut);

    // 정리 — 모든 리스너 해제
    // Cleanup — remove all listeners
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseout", handleOut);
    };
  }, []);

  return <div ref={dotRef} className="cursor-dot" aria-hidden="true" />;
}
