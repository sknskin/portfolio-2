// 사이트 전역 콘텐츠 — 한국어/영어 이중언어 포트폴리오 (한도희 / Han Do Hee)
// ELDO_DESIGN_7의 디자인 인프라 위에 포트폴리오 콘텐츠를 얹는다.
// Site-wide content — bilingual Korean/English portfolio (Han Do Hee).
// Portfolio content riding on top of ELDO_DESIGN_7's design infrastructure.

// 지원 언어 / Supported locales
export type Locale = "en" | "ko";

// 히어로 워드마크 — 거대 타이포로 노출, 네 번째 글자 "E"에서 잘린다 (DEVE|LOPER)
// Hero wordmark — shown as giant type, clipped at the fourth letter "E" (DEVE|LOPER)
export const BRAND = "DEVELOPER";

// 연락처 등 언어 공통 상수 / Locale-independent contact constants
export const CONTACT_EMAIL = "sknskin@naver.com";
export const CONTACT_PHONE = "010-7455-4829";
export const GITHUB_URL = "https://github.com/sknskin";

// 네비게이션 항목 / navigation item
export interface NavItem {
  label: string;
  href: string;
}

// 통계 지표 / headline stat
export interface Stat {
  value: string;
  label: string;
}

// 기술 그룹 카드 / skill group card
export interface SkillGroup {
  name: string;
  items: string[];
}

// 학력 항목 / education item
export interface EducationItem {
  school: string;
  major?: string;
  period: string;
  status: string;
}

// 프로젝트 항목 — 카드 + 상세 모달 공용
// Project item — shared by the card and the detail modal
export interface ProjectItem {
  title: string;
  period: string;
  role: string;
  // 한 줄 핵심 요약 — 카드/모달 인트로에 노출 / one-line key summary — shown on the card & modal intro
  summary: string;
  // 모달 본문 개요 단락 — 프로젝트 맥락을 풀어 설명 / modal overview paragraph — elaborates the project context
  overview: string;
  details: string[];
  features: string[];
  techs: string[];
}

// 프로젝트 모달 UI 라벨 / project-modal UI labels
export interface ProjectModalLabels {
  period: string;
  role: string;
  overview: string;
  details: string;
  features: string;
  tech: string;
  close: string;
}

export interface SiteContent {
  nav: NavItem[];
  // 헤더 커튼 메뉴 — 대형 타이포로 펼쳐지는 섹션 미리보기
  // Header curtain menu — section preview unfolding in large typography
  menu: string[];
  hero: { heading: string; signature: string };
  // 패널 도입부 핵심 선언 (단어별 색 채움) / opening core statement (per-word fill)
  band: string;
  stats: Stat[];
  marquee: string[];
  about: {
    label: string;
    heading: string;
    intro: string;
    educationLabel: string;
    education: EducationItem[];
  };
  skills: {
    label: string;
    heading: string;
    subhead: string;
    groups: SkillGroup[];
  };
  projects: {
    label: string;
    heading: string;
    subhead: string;
    items: ProjectItem[];
    viewDetail: string;
    // 카드 그리드 우측 상단 호버 이벤트 안내 / hover-event hint at the grid's top-right
    hoverHint: string;
    // 호버 게이지 충전 중 라벨 / label while the hover gauge charges
    openingLabel: string;
    modal: ProjectModalLabels;
  };
  contact: {
    label: string;
    heading: string[];
    cta: string;
    desc: string;
    emailLabel: string;
    githubLabel: string;
    githubDesc: string;
    copied: string;
  };
  footer: {
    getInTouch: string;
    collab: string;
    rights: string;
  };
}

