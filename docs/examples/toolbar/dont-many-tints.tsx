import { Toolbar, ToolbarButton, ToolbarSpacer } from "@mulbit/react";

export default function ManyTints() {
  return (
    <Toolbar aria-label="일정" style={{ width: "100%" }}>
      <ToolbarButton variant="criticalSolid">취소</ToolbarButton>
      <ToolbarSpacer />
      <ToolbarButton variant="brandSolid">초대</ToolbarButton>
      <ToolbarButton variant="brandSolid">저장</ToolbarButton>
    </Toolbar>
  );
}
