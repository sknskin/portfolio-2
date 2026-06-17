"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLanguage } from "@/lib/i18n";
import { CONTACT_EMAIL, GITHUB_URL } from "@/data/site";
import Marquee from "@/components/Marquee";
import MagneticButton from "@/components/MagneticButton";
import ProjectModal, { type OriginRect } from "@/components/ProjectModal";

// 강점(기술) 카드 진입 기울기(deg) — 좌우 번갈아 기울었다가 스크롤하며 0도로 정렬 (DESIGN_2)
// Per-card entry tilt (deg) — alternating tilt that straightens to 0° on scroll (DESIGN_2)
const CARD_TILTS = [-5, 4, -3.5, 3, -4];

// 프로젝트 카드/모달 공용 그라데이션 — 인디고 계열로 통일
// Shared project card/modal gradients — unified indigo family
const PROJECT_GRADIENTS = [
  "linear-gradient(145deg, #1E1B4B, #3A32D4)",
  "linear-gradient(145deg, #312E81, #4F46E5)",
  "linear-gradient(145deg, #3730A3, #5B50E8)",
  "linear-gradient(145deg, #1E1B4B, #4338CA)",
];

// 복사 토스트 표시 시간(ms) / copy toast visible duration (ms)
const COPY_TOAST_MS = 1800;

// 호버 유지 시 모달이 열리기까지의 시간(ms) — 반전 와이프가 100% 차는 시간과
// 반드시 동일해야 한다 (globals.css의 --card-wipe-ms와 동기)
// Hover dwell before the modal opens (ms) — MUST equal the invert wipe's fill time
// (kept in sync with --card-wipe-ms in globals.css)
const HOVER_OPEN_MS = 1400;

// 프리웜(숨김 선마운트) 지연(ms) — 게이지가 이만큼 지속되면 모달 DOM을 미리 만든다
// Prewarm (hidden pre-mount) delay (ms) — the modal DOM is built once the gauge lasts this long
const PREWARM_DELAY_MS = 300;