// 영어 콘텐츠 / English content
const EN: SiteContent = {
  nav: [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  menu: ["ABOUT", "SKILLS", "PROJECTS", "CONTACT", "GITHUB"],
  hero: { heading: "Han Do Hee — Full-Stack Developer", signature: "Portfolio" },
  band: "I turn hands-on SI/SM experience into reliable solutions and services.",
  stats: [
    { value: "3+", label: "Years building SI / SM systems" },
    { value: "5", label: "Projects — delivered & ongoing" },
    { value: "Full", label: "Stack — front to back" },
    { value: "AI", label: "+ modern web focus" },
  ],
  marquee: [
    "JAVA · SPRING · SPRING BOOT",
    "VUE.JS · TYPESCRIPT · NODE.JS",
    "POSTGRESQL · ORACLE · MYSQL",
    "DOCKER · JENKINS · NAVER CLOUD",
    "FINANCIAL & PUBLIC SI / SM",
    "FULL-STACK DEVELOPMENT",
  ],
  about: {
    label: "About",
    heading: "Building better services",
    intro:
      "Hello! I am a full-stack developer passionate about web development. I enjoy building user-centered services, and I always find joy in learning and applying new technologies. Based on hands-on experience from financial and public SI/SM projects, I combine AI and modern web technologies to build better services.",
    educationLabel: "Education",
    education: [
      {
        school: "Chung-Ang University (Seoul Campus)",
        major: "English Language & Literature",
        period: "2012 - 2021",
        status: "Graduated",
      },
    ],
  },
  skills: {
    label: "Skills",
    heading: "What I work with",
    subhead:
      "A full-stack toolkit shaped across financial and public enterprise systems — from legacy frameworks to modern web and cloud.",
    groups: [
      { name: "Frontend", items: ["React", "Next.js", "Vue.js", "Tailwind CSS", "JSP", "Nexacro", "xFrame5"] },
      { name: "Backend", items: ["NestJS", "Node.js", "Java", "Spring", "Spring Boot", "Prisma", "Python"] },
      { name: "Database", items: ["PostgreSQL", "MySQL", "MongoDB", "Oracle"] },
      { name: "DevOps", items: ["Docker", "Turborepo", "Naver Cloud", "Jenkins", "Jeus"] },
      { name: "Language", items: ["TypeScript", "JavaScript", "Java", "Python", "SQL"] },
      { name: "AI", items: ["Claude Code", "Claude (Anthropic)", "MCP"] },
    ],
  },
  projects: {
    label: "Experience",
    heading: "Experience",
    subhead:
      "From a fintech product back-office to enterprise SI/SM projects across finance and the public sector — delivered end to end, from core banking integration to admin back-offices.",
    viewDetail: "View details",
    hoverHint: "Hold your cursor on a card for a moment — it opens into the full detail.",
    openingLabel: "Opening",
    modal: {
      period: "Period",
      role: "Role",
      overview: "Overview",
      details: "Details",
      features: "Key features",
      tech: "Tech stack",
      close: "Close",
    },
    items: [
      {
        title: "Greta — ELDO Platform (BO & FO)",
        period: "2026.04 - Present",
        role: "Full-Stack Developer (Greta, in-house)",
        summary:
          "Full-stack development of the entire ELDO investment-data platform — back-office and front-office",
        overview:
          "ELDO is an investment-data platform that classifies and values listed companies across the U.S., Korea, and Japan with AI/ML, and this project covers the whole service — both the back-office (BO) and the front-office (FO). The API server (NestJS) and the front-end (Next.js) are organized as a Turborepo + pnpm monorepo, with data managed through Prisma and PostgreSQL. I build it full-stack, end to end — from EMSEC/EMTEC classification data entry, review, and visualization to company list, filtering, and cross-table exploration, chart-based dashboards, and Excel/PDF report export.",
        details: [
          "Developing the EMSEC/EMTEC company-classification management and visualization screens.",
          "Building company list, filtering, and cross-table data-exploration UIs.",
          "Implementing chart-based data visualization and Excel/PDF report export.",
          "Building the NestJS + Prisma + PostgreSQL API with JWT authentication.",
        ],
        features: [
          "Turborepo + pnpm monorepo full-stack development",
          "Light/dark theme & responsive (mobile/tablet) support",
          "Data visualization (ECharts) & report export",
        ],
        techs: [
          "TypeScript",
          "NestJS",
          "Next.js",
          "React",
          "Prisma",
          "PostgreSQL",
          "Tailwind CSS",
          "Turborepo",
        ],
      },
      {
        title: "Gyeonggi Credit Guarantee Foundation — Maintenance",
        period: "2023.04 - 2024.05",
        role: "Full-Stack Developer",
        summary:
          "Responsible for business-management module development in the IT Strategy Division.",
        overview:
          "As part of the IT Strategy Division at the Gyeonggi Credit Guarantee Foundation, I maintained the existing business-management system. Alongside UI changes and closing-procedure updates, I newly developed socket-based messaging for next-generation project integration and implemented a Coocon solution integration for added payment-specification items. The work ran on a Spring, Nexacro, Oracle, Jenkins, and Jeus stack.",
        details: [
          "Maintained the existing project including UI modifications and closing-procedure updates.",
          "Developed a new socket messaging system for next-generation project integration.",
          "Developed Coocon solution integration and new messaging for payment-specification additions.",
        ],
        features: [
          "REST API design & implementation",
          "Real-time data synchronization",
        ],
        techs: ["Spring", "Nexacro", "Oracle", "Jenkins", "Jeus"],
      },
      {
        title: "Donga Publishing — AI Textbook",
        period: "2024.06 - 2024.12",
        role: "Full-Stack Developer",
        summary:
          "Responsible for admin back-office development within the consortium.",
        overview:
          "Within the Donga Publishing AI Textbook consortium, I was responsible for the admin back-office (BO). I developed the full set of admin screens — education management, inquiries, and statistics — and handled statistics query tuning and overall post-maintenance of the BO. The system integrated with external systems via an MSA approach and delivered statistics data through Naver Cloud, built on Spring Boot, Vue.js, MySQL, and MongoDB.",
        details: [
          "Developed full admin pages including education management, inquiries, and statistics.",
          "Statistics query tuning and overall admin back-office post-maintenance.",
        ],
        features: [
          "MSA-based integration with external systems",
          "Statistics data delivery via Naver Cloud",
        ],
        techs: ["Spring Boot", "Vue.js", "MySQL", "MongoDB", "Naver Cloud", "Jenkins"],
      },
      {
        title: "Lifelong Education Institute — Upgrade",
        period: "2024.12 - 2025.05",
        role: "Full-Stack Developer",
        summary: "Website upgrade and existing business-logic improvements.",
        overview:
          "This project upgraded the Lifelong Education Institute website and improved its existing business logic. I carried out a full upgrade — including server scaling and DB migration — and improved core business logic such as the voucher lottery system. It covered a responsive mobile app, a push-notification system, and integration with multiple authentication solutions, on an eGovFramework, JSP, Oracle, and Jeus stack.",
        details: [
          "Full project upgrade including server scaling and DB migration.",
          "Improved core business logic such as the voucher lottery system.",
        ],
        features: [
          "Responsive mobile application",
          "Push notification system",
          "Integration with multiple authentication solutions",
        ],
        techs: ["eGovFramework", "JSP", "Oracle", "Jeus"],
      },
      {
        title: "Korea Inclusive Finance Agency — MyData Integration",
        period: "2025.05 - 2025.12",
        role: "Full-Stack Developer",
        summary:
          "MyData integration development and dormant-deposit core-banking system upgrade.",
        overview:
          "This project connected the Korea Inclusive Finance Agency's dormant-deposit core-banking system to a MyData service. I developed the MyData integration with the Korea Financial Telecommunications & Clearings Institute and newly built and upgraded the dormant-deposit core-banking system accordingly. The work spanned internal-network interfaces, batch and scheduler jobs, and integration with external institutional systems, on a Custom Spring Framework / Spring Boot backend with xFrame5 and Vue.js screens over PostgreSQL and Oracle.",
        details: [
          "Developed the MyData integration service with the Korea Financial Telecommunications & Clearings Institute.",
          "New development and upgrade of the dormant-deposit core-banking system for MyData.",
          "Developed new UI screens for the dormant-deposit core banking.",
          "General web UI improvements and upgrades.",
        ],
        features: [
          "Internal-network interface development",
          "Batch processing and scheduler implementation",
          "Integration with external institutional systems",
        ],
        techs: [
          "Custom Spring Framework",
          "Spring Boot",
          "xFrame5",
          "Vue.js",
          "PostgreSQL",
          "Oracle",
          "Jenkins",
          "Jeus",
        ],
      },
    ],
  },
  contact: {
    label: "Contact",
    heading: ["Let's build", "together"],
    cta: "Send Email",
    desc: "Feel free to reach out for project collaboration or job inquiries.",
    emailLabel: "Email",
    githubLabel: "GitHub",
    githubDesc: "Check out my project source code and personal works.",
    copied: "Copied to clipboard!",
  },
  footer: {
    getInTouch: "Get in touch",
    collab:
      "Always open to project collaboration, new opportunities, and a good conversation.",
    rights: "© 2026 Han Do Hee. All rights reserved.",
  },
};

// 한국어 콘텐츠 / Korean content
const KO: SiteContent = {
  nav: [
    { label: "소개", href: "#about" },
    { label: "기술", href: "#skills" },
    { label: "프로젝트", href: "#projects" },
    { label: "연락처", href: "#contact" },
  ],
  menu: ["소개", "기술", "프로젝트", "연락처", "GITHUB"],
  hero: { heading: "한도희 — 풀스택 개발자", signature: "Portfolio" },
  // "신뢰할 수 있는"을 NBSP로 묶어 "수 / 있는"으로 분산되지 않게 한 단위로 줄바꿈
  // Bind "신뢰할 수 있는" with NBSPs so it wraps as one unit (never split as "수 / 있는")
  band: "현장에서 쌓은 SI/SM 경험을 신뢰할 수 있는 솔루션/서비스로 만듭니다.",
  stats: [
    { value: "3+", label: "SI / SM 시스템 개발 경력" },
    { value: "5", label: "수행·진행 중 프로젝트" },
    { value: "Full", label: "프론트부터 백까지 풀스택" },
    { value: "AI", label: "+ 모던 웹 기술 지향" },
  ],
  marquee: [
    "JAVA · SPRING · SPRING BOOT",
    "VUE.JS · TYPESCRIPT · NODE.JS",
    "POSTGRESQL · ORACLE · MYSQL",
    "DOCKER · JENKINS · NAVER CLOUD",
    "금융 · 공공 SI / SM",
    "풀스택 개발",
  ],
  about: {
    label: "소개",
    heading: "더 나은 서비스를 만듭니다",
    intro:
      "안녕하세요! 저는 웹 개발에 열정을 가진 풀스택 개발자입니다. 사용자 중심의 서비스를 만드는 것을 좋아하고, 새로운 기술을 배우고 적용하는 것에 항상 즐거움을 느낍니다. 금융·공공 SI/SM 프로젝트에서 쌓은 실무 역량을 기반으로, AI와 모던 웹 기술을 접목하여 더 나은 서비스를 만들어갑니다.",
    educationLabel: "학력",
    education: [
      {
        school: "중앙대학교 서울캠퍼스",
        major: "영어영문학과",
        period: "2012 - 2021",
        status: "졸업",
      },
    ],
  },
  skills: {
    label: "기술",
    heading: "사용하는 기술",
    subhead:
      "금융·공공 엔터프라이즈 시스템에서 다져온 풀스택 역량 — 레거시 프레임워크부터 모던 웹·클라우드까지.",
    groups: [
      { name: "Frontend", items: ["React", "Next.js", "Vue.js", "Tailwind CSS", "JSP", "Nexacro", "xFrame5"] },
      { name: "Backend", items: ["NestJS", "Node.js", "Java", "Spring", "Spring Boot", "Prisma", "Python"] },
      { name: "Database", items: ["PostgreSQL", "MySQL", "MongoDB", "Oracle"] },
      { name: "DevOps", items: ["Docker", "Turborepo", "Naver Cloud", "Jenkins", "Jeus"] },
      { name: "Language", items: ["TypeScript", "JavaScript", "Java", "Python", "SQL"] },
      { name: "AI", items: ["Claude Code", "Claude (Anthropic)", "MCP"] },
    ],
  },
  projects: {
    label: "프로젝트 이력",
    heading: "프로젝트 이력",
    subhead:
      "핀테크 프로덕트 백오피스부터 금융·공공 엔터프라이즈 SI/SM까지 — 계정계 연계부터 관리자 BO까지 처음부터 끝까지 수행합니다.",
    viewDetail: "상세 보기",
    hoverHint: "카드 위에 커서를 잠시 올려두면 상세 화면이 펼쳐집니다.",
    openingLabel: "여는 중",
    modal: {
      period: "기간",
      role: "역할",
      overview: "개요",
      details: "상세 내용",
      features: "주요 기능",
      tech: "기술 스택",
      close: "닫기",
    },
    items: [
      {
        title: "그레타(Greta) — ELDO 플랫폼 (BO·FO)",
        period: "2026.04 - 현재",
        role: "풀스택 개발자 (그레타 정직원)",
        summary: "ELDO 투자 데이터 플랫폼의 BO·FO 전체 풀스택 개발",
        overview:
          "ELDO는 미국·한국·일본 상장 기업을 AI/ML로 분류하고 가치를 평가하는 투자 데이터 플랫폼이며, 본 프로젝트는 백오피스(BO)와 프론트오피스(FO)를 아우르는 서비스 전반을 개발하는 일입니다. NestJS 기반 API 서버와 Next.js 프론트엔드를 Turborepo·pnpm 모노레포로 구성하고, Prisma와 PostgreSQL로 데이터를 관리합니다. EMSEC/EMTEC 분류 체계의 데이터 입력·검수·시각화부터 기업 리스트·필터·크로스테이블 탐색, 차트 기반 대시보드, Excel/PDF 리포트 추출까지 BO·FO 전반을 풀스택으로 개발하고 있습니다.",
        details: [
          "EMSEC/EMTEC 기업 분류 데이터 관리·시각화 화면 개발",
          "기업 리스트·필터·크로스테이블 등 데이터 탐색 UI 개발",
          "차트 기반 데이터 시각화 및 Excel/PDF 리포트 추출 기능 개발",
          "NestJS + Prisma + PostgreSQL 기반 API 및 JWT 인증 구현",
        ],
        features: [
          "Turborepo + pnpm 모노레포 풀스택 개발",
          "라이트/다크 테마 및 반응형(모바일/태블릿) 대응",
          "데이터 시각화(ECharts) 및 리포트 추출",
        ],
        techs: [
          "TypeScript",
          "NestJS",
          "Next.js",
          "React",
          "Prisma",
          "PostgreSQL",
          "Tailwind CSS",
          "Turborepo",
        ],
      },
      {
        title: "경기신용보증재단 유지보수",
        period: "2023.04 - 2024.05",
        role: "풀스택 개발자",
        summary: "IT전략부에서 경영관리 파트 개발 담당",
        overview:
          "경기신용보증재단 IT전략부 소속으로 경영관리 파트를 담당하며 기존 시스템을 유지보수한 프로젝트입니다. 화면 수정과 마감 프로시저 수정 등 유지보수와 함께, 차세대 프로젝트 연계를 위한 소켓 전문 통신을 신규 개발하고 지급 명세 항목 추가에 따른 쿠콘 솔루션 연계를 구현했습니다. Spring·Nexacro·Oracle·Jenkins·Jeus 환경에서 진행했습니다.",
        details: [
          "화면 수정 및 마감 프로시저 수정 등 기존 프로젝트 유지보수",
          "차세대 프로젝트 연계 관련 소켓 전문 신규 개발",
          "지급 명세 항목 추가에 따른 쿠콘 솔루션 연계 개발 및 관련 전문 신규 개발",
        ],
        features: ["REST API 설계 및 구현", "실시간 데이터 동기화"],
        techs: ["Spring", "Nexacro", "Oracle", "Jenkins", "Jeus"],
      },
      {
        title: "동아출판 AI 교과서",
        period: "2024.06 - 2024.12",
        role: "풀스택 개발자",
        summary: "컨소시엄에서 관리자 BO 개발 담당",
        overview:
          "동아출판 AI 교과서 컨소시엄에서 관리자 백오피스(BO)를 담당한 프로젝트입니다. 교육관리·문의사항·통계 등 관리자 화면 전체를 개발하고, 통계 쿼리 튜닝과 BO 전반의 사후관리를 수행했습니다. MSA 방식으로 타 시스템과 연계하고 Naver Cloud를 활용해 통계 데이터를 제공했으며, Spring Boot·Vue.js·MySQL·MongoDB 환경에서 진행했습니다.",
        details: [
          "교육관리, 문의사항, 통계 등 관리자 화면 전체 개발",
          "통계 쿼리 튜닝 및 관리자 BO 관련 전체 사후관리",
        ],
        features: ["MSA 방식으로 타 시스템과의 연계", "Naver Cloud를 활용한 통계 데이터 제공"],
        techs: ["Spring Boot", "Vue.js", "MySQL", "MongoDB", "Naver Cloud", "Jenkins"],
      },
      {
        title: "평생교육진흥원 고도화",
        period: "2024.12 - 2025.05",
        role: "풀스택 개발자",
        summary: "홈페이지 고도화 및 기존 비즈니스 로직 개선",
        overview:
          "평생교육진흥원 홈페이지를 고도화하고 기존 비즈니스 로직을 개선한 프로젝트입니다. 서버 증설과 DB 마이그레이션 등 프로젝트 전반을 고도화하고, 이용권 추첨과 같은 핵심 비즈니스 로직을 개선했습니다. 반응형 모바일 앱과 푸시 알림, 간편인증 등 여러 인증 솔루션 연동을 포함하며, eGovFramework·JSP·Oracle·Jeus 환경에서 진행했습니다.",
        details: [
          "서버 증설 등 프로젝트 전체 고도화 및 DB 마이그레이션",
          "이용권 추첨 등 주요 비즈니스 로직 개선",
        ],
        features: [
          "반응형 모바일 앱",
          "푸시 알림 시스템",
          "간편인증 등 여러 인증 솔루션 연동",
        ],
        techs: ["eGovFramework", "JSP", "Oracle", "Jeus"],
      },
      {
        title: "서민금융진흥원 휴면예금 마이데이터 연계",
        period: "2025.05 - 2025.12",
        role: "풀스택 개발자",
        summary: "마이데이터 연계 구축 및 휴면예금 계정계 고도화",
        overview:
          "서민금융진흥원의 휴면예금 계정계를 마이데이터 서비스와 연계하는 프로젝트입니다. 금융결제원과의 마이데이터 연계 서비스를 개발하고, 이에 맞춰 휴면예금 계정계를 신규 개발·고도화했습니다. 내부망 인터페이스와 배치·스케줄러, 타 기관 시스템 연계까지 계정계 전반을 다뤘으며, Custom Spring Framework·Spring Boot 백엔드와 xFrame5·Vue.js 화면, PostgreSQL·Oracle 데이터베이스 환경에서 진행했습니다.",
        details: [
          "마이데이터 금융결제원 연계 서비스 개발",
          "마이데이터 개발 관련 휴면예금 계정계 신규 개발 및 고도화",
          "휴면예금 계정계 신규 화면 개발",
          "기타 웹 화면 개선 및 고도화",
        ],
        features: [
          "내부망 인터페이스 작업",
          "배치 및 스케줄러 등 작업",
          "타 기관 시스템과의 연계 작업",
        ],
        techs: [
          "Custom Spring Framework",
          "Spring Boot",
          "xFrame5",
          "Vue.js",
          "PostgreSQL",
          "Oracle",
          "Jenkins",
          "Jeus",
        ],
      },
    ],
  },
  contact: {
    label: "연락처",
    heading: ["함께 만들어요"],
    cta: "이메일 보내기",
    desc: "프로젝트 협업이나 채용 관련 문의는 편하게 연락해 주세요.",
    emailLabel: "이메일",
    githubLabel: "GitHub",
    githubDesc: "프로젝트 소스 코드와 개인 작업물을 확인하실 수 있습니다.",
    copied: "클립보드에 복사되었습니다!",
  },
  footer: {
    getInTouch: "문의하기",
    collab: "프로젝트 협업, 새로운 기회, 그리고 좋은 대화에 언제나 열려 있습니다.",
    rights: "© 2026 한도희. All rights reserved.",
  },
};

// 언어별 콘텐츠 매핑 / Content map per locale
export const CONTENT: Record<Locale, SiteContent> = { en: EN, ko: KO };
