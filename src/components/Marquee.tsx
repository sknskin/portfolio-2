"use client";

// 흐르는 키워드 마퀴 밴드 — 동일 그룹을 2벌 이어붙여 무한 루프 (DESIGN_4)
// Flowing keyword marquee band — two copies of the same group for a seamless loop (DESIGN_4)
interface MarqueeProps {
  items: string[];
  // 초 단위 1회 순환 시간 / seconds per loop
  duration?: number;
  // 역방향 흐름 / reverse direction
  reverse?: boolean;
}

// 기본 순환 시간(초) / default loop duration (seconds)
const DEFAULT_DURATION = 28;

export default function Marquee({
  items,
  duration = DEFAULT_DURATION,
  reverse = false,
}: MarqueeProps) {
  // 항목 사이 구분 점 / separator dot between items
  const group = (
    <div className="marquee-group">
      {items.map((item, i) => (
        <span
          key={i}
          className="inline-flex shrink-0 items-center whitespace-nowrap"
        >
          <span className="display text-[5.5vw] text-ink/90 md:text-[2.6vw]">
            {item}
          </span>
          <span
            className="mx-[2.5vw] text-accent md:mx-[1.4vw]"
            aria-hidden="true"
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="marquee-wrap theme-surface relative w-full overflow-hidden border-y border-line py-6"
      style={{ ["--marquee-duration" as string]: `${duration}s` }}
    >
      <div className={`marquee-track${reverse ? " reverse" : ""}`}>
        {group}
        {/* 끊김 없는 루프를 위한 복제본 / duplicate for a seamless loop */}
        {group}
      </div>
    </div>
  );
}