// 라운드탑 대형 콘텐츠 패널 (DESIGN_4 구조) — 히어로 위로 올라타며,
// 내부 카드·헤딩에는 DESIGN_1의 인디고 그라데이션과 단어별 색 채움을 이식.
// 콘텐츠는 포트폴리오(소개·기술·프로젝트·연락처)로 교체.
// Rounded-top large content panel (DESIGN_4 structure) — rides over the hero;
// cards/headings carry DESIGN_1's indigo gradients and per-word color fill.
// Content swapped for the portfolio (about · skills · projects · contact).
export default function ContentPanel() {
  const scope = useRef<HTMLDivElement | null>(null);
  const { content, locale } = useLanguage();
  const { band, stats, marquee, about, skills, projects, contact } = content;

  // 프로젝트를 시작일(YYYY.MM) 기준 시간 역순으로 정렬 — 최신일수록 좌측 위.
  // 데이터 입력 순서와 무관하게 항상 최신이 먼저 오도록 표시 시점에 정렬한다.
  // Order projects by start date (YYYY.MM), newest first — newest sits top-left.
  // Sorted at render time so display stays newest-first regardless of data order.
  const parseStart = (period: string): number => {
    const match = period.match(/(\d{4})\.(\d{2})/);
    return match ? Number(match[1] + match[2]) : 0;
  };
  const orderedProjects = [...projects.items].sort(
    (a, b) => parseStart(b.period) - parseStart(a.period),
  );

  // 프로젝트 상세 모달 상태 — 열린 카드 인덱스 + 확대 출발 사각형 + 인스턴스 키 + open.
  // open=false는 프리웜(숨김 선마운트) 단계 — 게이지 도중 모달 DOM을 미리 만들어
  // 실제 오픈 순간의 마운트 힛치를 없앤다. id는 인스턴스 키(재오픈 레이스 방지)
  // Project modal state — open card index + origin rect + instance key + open.
  // open=false is the prewarm (hidden pre-mount) phase — the modal DOM is built during the
  // gauge so the actual open has zero mount hitch. id keys the instance (reopen-race guard)
  const [projModal, setProjModal] = useState<{
    index: number;
    origin: OriginRect | null;
    id: number;
    open: boolean;
  } | null>(null);
  const openSeqRef = useRef(0);
  const projCardRefs = useRef<(HTMLElement | null)[]>([]);
  const hoverTimerRef = useRef<number | null>(null);
  const prewarmTimerRef = useRef<number | null>(null);
  // 커서 최종 위치 — 모달이 닫힌 직후 카드 위 여부 판정용
  // last cursor position — used to re-detect the card right after the modal closes
  const lastPointerRef = useRef({ x: -1, y: -1 });

  // 충전 게이지 클래스 — CSS 와이프/배지 링(.is-charging)이 JS 타이머와 1:1로 동기된다.
  // 켤 때는 와이프를 0에서 강제 리셋(리플로우) — 재진입 시 항상 처음부터 다시 찬다
  // Charge class — the CSS wipe/badge ring (.is-charging) stays 1:1 with the JS timer.
  // Turning it on hard-resets the wipe to 0 (reflow) so re-entry always restarts fresh
  const setCharging = (index: number, on: boolean) => {
    const card = projCardRefs.current[index];
    if (!card) {
      return;
    }
    if (on) {
      const wipe = card.querySelector<HTMLElement>(".card-wipe");
      if (wipe) {
        wipe.style.transition = "none";
        wipe.style.transform = "scaleX(0)";
        void wipe.offsetWidth;
        wipe.style.transition = "";
        wipe.style.transform = "";
      }
    }
    card.classList.toggle("is-charging", on);
  };
  const clearCharging = () => {
    projCardRefs.current.forEach((card) => card?.classList.remove("is-charging"));
  };

  // 호버 타이머/프리웜 타이머/게이지 해제 / clear the hover & prewarm timers + gauge
  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (prewarmTimerRef.current !== null) {
      window.clearTimeout(prewarmTimerRef.current);
      prewarmTimerRef.current = null;
    }
    clearCharging();
  };

  // 카드 현재 위치에서 모달 열기 — 같은 카드의 프리웜 인스턴스가 있으면 id를 유지해
  // 재마운트 없이 그대로 오픈(무힛치 전환)
  // Open from the card's current rect — if this card is prewarmed, keep its id so the same
  // instance transitions to open with no remount (hitch-free)
  const openProject = (index: number) => {
    clearHoverTimer();
    const card = projCardRefs.current[index];
    if (!card) {
      return;
    }
    const rect = card.getBoundingClientRect();
    const origin = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    };
    setProjModal((prev) => {
      const keepId =
        prev && !prev.open && prev.index === index
          ? prev.id
          : ++openSeqRef.current;
      return { index, origin, id: keepId, open: true };
    });
  };

  // 호버 시작 — 게이지 클래스 + 오픈 타이머 + 프리웜(숨김 선마운트) 예약
  // On hover — gauge class + the open timer + a prewarm (hidden pre-mount) timer
  const startHoverTimer = (index: number) => {
    clearHoverTimer();
    setCharging(index, true);
    hoverTimerRef.current = window.setTimeout(
      () => openProject(index),
      HOVER_OPEN_MS,
    );
    // 게이지 초반(300ms)을 넘기면 진짜 의도로 보고 선마운트 — 스치는 호버는 비용 0
    // Past 300ms of the gauge we treat it as intent and pre-mount — quick sweeps cost nothing
    prewarmTimerRef.current = window.setTimeout(() => {
      setProjModal((prev) => {
        if (prev && prev.open) {
          return prev;
        }
        if (prev && !prev.open && prev.index === index) {
          return prev;
        }
        return { index, origin: null, id: ++openSeqRef.current, open: false };
      });
    }, PREWARM_DELAY_MS);
  };

  // 카드 진입/이탈 — 이탈 시 프리웜만 떠 있으면 정리
  // Card enter/leave — leaving drops a prewarm-only mount
  const handleCardEnter = (index: number) => {
    if (projModal?.open) {
      return;
    }
    startHoverTimer(index);
  };
  const handleCardLeave = () => {
    clearHoverTimer();
    setProjModal((prev) => (prev && !prev.open ? null : prev));
  };

  // 언마운트 시 타이머 정리 / clean the timers up on unmount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => clearHoverTimer, []);

  // 커서 위치 추적 — 닫힘 직후 재감지에 사용 / track the cursor for post-close re-detection
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // 모달이 닫힌 직후 커서가 카드 위에 그대로면 게이지를 다시 시작.
  // 오버레이가 제거되어도 브라우저가 mouseenter를 재발화하지 않아 "닫고 커서를 두면
  // 다시 안 열리는" 버그의 근본 원인이었다
  // Right after the modal closes, restart the gauge if the cursor still sits on a card.
  // Browsers don't re-fire mouseenter when the overlay above is removed — the root cause
  // of "close, keep the cursor, and it never reopens"
  const wasOpenRef = useRef(false);
  useEffect(() => {
    const isOpen = projModal?.open ?? false;
    if (wasOpenRef.current && !isOpen && projModal === null) {
      const { x, y } = lastPointerRef.current;
      if (x >= 0) {
        const card = document
          .elementFromPoint(x, y)
          ?.closest<HTMLElement>("[data-proj-card]");
        if (card) {
          startHoverTimer(Number(card.dataset.projCard));
        }
      }
    }
    wasOpenRef.current = isOpen;
  });

  // 이메일 복사 + 토스트 / copy email + toast
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(
        () => setCopied(false),
        COPY_TOAST_MS,
      );
    } catch (error) {
      // 클립보드 접근 실패(권한·비보안 컨텍스트 등) — 조용히 기록만 남긴다
      // Clipboard access failed (permission/insecure context) — log quietly
      console.error("clipboard copy failed", error);
    }
  };

  useGSAP(
    () => {
      // 각 블록 스크롤 진입 등장 / each block reveals on scroll-in
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 40,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            // 한 번 등장하면 유지 — 위로 스크롤할 때 다시 사라졌다 나타나는 깜빡임 제거
            // Reveal once and stay — removes the re-hide/re-show flicker when scrolling back up
            toggleActions: "play none none none",
          },
        });
      });

      // 단어별 색 채움 — CSS 변수(--fill-progress)만 스크럽, 실제 색은 color-mix가 테마로 계산
      // Per-word color fill — scrub the CSS var (--fill-progress); CSS color-mix derives the color
      gsap.utils.toArray<HTMLElement>(".fill-heading").forEach((heading) => {
        gsap.to(heading.querySelectorAll(".fill-word"), {
          "--fill-progress": 1,
          ease: "none",
          stagger: 0.5,
          scrollTrigger: {
            trigger: heading,
            start: "top 85%",
            end: "top 35%",
            scrub: 1,
          },
        });
      });

      // 기술 카드 — 기울어진 채 떠오르다 스크롤하며 0도로 정렬 (DESIGN_2)
      // Skill cards — rise in tilted, straightening to 0° on scroll (DESIGN_2)
      gsap.utils.toArray<HTMLElement>(".cap-card").forEach((card, i) => {
        gsap.from(card, {
          rotation: CARD_TILTS[i % CARD_TILTS.length],
          y: 90,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 95%",
            end: "top 55%",
            scrub: 1,
          },
        });
      });

      // 언어 전환으로 재초기화될 때 트리거 위치 재계산
      // Recalculate trigger positions on locale re-init
      ScrollTrigger.refresh();
    },
    // 언어 전환 시에만 재초기화(텍스트가 바뀜) — 테마는 CSS 변수로 추종
    // Re-initialize only on locale change (text changes) — theme tracks via CSS vars
    { scope, dependencies: [locale], revertOnUpdate: true },
  );

  // 밴드 선언 문구를 단어 단위로 분해 (색 채움 대상)
  // Split the band statement into words (color-fill targets)
  const bandWords = band.split(" ");

  return (
    <div
      ref={scope}
      className="theme-surface relative z-10 -mt-8 rounded-t-card-lg bg-panel px-5 pt-24 pb-24 md:px-10 md:pt-32"
    >
      {/* 밴드 — 핵심 선언, 단어별 색 채움 / band — core statement with per-word fill */}
      <section className="mx-auto max-w-5xl text-center">
        <h2 className="fill-heading display text-[8vw] leading-[1.02] md:text-[4.4vw]">
          {bandWords.map((word, index) => (
            <span key={`${word}-${index}`} className="fill-word mr-[0.25em]">
              {word}
            </span>
          ))}
        </h2>
      </section>

      {/* 통계 지표 행 / headline stats row */}
      <section className="reveal mx-auto mt-24 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="theme-surface bg-panel-2 p-7 text-center">
            <p className="display text-5xl text-accent md:text-6xl">{s.value}</p>
            <p className="mx-auto mt-3 max-w-[9rem] text-xs leading-snug text-soft">
              {s.label}
            </p>
          </div>
        ))}
      </section>

      {/* 마퀴 #1 / marquee #1 */}
      <div className="reveal mt-28">
        <Marquee items={marquee} duration={30} />
      </div>

      {/* About — 소개 + 학력 / About — intro + education */}
      <section id="about" className="mt-44">
        <span className="reveal label-chip mb-6">{about.label}</span>
        <h2 className="reveal display max-w-4xl text-[10vw] leading-[0.96] md:text-[6.4vw]">
          <span className="eldo-gradient-text">{about.heading}</span>
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-[1.2fr_1fr] md:items-start">
          {/* 소개 본문 / intro body */}
          <p className="reveal text-base leading-relaxed text-soft md:text-lg">
            {about.intro}
          </p>
          {/* 학력 카드 / education card */}
          <div className="reveal theme-surface rounded-card border border-line bg-panel-2 p-7 md:p-8">
            <p className="text-xs tracking-[0.18em] uppercase text-accent">
              {about.educationLabel}
            </p>
            <div className="mt-5 space-y-5">
              {about.education.map((edu) => (
                <div
                  key={edu.school}
                  className="border-b border-line pb-5 last:border-b-0 last:pb-0"
                >
                  <p className="font-display text-lg font-bold md:text-xl">
                    {edu.school}
                  </p>
                  {edu.major && (
                    <p className="mt-1 text-sm text-soft">{edu.major}</p>
                  )}
                  <p className="mt-2 flex items-center gap-2 text-xs text-soft">
                    <span>{edu.period}</span>
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                    <span className="text-accent">{edu.status}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Skills — 기술 그룹 카드 / Skills — skill group cards */}
      <section id="skills" className="mt-52">
        <span className="reveal label-chip mb-6">{skills.label}</span>
        <h2 className="reveal display max-w-4xl text-[10vw] leading-[0.96] md:text-[6.4vw]">
          <span className="eldo-gradient-text">{skills.heading}</span>
        </h2>
        <p className="reveal mt-6 max-w-xl text-base text-soft md:text-lg">
          {skills.subhead}
        </p>
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.groups.map((group, i) => (
            <article
              key={group.name}
              data-cursor="hover"
              className="cap-card theme-surface group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-card border border-line bg-panel-2 p-8"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-pill border border-line px-3.5 py-1.5 text-sm font-semibold tracking-wide text-accent">
                  0{i + 1}
                </span>
                <span className="text-[11px] tracking-[0.22em] uppercase text-soft">
                  Stack
                </span>
              </div>
              <div>
                <h3 className="font-display text-2xl leading-tight font-bold transition-transform duration-500 group-hover:-translate-y-1 md:text-3xl">
                  {group.name}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="theme-surface rounded-pill border border-line bg-panel px-3 py-1.5 text-xs font-medium text-soft"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 마퀴 #2(역방향) / marquee #2 (reverse) */}
      <div className="reveal mt-44">
        <Marquee items={marquee} duration={34} reverse />
      </div>

      {/* Projects — 프로젝트 카드: 호버 1.4초 유지(충전 게이지) 또는 클릭 시 상세 모달이 펼쳐짐 */}
      {/* Projects — cards: a 1.4s hover dwell (charge gauge) or a click opens the detail modal */}
      <section id="projects" className="mt-44">
        <span className="reveal label-chip mb-6">{projects.label}</span>
        <h2 className="reveal display text-[9vw] leading-[0.96] md:text-[5.2vw]">
          <span className="eldo-gradient-text">{projects.heading}</span>
        </h2>
        <p className="reveal mt-6 max-w-2xl text-base text-soft md:text-lg">
          {projects.subhead}
        </p>
        {/* 호버 이벤트 안내 — 카드 그리드 우측 상단 / hover-event hint — top-right of the card grid */}
        <div className="reveal mt-12 flex justify-end">
          <p className="flex items-center gap-2.5 text-sm text-soft">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent"
            />
            {projects.hoverHint}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          {orderedProjects.map((project, index) => (
            <article
              key={project.title}
              ref={(el) => {
                projCardRefs.current[index] = el;
              }}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-label={`${project.title} — ${projects.viewDetail}`}
              data-cursor="hover"
              data-proj-card={index}
              onMouseEnter={() => handleCardEnter(index)}
              onMouseLeave={handleCardLeave}
              onMouseMove={(event) => {
                // 커서 위치를 CSS 변수로 — 스포트라이트 글로우가 따라다님
                // Feed the cursor position into CSS vars — the spotlight glow follows
                const rect = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty(
                  "--spot-x",
                  `${event.clientX - rect.left}px`,
                );
                event.currentTarget.style.setProperty(
                  "--spot-y",
                  `${event.clientY - rect.top}px`,
                );
              }}
              onClick={() => openProject(index)}
              onKeyDown={(event) => {
                // 키보드 접근 — Enter/Space로 모달 열기 / keyboard access — open with Enter/Space
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openProject(index);
                }
              }}
              className="cap-card group relative flex min-h-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-card p-8 text-white md:p-10"
              style={{
                backgroundImage:
                  PROJECT_GRADIENTS[index % PROJECT_GRADIENTS.length],
              }}
            >
              {/* 반전 와이프 — 호버 대기를 좌→우 linear 채움으로 시각화(순수 장식) */}
              {/* invert wipe — visualizes the hover dwell as a left→right linear fill (decorative) */}
              <span className="card-wipe" aria-hidden="true" />

              {/* 콘텐츠 — 와이프 위 레이어(z-1) / content — layered above the wipe (z-1) */}
              <div className="relative z-[1] flex flex-1 flex-col justify-between">
                <div>
                  {/* 기간 — 우측 상단 배지(↗/게이지)와 겹치지 않도록 좌측에만 배치
                      (이전엔 우측 번호가 배지 원 안에 겹쳐 보였음) */}
                  {/* period — left only so it never overlaps the top-right badge (↗ / gauge)
                      (the old right-aligned number sat inside the badge circle) */}
                  <p className="text-xs tracking-[0.16em] uppercase text-white/60">
                    {project.period}
                  </p>
                  <h3 className="font-display mt-5 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 md:text-base">
                    {project.summary}
                  </p>
                </div>
                <div className="mt-8">
                  {/* 대표 기술 칩(최대 4개) / representative tech chips (up to 4) */}
                  <div className="flex flex-wrap gap-2">
                    {project.techs.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-pill bg-white/12 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white/90"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.techs.length > 4 && (
                      <span className="rounded-pill bg-white/12 px-3 py-1.5 text-xs font-medium text-white/90">
                        +{project.techs.length - 4}
                      </span>
                    )}
                  </div>
                  {/* 상세 보기 안내 / view-details hint */}
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-transform duration-300 group-hover:translate-x-1">
                    {projects.viewDetail}
                    <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </div>

              {/* 커서 추적 스포트라이트 글로우 / cursor-tracking spotlight glow */}
              <span className="card-spotlight" aria-hidden="true" />

              {/* 우상단 ↗ 배지 + "Opening" 라벨(충전 게이지) / top-right ↗ badge + "Opening" label (charge gauge) */}
              <span className="card-open-wrap" aria-hidden="true">
                <span className="card-open-badge">
                  <span className="card-open-arrow">↗</span>
                </span>
                <span className="card-open-label">{projects.openingLabel}</span>
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* Contact — 최종 CTA: 대형 헤딩 + 이메일/복사/GitHub */}
      {/* Contact — final CTA: large heading + email/copy/GitHub */}
      <section
        id="contact"
        className="reveal mt-60 flex flex-col items-center text-center"
      >
        <span className="label-chip mb-8">{contact.label}</span>
        <h2 className="display text-[13vw] leading-[0.9] tracking-tighter md:text-[9vw]">
          {contact.heading.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-8 max-w-md text-base text-soft md:text-lg">
          {contact.desc}
        </p>

        {/* 이메일 보내기(마그네틱) + 복사 버튼 / send email (magnetic) + copy button */}
        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
          <MagneticButton
            as="a"
            href={`mailto:${CONTACT_EMAIL}`}
            className="pill pill-solid px-10 py-5 text-base font-semibold md:text-lg"
          >
            {contact.cta}
            <span aria-hidden="true">↗</span>
          </MagneticButton>
          <button
            type="button"
            onClick={copyEmail}
            className="pill pill-outline px-8 py-5 text-base font-medium md:text-lg"
          >
            {copied ? contact.copied : CONTACT_EMAIL}
          </button>
        </div>

        {/* GitHub 링크 / GitHub link */}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex flex-col items-center gap-1.5 text-sm text-soft transition-colors hover:text-accent"
        >
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            {contact.githubLabel} ↗
          </span>
          <span>{contact.githubDesc}</span>
        </a>
      </section>

      {/* 프로젝트 상세 모달 — 호버 1.4초 유지 또는 클릭 시 오픈(카드에서 FLIP 확대) */}
      {/* Project detail modal — opens after a 1.4s hover dwell or on click (FLIP-expands from the card) */}
      {projModal !== null && (
        <ProjectModal
          key={projModal.id}
          open={projModal.open}
          project={orderedProjects[projModal.index]}
          labels={projects.modal}
          gradient={PROJECT_GRADIENTS[projModal.index % PROJECT_GRADIENTS.length]}
          origin={projModal.origin}
          onClose={() => setProjModal(null)}
        />
      )}
    </div>
  );
}
