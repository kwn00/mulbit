import { type CSSProperties, useRef, useState } from "react";
import { ActionButton, Sidebar } from "@mulbit/react";
import { ALBUMS, Cover } from "../covers.tsx";
import { ClockGlyph, HomeGlyph, LibraryGlyph, NewGlyph, PeopleGlyph, RadioGlyph, SidebarGlyph, SongGlyph } from "../glyphs.tsx";
import { useDrift } from "../use-drift.ts";

const SHELF = [...ALBUMS, ...ALBUMS.slice(4), ...ALBUMS.slice(0, 4)];

/** An app whose pictures go on beneath the pane at its side, which takes on their colours. */
export function Library() {
  const [page, setPage] = useState("home");
  const shelf = useRef<HTMLDivElement>(null);
  useDrift(shelf, { along: "x", from: 300, reach: 1500, takes: 12000, rests: 1200 });
  return (
    <Sidebar.Root className="library" position="absolute" value={page} onValueChange={setPage} style={{ "--mulbit-window-radius": "36px" } as CSSProperties}>
      <Sidebar.Content aria-label="음악 보관함">
        <Sidebar.Header title="물결 음악">
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Body>
          <Sidebar.Group>
            <Sidebar.Item value="home" icon={<HomeGlyph />}>홈</Sidebar.Item>
            <Sidebar.Item value="new" icon={<NewGlyph />} suffix={12}>새 음악</Sidebar.Item>
            <Sidebar.Item value="radio" icon={<RadioGlyph />}>라디오</Sidebar.Item>
          </Sidebar.Group>
          <Sidebar.Group label="보관함" collapsible>
            <Sidebar.Item value="recent" icon={<ClockGlyph />}>최근 들은 곡</Sidebar.Item>
            <Sidebar.Item value="artists" icon={<PeopleGlyph />}>음악가</Sidebar.Item>
            <Sidebar.Item value="albums" icon={<LibraryGlyph />}>앨범</Sidebar.Item>
            <Sidebar.Item value="songs" icon={<SongGlyph />}>노래</Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Body>
      </Sidebar.Content>
      <div className="library-page">
        <Sidebar.Trigger hideWhenOpen render={<ActionButton className="library-open" variant="glass" icon={<SidebarGlyph />} />} />
        <div ref={shelf} className="library-shelf" role="region" aria-label="앨범" tabIndex={0}>
          {SHELF.map(({ art }, i) => (
            <Cover key={i} name={art} />
          ))}
        </div>
      </div>
    </Sidebar.Root>
  );
}
