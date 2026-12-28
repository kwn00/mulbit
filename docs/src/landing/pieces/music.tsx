import { useRef, useState } from "react";
import { BottomNavigation } from "@mulbit/react";
import { ALBUMS, Cover } from "../covers.tsx";
import { HomeGlyph, LibraryGlyph, NewGlyph, NextGlyph, PauseGlyph, PlayGlyph, RadioGlyph } from "../glyphs.tsx";
import { useDrift } from "../use-drift.ts";

/** On a phone it is short, or the page would be held up by it. */
const SHELF = [...ALBUMS, ...ALBUMS.slice(3), ...ALBUMS.slice(0, 3)].slice(0, innerWidth < 720 ? 10 : undefined);

/** A bar with what is playing over it, and covers that scroll beneath. */
export function Music() {
  const shelf = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<string | null>("home");
  const [song, setSong] = useState(1);
  const [playing, setPlaying] = useState(true);
  useDrift(shelf, { along: "y", reach: 520, takes: 5200, rests: 1500 });
  const album = ALBUMS[song]!;
  return (
    <div className="music">
      <div ref={shelf} className="music-shelf">
        {SHELF.map(({ art, title, by }, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setSong(i < ALBUMS.length ? i : (i + 3) % ALBUMS.length);
              setPlaying(true);
            }}
          >
            <Cover name={art} />
            <strong>{title}</strong>
            <span>{by}</span>
          </button>
        ))}
      </div>
      <BottomNavigation.Root
        className="music-bar"
        aria-label="음악 앱"
        position="static"
        value={tab}
        onValueChange={setTab}
        scroller={shelf}
        minimizeOnScroll
        trailing={<BottomNavigation.Search placeholder="노래, 음악가" />}
        accessory={({ minimized }) => (
          <div className="music-now">
            <Cover name={album.art} />
            <span>
              <strong>{album.title}</strong>
              {!minimized && <small>{album.by}</small>}
            </span>
            <button type="button" aria-label={playing ? "멈추기" : "재생"} onClick={() => setPlaying(!playing)}>
              {playing ? <PauseGlyph /> : <PlayGlyph />}
            </button>
            {!minimized && (
              <button type="button" aria-label="다음 곡" onClick={() => setSong((song + 1) % ALBUMS.length)}>
                <NextGlyph />
              </button>
            )}
          </div>
        )}
      >
        <BottomNavigation.Item value="home" icon={<HomeGlyph />}>
          홈
        </BottomNavigation.Item>
        <BottomNavigation.Item value="new" icon={<NewGlyph />}>
          새 음악
        </BottomNavigation.Item>
        <BottomNavigation.Item value="radio" icon={<RadioGlyph />}>
          라디오
        </BottomNavigation.Item>
        <BottomNavigation.Item value="library" icon={<LibraryGlyph />}>
          보관함
        </BottomNavigation.Item>
      </BottomNavigation.Root>
    </div>
  );
}
