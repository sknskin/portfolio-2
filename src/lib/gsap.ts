// GSAP 플러그인 등록을 한 곳에서 처리 — 클라이언트에서만 실행
// Centralize GSAP plugin registration — runs on the client only
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// 브라우저 환경에서만 플러그인 등록 (SSR 중복 등록 방지)
// Register plugins only in the browser (avoid duplicate registration during SSR)
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
