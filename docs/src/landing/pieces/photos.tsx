import { useRef, useState } from "react";
import { ActionButton, ButtonGroup, ButtonGroupItem, GlassSurface, snackbar } from "@mulbit/react";
import { BackGlyph, ForthGlyph, HeartFullGlyph, HeartGlyph, ShareGlyph } from "../glyphs.tsx";
import { useDrift } from "../use-drift.ts";

const PHOTOS = [
  { file: "dawn", name: "새벽" },
  { file: "reef-night", name: "밤바다" },
  { file: "patchwork", name: "조각보" },
  { file: "dusk", name: "노을" },
  { file: "mist", name: "안개" },
  { file: "reef", name: "물빛" },
];

/** Pictures of day and night that pass beneath the buttons. Each button turns when its own ground does. */
export function Photos() {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [liked, setLiked] = useState<string[]>([]);
  useDrift(strip, { along: "x", reach: 9999, takes: 26000, rests: 700 });
  const photo = PHOTOS[at]!;
  const go = (by: number) => {
    const node = strip.current!;
    node.scrollTo({ left: Math.max(0, Math.min(PHOTOS.length - 1, at + by)) * node.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <div className="photos">
      <div
        ref={strip}
        className="photos-strip"
        role="region"
        aria-label="사진"
        tabIndex={0}
        onScroll={(event) => setAt(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {PHOTOS.map(({ file, name }) => (
          <img key={file} src={`./bg/${file}.webp`} alt={name} draggable={false} />
        ))}
      </div>
      <ActionButton className="photos-back" variant="glass" size="large" icon={<BackGlyph />} aria-label="이전 사진" onClick={() => go(-1)} />
      <ActionButton className="photos-forth" variant="glass" size="large" icon={<ForthGlyph />} aria-label="다음 사진" onClick={() => go(1)} />
      <GlassSurface className="photos-name" material="thin" shape="pill">
        {photo.name}
      </GlassSurface>
      <ButtonGroup className="photos-tools" aria-label="사진 도구">
        <ButtonGroupItem
          icon={liked.includes(photo.file) ? <HeartFullGlyph /> : <HeartGlyph />}
          aria-label="좋아요"
          pressed={liked.includes(photo.file)}
          onPressedChange={(on) => setLiked(on ? [...liked, photo.file] : liked.filter((each) => each !== photo.file))}
        />
        <ButtonGroupItem icon={<ShareGlyph />} aria-label="공유" onClick={() => snackbar("링크를 복사했어요")} />
      </ButtonGroup>
    </div>
  );
}
