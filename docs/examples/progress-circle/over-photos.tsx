import { ProgressCircle } from "@mulbit/react";

const photos = [
  { name: "노을", colours: "#ffd9a8, #ff8a6b 55%, #8a5bd6" },
  { name: "바다", colours: "#c9f3f5, #4fb7d6 55%, #1d5fa8", uploaded: 62 },
  { name: "숲", colours: "#eaf3b8, #7cc07a 55%, #22665a", uploaded: 18 },
];

export default function OverPhotos() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 132px))", gap: 10, justifyContent: "center", width: "100%" }}>
      {photos.map(({ name, colours, uploaded }) => (
        <div
          key={name}
          style={{
            position: "relative",
            display: "grid",
            placeItems: "center",
            aspectRatio: "1",
            borderRadius: 24,
            overflow: "hidden",
            color: "var(--mulbit-color-fg-on-media)",
            background: `linear-gradient(170deg, ${colours})`,
          }}
        >
          {uploaded !== undefined && (
            <>
              <span style={{ position: "absolute", inset: 0, background: "var(--mulbit-material-dim)" }} />
              <ProgressCircle tone="inherit" value={uploaded} aria-label={`${name} 사진 올리는 중`} style={{ position: "relative" }} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}
