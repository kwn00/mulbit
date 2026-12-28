import { useState } from "react";
import { ActionButton, Menu, snackbar } from "@mulbit/react";
import { CopyGlyph, FolderGlyph, MoreGlyph, ShareGlyph, TrashGlyph } from "../glyphs.tsx";

/** A round button that turns into its menu. */
export function More() {
  const [order, setOrder] = useState("new");
  return (
    <Menu.Root>
      <Menu.Trigger render={<ActionButton className="more-button" variant="glass" size="large" icon={<MoreGlyph />} aria-label="더 보기" />} />
      <Menu.Content align="center">
        <Menu.Item prefixIcon={<ShareGlyph />} onClick={() => snackbar("링크를 복사했어요")}>
          공유하기
        </Menu.Item>
        <Menu.Item prefixIcon={<CopyGlyph />}>복제하기</Menu.Item>
        <Menu.Item prefixIcon={<FolderGlyph />}>앨범에 담기</Menu.Item>
        <Menu.Separator />
        <Menu.RadioGroup value={order} onValueChange={setOrder}>
          <Menu.RadioItem value="new">최근 순</Menu.RadioItem>
          <Menu.RadioItem value="name">이름 순</Menu.RadioItem>
        </Menu.RadioGroup>
        <Menu.Separator />
        <Menu.Item tone="critical" prefixIcon={<TrashGlyph />}>
          지우기
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}
