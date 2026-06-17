import { Fragment } from "react";

// ® 기호를 작은 위첨자로 렌더링하는 텍스트 컴포넌트
// (EMSEC® 같은 등록상표 표기를 본문 크기 그대로 두지 않고 타이포그래피 관례대로 줄임)
// Text component that renders ® as a small superscript
// (typographic convention for registered marks like EMSEC® instead of full-size glyphs)
interface RegTextProps {
  text: string;
}

export default function RegText({ text }: RegTextProps) {
  const parts = text.split("®");

  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part}
          {index < parts.length - 1 && (
            <sup className="align-super text-[0.42em] leading-none">®</sup>
          )}
        </Fragment>
      ))}
    </>
  );
}
