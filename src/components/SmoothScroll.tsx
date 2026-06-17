"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis-store";

// Lenis 부드러운 스크롤을 GSAP ScrollTrigger와 동기화하고
// 우측 커스텀 진행 바를 갱신하는 프로바이더 컴포넌트 (DESIGN_1)
// Provider that syncs Lenis smooth scroll with GSAP ScrollTrigger
// and updates the custom progress bar on the right (DESIGN_1)
interface SmoothScrollProps {
  children: React.ReactNode;
}

// GSAP ticker 시간 단위(초 → 밀리초) 변환 상수
// Conversion constant for GSAP ticker time (seconds → milliseconds)
const SECONDS_TO_MS = 1000;

// thumb 최소 높이(px) — 콘텐츠가 매우 길어도 너무 작아지지 않도록
// Minimum thumb height (px) — keeps it from getting too small on very long pages
const MIN_THUMB_HEIGHT = 44;

// 헤더가 푸터와 겹친 것으로 판정하는 기준(px) — 헤더 높이 + 여유
// Threshold (px) for treating the header as overlapping the footer — header height + margin
const FOOTER_OVERLAP_THRESHOLD = 96;

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Lenis 인스턴스 생성 — 관성/이징이 있는 매끄러운 스크롤
    // Create the Lenis instance — smooth scrolling with inertia/easing
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });

    // thumb 높이/위치 갱신 — 콘텐츠 대비 화면 비율로 높이를 정하고,
    // 진행도(0~1)에 따라 트랙 안에서 위치를 이동
    // Update thumb height/position — height from the viewport/content ratio,
    // offset by progress within the track
    const updateThumb = (progress: number) => {
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) {
        return;
      }
      const trackHeight = track.clientHeight;
      const ratio = window.innerHeight / document.documentElement.scrollHeight;
      const thumbHeight = Math.max(MIN_THUMB_HEIGHT, trackHeight * ratio);
      thumb.style.height = `${thumbHeight}px`;
      // 진행도 0~1을 (트랙높이 - thumb높이) 범위로 매핑
      // Map progress 0–1 onto the (trackHeight − thumbHeight) range
      thumb.style.transform = `translateY(${progress * (trackHeight - thumbHeight)}px)`;
    };

    // 푸터(잉크색 반전 블록)와 헤더가 겹치면 html에 over-footer 클래스 부여
    // Toggle the over-footer class on <html> when the header overlaps the footer
    const updateOverFooter = () => {
      const footer = document.querySelector("footer");
      if (!footer) {
        return;
      }
      const overlapped =
        footer.getBoundingClientRect().top < FOOTER_OVERLAP_THRESHOLD;
      document.documentElement.classList.toggle("over-footer", overlapped);
    };

    // 스크롤 이벤트마다 ScrollTrigger를 갱신하고 진행 바·헤더 상태를 업데이트
    // On every scroll event, refresh ScrollTrigger and update the progress bar & header state
    lenis.on("scroll", ({ progress }: { progress: number }) => {
      ScrollTrigger.update();
      updateThumb(progress || 0);
      updateOverFooter();
    });

    // 앵커/버튼에서 같은 이징을 쓸 수 있도록 인스턴스 공유
    // Share the instance so anchors/buttons use the same easing
    setLenis(lenis);

    // 초기 1회 + 리사이즈 시 thumb 높이 재계산
    // Initial pass + recompute thumb height on resize
    updateThumb(0);
    const handleResize = () => updateThumb(lenis.progress || 0);
    window.addEventListener("resize", handleResize);

    // GSAP ticker로 Lenis raf 루프를 구동 (단일 RAF 루프로 통합)
    // Drive the Lenis raf loop via the GSAP ticker (unified into a single RAF loop)
    const raf = (time: number) => {
      lenis.raf(time * SECONDS_TO_MS);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // 정리 — 컴포넌트 언마운트 시 리스너와 인스턴스 해제
    // Cleanup — release listeners and instance on unmount
    return () => {
      setLenis(null);
      gsap.ticker.remove(raf);
      window.removeEventListener("resize", handleResize);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {children}
      {/* 우측 커스텀 스크롤 진행 바 */}
      {/* Custom scroll progress bar on the right */}
      <div ref={trackRef} className="scroll-progress-track" aria-hidden="true">
        <div ref={thumbRef} className="scroll-progress-thumb" />
      </div>
    </>
  );
}
