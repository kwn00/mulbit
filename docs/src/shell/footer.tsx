import { Mark } from "../icons.tsx";

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <Mark width="22" height="22" />
        <p>MIT 라이선스로 자유롭게 쓸 수 있어요.</p>
      </div>
      <nav aria-label="바닥글">
        <a href="#installation">설치</a>
        <a href="#components">컴포넌트</a>
        <a href="#browser-support">브라우저 지원</a>
        <a href="#changelog">변경 기록</a>
        <a href="./llms.txt">llms.txt</a>
      </nav>
    </footer>
  );
}
