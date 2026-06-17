"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-store";
import type { ProjectItem, ProjectModalLabels } from "@/data/site";

// 카드가 모달로 확대될 때 출발점이 되는 사각형 / origin rect the card expands from
export interface OriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface ProjectModalProps {
  project: ProjectItem;
  labels: ProjectModalLabels;
  // 카드와 동일한 그라데이션 배경 / same gradient background as the card
  gradient: string;
  // false면 프리웜(숨김 선마운트) — DOM만 만들어 두고 보이지 않는다
  // false = prewarm (hidden pre-mount) — the DOM exists but nothing shows
  open: boolean;
  // 프리웜 단계에선 null, 오픈 순간의 카드 사각형 / null while prewarming; the card rect at open
  origin: OriginRect | null;
  onClose: () => void;
}

// 모달 최종 크기 — 뷰포트 대비 비율 / final modal size — ratio of the viewport
const FINAL_INSET_X_RATIO = 0.05;
const FINAL_INSET_Y_RATIO = 0.06;

// 인트로 스플래시 타이밍(s) — 참고 소스(ClassificationModal)와 동일
// Intro-splash timing (s) — identical to the reference (ClassificationModal)
const INTRO_FADE_S = 0.45; // 인트로 페이드인 / intro fade-in
const INTRO_START_S = 0.25; // 인트로가 떠오르기 시작하는 시점 / when the intro starts surfacing
const INTRO_HOLD_S = 1.0; // 가운데 유지 시간 / centered hold time
const INTRO_MOVE_S = 0.85; // 본문(좌상단)으로 이동하는 시간 / move-to-body duration

