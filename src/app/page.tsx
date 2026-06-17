import Hero from "@/components/sections/Hero";
import ContentPanel from "@/components/sections/ContentPanel";

// 홈 페이지 — 풀스크린 워드마크 히어로(DEVELOPER) 위로
// 포트폴리오 콘텐츠 패널(소개·기술·프로젝트·연락처)이 올라타는 구성
// Home page — fullscreen wordmark hero (DEVELOPER) with
// the portfolio content panel (about · skills · projects · contact) riding over it
export default function Home() {
  return (
    <>
      <Hero />
      <ContentPanel />
    </>
  );
}
