"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

// 마우스에 끌려가는 마그네틱 버튼 — 호버 시 커서 방향으로 살짝 이동 (DESIGN_1)
// Magnetic button that pulls toward the mouse — drifts slightly toward the cursor on hover (DESIGN_1)
interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  as?: "button" | "a";
  href?: string;
  onClick?: () => void;
}

// 끌림 강도 — 1이면 커서를 그대로 따라가고, 낮을수록 약해진다
// Pull strength — 1 follows the cursor exactly; lower is weaker
const PULL_STRENGTH = 0.35;

export default function MagneticButton({
  children,
  className = "",
  as = "button",
  href,
  onClick,
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);

  const handleMove = (event: React.MouseEvent) => {
    const el = ref.current;
    if (!el) {
      return;
    }
    // 요소 중심 대비 커서 오프셋을 계산해 이동
    // Compute cursor offset relative to the element center and translate
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * PULL_STRENGTH;
    const y = (event.clientY - (rect.top + rect.height / 2)) * PULL_STRENGTH;
    gsap.to(el, { x, y, duration: 0.4, ease: "power3" });
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) {
      return;
    }
    // 원위치로 탄성 복귀
    // Elastic return to the original position
    gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
  };

  const sharedProps = {
    ref,
    className,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    onClick,
  };

  if (as === "a") {
    return (
      <a href={href} {...sharedProps}>
        {children}
      </a>
    );
  }

  // type 미지정 버튼은 submit으로 동작하므로 폼 내 오용 방지를 위해 명시
  // An untyped button defaults to submit — set explicitly to avoid accidental form submits
  return (
    <button type="button" {...sharedProps}>
      {children}
    </button>
  );
}