// 확대 모달 — 카드에서 거의 풀스크린으로 FLIP 확장된 뒤, 핵심 제목과 핵심 요약이
// 가운데에 떠올랐다가(인트로 스플래시) 본문 좌측 상단의 같은 요소 위치로 부드럽게 이동(FLIP)하고,
// 나머지 본문(개요·상세·기능·기술)이 순차로 등장한다. 본문은 자체 스크롤(data-lenis-prevent).
// 참고 소스(ClassificationModal)의 등장 연출을 프로젝트 콘텐츠에 맞춰 이식했다.
// Expanded modal — grows from the card to near-fullscreen (FLIP); then the key title and key
// summary surface centered (intro splash) and glide (FLIP) to their counterparts at the body's
// top-left, after which the rest (overview · details · features · tech) reveals in sequence.
// The body scrolls on its own (data-lenis-prevent). Ports the reference (ClassificationModal) entrance.
export default function ProjectModal({
  project,
  labels,
  gradient,
  open,
  origin,
  onClose,
}: ProjectModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // 인트로 스플래시(가운데) 요소 + 본문(좌상단)의 같은 요소 — FLIP 이동 측정용
  // Intro-splash (centered) elements + their body (top-left) counterparts — measured for the FLIP move
  const introRef = useRef<HTMLDivElement>(null);
  const introTitleRef = useRef<HTMLHeadingElement>(null);
  const introSummaryRef = useRef<HTMLParagraphElement>(null);
  const bodyTitleRef = useRef<HTMLHeadingElement>(null);
  const bodySummaryRef = useRef<HTMLParagraphElement>(null);

  // 인스턴스 생존 플래그 — 닫기 트윈의 뒤늦은 onClose가 새 모달을 닫지 못하게 막는다
  // Instance-alive flag — blocks the close tween's late onClose from killing a new modal
  const aliveRef = useRef(true);
  // 닫기 진행 중 플래그 — 중복 handleClose 재진입 방지 / closing flag — blocks re-entrant closes
  const closingRef = useRef(false);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  // 2단계 마운트 — 첫 프레임은 오버레이+빈 패널만, 본문은 다음 프레임에
  // Two-phase mount — frame 1 paints only the overlay + empty panel, body next frame
  const [contentReady, setContentReady] = useState(false);
  // 본문 등장 게이트 / body-reveal gate
  const [revealContent, setRevealContent] = useState(false);
  // 인트로 제거 시점 / when the intro splash is removed
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setContentReady(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // 프리웜 동안에도 패널을 최종 크기로 배치 — 본문 레이아웃이 미리 끝나 오픈은 transform만 남는다
  // The panel takes its final geometry even while prewarming — open is transform-only
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }
    gsap.set(panel, {
      top: window.innerHeight * FINAL_INSET_Y_RATIO,
      left: window.innerWidth * FINAL_INSET_X_RATIO,
      width: window.innerWidth * (1 - FINAL_INSET_X_RATIO * 2),
      height: window.innerHeight * (1 - FINAL_INSET_Y_RATIO * 2),
    });
  }, []);

  // 닫기 — 패널을 카드 위치로 되돌린 뒤 언마운트. transform만 애니메이션(리플로우 0)
  // close — shrink back to the card, then unmount. Animates transform only (no reflow)
  const handleClose = () => {
    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel || !overlay || !origin) {
      onClose();
      return;
    }
    if (closingRef.current) {
      return;
    }
    closingRef.current = true;
    overlay.style.pointerEvents = "none";
    const rect = panel.getBoundingClientRect();
    gsap.to(panel, {
      x: origin.left - rect.left + Number(gsap.getProperty(panel, "x")),
      y: origin.top - rect.top + Number(gsap.getProperty(panel, "y")),
      scaleX: origin.width / rect.width,
      scaleY: origin.height / rect.height,
      transformOrigin: "top left",
      opacity: 0.6,
      duration: 0.55,
      ease: "power3.in",
    });
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.55,
      ease: "power2.in",
      onComplete: () => {
        if (aliveRef.current) {
          onClose();
        }
      },
    });
  };

  // 진입 — open이 켜질 때 FLIP 확대 + 인트로 스플래시(가운데→좌상단 이동) + 본문 등장
  // Entrance — on open: FLIP expand + intro splash (center→top-left move) + body reveal
  useLayoutEffect(() => {
    if (!open || !origin) {
      return;
    }
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) {
      return;
    }

    // 페이지 스크롤 정지 / pause page scroll
    getLenis()?.stop();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const finalRect = {
      top: window.innerHeight * FINAL_INSET_Y_RATIO,
      left: window.innerWidth * FINAL_INSET_X_RATIO,
      width: window.innerWidth * (1 - FINAL_INSET_X_RATIO * 2),
      height: window.innerHeight * (1 - FINAL_INSET_Y_RATIO * 2),
    };

    // 본문으로 이동하는 FLIP 트윈 — 타임라인 밖(.call)에서 생성되므로 직접 kill 한다
    // FLIP move tweens — created in a .call (outside the timeline), so killed by hand
    const moveTweens: gsap.core.Tween[] = [];

    const ctx = gsap.context(() => {
      gsap.set(panel, { ...finalRect });

      // 모션 최소화 — 확대/인트로/이동을 생략하고 즉시 최종 상태 + 본문 표시
      // Reduced motion — skip expand/intro/move; show the final state + body at once
      if (reduceMotion) {
        gsap.set(panel, { x: 0, y: 0, scaleX: 1, scaleY: 1 });
        gsap.set(overlay, { opacity: 1 });
        setRevealContent(true);
        setIntroDone(true);
        return;
      }

      // 인트로 스플래시는 숨김에서 시작 / the intro splash starts hidden
      if (introRef.current) {
        gsap.set(introRef.current, { opacity: 0 });
      }

      const tl = gsap.timeline();
      // 오버레이 페이드 / overlay fade
      tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0);
      // 패널 FLIP unfold — 카드 위치/비율에서 최종 크기로 / panel FLIP unfold from the card pose
      tl.fromTo(
        panel,
        {
          x: origin.left - finalRect.left,
          y: origin.top - finalRect.top,
          scaleX: origin.width / finalRect.width,
          scaleY: origin.height / finalRect.height,
          transformOrigin: "top left",
        },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.9, ease: "expo.out" },
        0,
      );
      // 인트로 제목/요약 폭을 본문 요소와 동일하게 "미리" 맞춘다 — 줄바꿈을 일치시켜
      // 이동 직전의 줄바꿈 스냅을 제거(offsetWidth는 transform과 무관해 최종값과 같다)
      // Pre-match the intro title/summary width to the body's so wrapping is identical and the
      // pre-move snap disappears (offsetWidth is transform-independent → equals the final width)
      tl.call(
        () => {
          // 요약(문단)만 폭을 본문과 일치시켜 줄바꿈을 맞춘다. 제목은 폭을 강제하지 않고
          // 콘텐츠 폭(가운데 정렬)으로 둔다 — 블록 전체 폭을 주면 text-left라 글자가 좌측으로 쏠린다
          // Pre-match only the summary (paragraph) width so wrapping matches. Leave the title at
          // content width (centered) — forcing the full block width would left-shift the text-left glyphs
          const intro = introSummaryRef.current;
          const body = bodySummaryRef.current;
          if (intro && body && body.offsetWidth > 0) {
            intro.style.width = `${body.offsetWidth}px`;
            intro.style.maxWidth = "none";
          }
        },
        undefined,
        INTRO_START_S,
      );
      // 인트로는 확대 꼬리와 겹쳐 일찍 떠오른다 / the intro surfaces early, overlapping the expand's tail
      tl.to(
        introRef.current,
        { opacity: 1, duration: INTRO_FADE_S, ease: "power2.out" },
        INTRO_START_S,
      );
      // 유지(~1초) 후: 인트로의 제목/요약을 본문의 같은 요소 위치로 FLIP 이동(좌상단)
      // After the hold (~1s): FLIP-move the intro title/summary to their body counterparts (top-left)
      tl.call(
        () => {
          if (!aliveRef.current) {
            return;
          }
          const flip = (
            el: HTMLElement | null,
            target: HTMLElement | null,
          ) => {
            if (!el || !target) {
              return;
            }
            const from = el.getBoundingClientRect();
            const to = target.getBoundingClientRect();
            // 같은 글꼴·폭이라 세로 높이 비율로 균일 스케일(보통 ≈1) + 위치 이동
            // Same font/width → uniform scale by the height ratio (usually ≈1) + translate
            const scale = from.height > 0 ? to.height / from.height : 1;
            const tween = gsap.to(el, {
              x: to.left - from.left,
              y: to.top - from.top,
              scaleX: scale,
              scaleY: scale,
              transformOrigin: "top left",
              duration: INTRO_MOVE_S,
              ease: "power3.inOut",
            });
            moveTweens.push(tween);
          };
          flip(introTitleRef.current, bodyTitleRef.current);
          flip(introSummaryRef.current, bodySummaryRef.current);
        },
        undefined,
        `+=${INTRO_HOLD_S}`,
      );
      // 이동 완료 후 본문으로 바통터치 — 제목/요약은 같은 자리에서 즉시 교체(끊김 없음),
      // 나머지(개요·상세·기능·기술)만 자연스럽게 등장
      // After the move, hand off to the body — title/summary swap in place (no flicker);
      // only the rest (overview · details · features · tech) generates naturally
      tl.call(
        () => {
          moveTweens.forEach((tween) => tween.kill());
          if (aliveRef.current) {
            setRevealContent(true);
            setIntroDone(true);
          }
        },
        undefined,
        `+=${INTRO_MOVE_S}`,
      );
    });

    // 오픈 즉시 패널로 포커스 이동 — ESC·스크린리더 컨텍스트 확보
    // Move focus into the panel right on open — ESC & screen-reader context
    panel.focus({ preventScroll: true });

    // ESC 닫기 + Tab 포커스 트랩 / ESC close + Tab focus trap
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }
      if (event.key === "Tab" && panel) {
        const focusables = panel.querySelectorAll<HTMLElement>(
          "button, a[href], [tabindex]:not([tabindex='-1'])",
        );
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !panel.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (active === last || !panel.contains(active))
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      ctx.revert();
      moveTweens.forEach((tween) => tween.kill());
      window.removeEventListener("keydown", handleKey);
      // 페이지 스크롤 재개 / resume page scroll
      getLenis()?.start();
    };
    // origin은 열릴 때 고정되는 값 / origin is fixed at open time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // 인트로가 떠 있는 동안 본문 reveal 요소를 숨겨 둔다(확대/인트로 중 한 번 보였다 사라지는 깜빡임 방지)
  // Keep body reveal elements hidden while the intro is up (prevents the mid-expand/intro flash)
  useLayoutEffect(() => {
    if (!contentReady || revealContent) {
      return;
    }
    gsap.set(".proj-modal-reveal", { opacity: 0 });
  }, [contentReady, revealContent]);

  // 인트로 이동 완료 후 — 제목/요약은 즉시 표시(바통터치), 나머지는 슬라이드+스태거로 등장
  // After the intro move — show title/summary at once (handoff), stagger the rest in
  useLayoutEffect(() => {
    if (!contentReady || !open || !revealContent) {
      return;
    }
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set(".proj-modal-reveal", { opacity: 1, y: 0 });
        return;
      }
      // 제목/요약은 인트로가 이동을 마친 그 자리이므로 페이드 없이 즉시 표시
      // Title/summary are exactly where the intro's move ended — show at once, no fade
      gsap.set([bodyTitleRef.current, bodySummaryRef.current], {
        opacity: 1,
        y: 0,
      });
      // 나머지만 자연스럽게 등장 / only the rest generate naturally
      const rest = gsap.utils
        .toArray<HTMLElement>(".proj-modal-reveal")
        .filter(
          (el) => el !== bodyTitleRef.current && el !== bodySummaryRef.current,
        );
      gsap.fromTo(
        rest,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [contentReady, open, revealContent]);

  // body 포털로 렌더 — 패널 스태킹 컨텍스트에 갇히면 고정 헤더(z-50)가 위로 떠 버린다
  // Render via a body portal — trapped in the panel's stacking context the fixed header floats over
  return createPortal(
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[200] bg-black/60 transition-[backdrop-filter] duration-500 ${
        open ? "backdrop-blur-sm" : ""
      } ${open ? "" : "pointer-events-none invisible"}`}
      onClick={handleClose}
      role="presentation"
      aria-hidden={!open}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className={`fixed overflow-hidden rounded-card text-white transition-shadow duration-500 ease-out ${
          open ? "shadow-2xl" : ""
        }`}
        style={{ backgroundImage: gradient, outline: "none" }}
      >
        {/* 인트로 스플래시 — 핵심 제목 + 핵심 요약을 가운데에 띄운다(패널과 같은 그라데이션 커튼).
            폭은 본문 요소와 동일하게 맞춰져 이동 시 같은 줄바꿈으로 깔끔히 겹쳐진다 */}
        {/* Intro splash — the key title + key summary, centered (a curtain sharing the panel's
            gradient). Width is matched to the body so the move lands with identical wrapping */}
        {open && !introDone && (
          <div
            ref={introRef}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 px-8 md:px-14"
            style={{ backgroundImage: gradient }}
            aria-hidden="true"
          >
            <h2
              ref={introTitleRef}
              className="font-display text-left text-3xl leading-tight font-extrabold tracking-tight md:text-5xl"
            >
              {project.title}
            </h2>
            <p
              ref={introSummaryRef}
              className="max-w-2xl text-left text-lg leading-relaxed text-white/90 md:text-xl"
            >
              {project.summary}
            </p>
          </div>
        )}

        {/* 본문 전체는 2단계(다음 프레임)에 마운트 — 첫 프레임 페인트를 가볍게 */}
        {/* the whole body mounts in phase 2 (next frame) — keeps frame 1's paint light */}
        {contentReady && (
          <>
            {/* 닫기 버튼 / close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label={labels.close}
              className="proj-modal-reveal absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-pill bg-white/15 text-xl text-white transition-colors hover:bg-white/30"
            >
              ×
            </button>

            {/* 본문 — 자체 스크롤 영역 (Lenis 개입 차단) / body — self-scrolling area (Lenis bypassed) */}
            <div
              data-lenis-prevent
              className="modal-scroll relative z-10 h-full overflow-y-auto overscroll-contain p-8 md:p-14"
            >
              {/* 기간/역할 / period · role */}
              <p className="proj-modal-reveal text-xs tracking-[0.16em] uppercase text-white/60 md:text-sm">
                {project.period} · {project.role}
              </p>
              {/* 핵심 제목 — 인트로 이동의 도착점 / key title — the intro move's landing target */}
              <h2
                ref={bodyTitleRef}
                className="proj-modal-reveal font-display mt-4 text-left text-3xl leading-tight font-extrabold tracking-tight md:text-5xl"
              >
                {project.title}
              </h2>
              {/* 핵심 요약 — 인트로 이동의 도착점 / key summary — the intro move's landing target */}
              <p
                ref={bodySummaryRef}
                className="proj-modal-reveal mt-6 max-w-2xl text-left text-lg leading-relaxed text-white/90 md:text-xl"
              >
                {project.summary}
              </p>

              {/* 개요 / overview */}
              <section className="proj-modal-reveal mt-12 border-t border-white/15 pt-10">
                <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/70 md:text-sm">
                  {labels.overview}
                </h3>
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/85 md:text-lg">
                  {project.overview}
                </p>
              </section>

              {/* 상세 내용 / details */}
              <section className="proj-modal-reveal mt-12 border-t border-white/15 pt-10">
                <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/70 md:text-sm">
                  {labels.details}
                </h3>
                <ul className="mt-6 space-y-3.5">
                  {project.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex gap-3.5 text-base leading-relaxed text-white/90 md:text-lg"
                    >
                      <span aria-hidden="true" className="mt-1 text-white/50">
                        —
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 주요 기능 / key features */}
              <section className="proj-modal-reveal mt-12 border-t border-white/15 pt-10">
                <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/70 md:text-sm">
                  {labels.features}
                </h3>
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-card bg-white/10 px-4 py-3 text-sm text-white/90 md:text-base"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/70"
                      />
                      {feature}
                    </div>
                  ))}
                </div>
              </section>

              {/* 기술 스택 / tech stack */}
              <section className="proj-modal-reveal mt-12 border-t border-white/15 pt-10 pb-4">
                <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-white/70 md:text-sm">
                  {labels.tech}
                </h3>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.techs.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-pill bg-white/90 px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#1E1B4B]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
