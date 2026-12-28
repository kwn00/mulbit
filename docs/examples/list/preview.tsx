import { useState } from "react";
import { List, ListHeader, ListItem, Switch } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const chevron = icon("M9.5 6l6 6-6 6");

/** 회색 바탕의 화면 한 부분 */
const screen = { width: "min(100%, 404px)", padding: "8px 12px 12px", borderRadius: 36, background: "var(--mulbit-color-bg-layer-basement)" };

export default function Preview() {
  const [quiet, setQuiet] = useState(true);

  return (
    <div style={screen}>
      <ListHeader id="device">이 기기</ListHeader>
      <List variant="inset" aria-labelledby="device">
        <ListItem
          href="#list"
          prefix={icon("M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.5a4.2 4.2 0 0 1 6 0M12 20h.01")}
          title="Wi-Fi"
          suffix={<>물빛 카페 {chevron}</>}
        />
        <ListItem
          render={<label htmlFor="quiet" />}
          prefix={icon("M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z")}
          title="방해 금지"
          suffix={<Switch id="quiet" checked={quiet} onCheckedChange={setQuiet} />}
        />
        <ListItem
          href="#list"
          prefix={icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.6 3.7-5.5 7.5-5.5s6.9 1.9 7.5 5.5")}
          title="계정"
          description="프로필, 비밀번호, 로그인한 기기"
          suffix={chevron}
        />
      </List>
    </div>
  );
}
