import { GlassSurface, Pagination } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <GlassSurface material="thick" shape="pill" style={{ width: 216, padding: 6 }}>
      <Pagination count={4} defaultPage={2} />
    </GlassSurface>
  );
}
