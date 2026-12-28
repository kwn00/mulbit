import { ScrollEdge, Text } from "@mulbit/react";

const pictures = ["reef-night", "dusk", "mist", "leaf"];
/** 사진 위의 글자는 유리가 아니므로, 어두운 사진 위에서 흰색으로 바꾸는 일은 직접 적는다. */
const css = `
  .album-title { transition: color .3s }
  :has(> [data-over-dark]) > .album-title { color: var(--mulbit-color-fg-on-media) }
`;

export default function OverPicture() {
  return (
    <div tabIndex={0} style={{ width: "min(100%, 360px)", height: 440, borderRadius: 40, overflowY: "auto", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <style>{css}</style>
      <header style={{ position: "sticky", top: 0, zIndex: 1, height: 64, padding: "18px 24px" }}>
        <ScrollEdge />
        <Text as="h3" className="album-title" textStyle="t7" weight="bold" style={{ margin: 0 }}>
          밤에서 아침까지
        </Text>
      </header>
      <div style={{ marginBlockStart: -64 }}>
        {pictures.map((picture) => (
          <img key={picture} src={`./bg/${picture}.webp`} alt="" style={{ display: "block", width: "100%", height: 300, objectFit: "cover" }} />
        ))}
      </div>
    </div>
  );
}
