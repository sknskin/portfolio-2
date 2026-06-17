# Portfolio — Han Do Hee

풀스택 개발자 한도희의 인터랙티브 원페이지 포트폴리오.
거대 워드마크 히어로(`DEVELOPER`가 네 번째 글자 `E`에서 잘리는 효과)와 라운드탑 콘텐츠 패널로 구성.

An interactive one-page portfolio for full-stack developer Han Do Hee.
Built around a giant wordmark hero (`DEVELOPER` clipped at the fourth letter `E`) and a rounded-top content panel.

## 기술 스택 / Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** — `@theme inline` 토큰 기반 라이트/다크 테마
- **GSAP + ScrollTrigger** — 스크롤 연동 모션 / scroll-driven motion
- **Lenis** — 스무스 스크롤(적응형 이징 섹션 내비게이션) / smooth scroll with adaptive-easing section navigation

## 주요 기능 / Features

- **풀스크린 히어로** — 그라데이션 워드마크(`DEVE|LOPER` 클립) + 스크롤 인디케이터
  / full-screen hero with a gradient wordmark clipped at the 4th `E` and a scroll indicator
- **소개 · 기술 · 프로젝트 · 연락처** — 단어별 색 채움, 기울기 정렬 카드, 프로젝트 상세 모달
  / about · skills · projects · contact with per-word fill, tilt-straighten cards, and a project detail modal
- **한/영 전환 + 라이트/다크 테마** — 단일 `SiteContent` 인터페이스로 양 언어 구조 동기화, FOUC 방지 프리페인트 스크립트
  / KO/EN i18n typed against one interface, plus a FOUC-free theme bootstrap
- **풀스크린 커튼 메뉴, 마그네틱 버튼, 1화면 정합 푸터**
  / full-screen curtain menu, magnetic buttons, exact-one-viewport footer

## 실행 / Run

```bash
npm install
npm run dev    # http://localhost:3000 (포트 사용 중이면 자동으로 다음 포트)
```

```bash
npm run build  # production build
npm run start  # serve the build
npm run lint   # eslint
```

## 구조 / Structure

```
src/
├── app/                  # App Router 진입점(layout·page·globals.css)
├── components/           # UI 컴포넌트
│   ├── sections/         #   Hero · ContentPanel(본문 섹션 시퀀스)
│   ├── ProjectModal.tsx  #   프로젝트 상세 모달 / project detail modal
│   └── ...               #   Header · Footer · Marquee · MagneticButton 등
├── data/site.ts          # 전체 사이트 콘텐츠(EN/KO) + 상수
└── lib/                  # gsap · lenis-store · i18n · theme
```

## 폰트 / Fonts

- **Archivo** — 디스플레이(워드마크·대형 헤딩) / display
- **Space Grotesk** — 본문·UI / body & UI
