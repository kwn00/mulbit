import { Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

export default function OneTint() {
  return (
    <Toolbar aria-label="일정" style={{ width: "100%" }}>
      <ToolbarButton>취소</ToolbarButton>
      <ToolbarSpacer />
      <ToolbarButton>초대</ToolbarButton>
      <ToolbarButton variant="brandSolid">저장</ToolbarButton>
    </Toolbar>
  );
}
