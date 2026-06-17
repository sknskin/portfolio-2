import type { Metadata } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { THEME_STORAGE_KEY } from "@/lib/theme-constants";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollTopButton from "@/components/ScrollTopButton";

// 본문/UI 폰트 — DESIGN_4의 기하학적 그로테스크 Space Grotesk
// Body/UI font — Space Grotesk, DESIGN_4's geometric grotesque
const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// 디스플레이(거대 워드마크/대형 헤딩) 폰트 — DESIGN_1의 무거운 그로테스크 Archivo
// Display font (giant wordmark / large headings) — Archivo, DESIGN_1's heavy grotesque
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

// 링크 미리보기(SNS/메신저)용 OG·Twitter 메타데이터 포함
// Includes OG & Twitter metadata for link previews (social/messengers)
export const metadata: Metadata = {
  // 브라우저 탭 제목 / browser tab title
  title: "Portfolio",
  description:
    "Portfolio of Han Do Hee — a full-stack developer building reliable services across financial and public SI/SM projects with AI and modern web technologies.",
  openGraph: {
    title: "Han Do Hee — Full-Stack Developer",
    description:
      "Portfolio of Han Do Hee — a full-stack developer building reliable services across financial and public SI/SM projects with AI and modern web technologies.",
    siteName: "Han Do Hee — Portfolio",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Han Do Hee — Full-Stack Developer",
    description:
      "Portfolio of Han Do Hee — a full-stack developer building reliable services across financial and public SI/SM projects with AI and modern web technologies.",
  },
};

// 첫 페인트 전에 저장된 테마를 html에 심어 깜빡임(FOUC)을 방지하는 인라인 스크립트
// Inline script that applies the saved theme to <html> before first paint to avoid FOUC
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var saved = window.localStorage.getItem("${THEME_STORAGE_KEY}");
    // 기본값은 라이트 모드 — 저장된 선택만 존중하고, 없으면 시스템 설정과 무관하게 light
    // Default to light mode — respect a saved choice only; otherwise light regardless of the system setting
    var theme = saved === "dark" || saved === "light" ? saved : "light";
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = "light";
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${grotesk.variable} ${archivo.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        {/* 테마 + 언어(한/영) 컨텍스트 + Lenis 부드러운 스크롤로 전체를 감쌈 */}
        {/* Wrap everything in the theme + language (KO/EN) contexts + Lenis smooth-scroll */}
        <ThemeProvider>
          <LanguageProvider>
            <SmoothScroll>
              <Header />
              <main>{children}</main>
              <Footer />
              <ScrollTopButton />
            </SmoothScroll>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
