// Lenis 인스턴스 공유 스토어 — 앵커/최상단 이동을 Lenis 이징으로 통일하기 위해 노출
// Shared Lenis instance store — exposed so anchors/scroll-top use the same Lenis easing
import type Lenis from "lenis";

let instance: Lenis | null = null;

// 이동 시간(초) 범위 — 짧은 이동은 경쾌하게, 긴 이동은 여유 있게
// Travel-duration (seconds) bounds — snappy for short hops, unhurried for long jumps
const MIN_SCROLL_DURATION = 1.1;
const MAX_SCROLL_DURATION = 2.4;

// 초당 이동 거리(px) — 적응형 duration 계산 기준
// Travel speed (px per second) — basis for the adaptive duration
const SCROLL_PX_PER_SECOND = 2600;

// 가감속 이징(easeInOutQuint) — 출발/도착이 완만해 긴 이동에서도 버벅임 체감이 없다
// In/out easing (easeInOutQuint) — gentle launch & landing, no perceived jank on long travels
const EASE_IN_OUT_QUINT = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

// 섹션 도착 상단 여백(px) — 섹션 뱃지가 좌측 상단 로고 살짝 아래에 오도록
// Top arrival margin (px) — lands the section badge slightly below the top-left logo
const SECTION_TOP_OFFSET = -88;

export function setLenis(lenis: Lenis | null): void {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

// 대상까지의 스크롤 거리(px) — 적응형 duration 계산용
// Scroll distance (px) to the target — used for the adaptive duration
function getScrollDistance(target: string | number): number {
  const currentY = window.scrollY;
  if (typeof target === "number") {
    return Math.abs(target - currentY);
  }
  const el = document.querySelector(target);
  if (!el) {
    return 0;
  }
  return Math.abs(el.getBoundingClientRect().top);
}

// 앵커/좌표로 부드럽게 스크롤 — 거리 비례 duration + 완만한 이징으로
// 짧은 이동과 긴 이동 모두 자연스럽게. Lenis가 없으면 네이티브 smooth로 폴백
// Smooth-scroll to an anchor/position — distance-proportional duration + gentle easing
// keeps both short and long travels natural. Falls back to native smooth without Lenis
export function scrollToTarget(target: string | number): void {
  const lenis = getLenis();
  if (lenis) {
    const distance = getScrollDistance(target);
    const duration = Math.min(
      MAX_SCROLL_DURATION,
      Math.max(MIN_SCROLL_DURATION, distance / SCROLL_PX_PER_SECOND),
    );
    // 앵커(섹션) 이동 시에만 상단 여백 적용 — 숫자 좌표(최상단 등)는 그대로
    // Apply the top margin only to anchor (section) travel — numeric targets stay as-is
    const offset = typeof target === "string" ? SECTION_TOP_OFFSET : 0;
    lenis.scrollTo(target, { duration, easing: EASE_IN_OUT_QUINT, offset });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}
