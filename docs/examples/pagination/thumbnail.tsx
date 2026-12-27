import { GlassSurface, Pagination } from "mulbit";

export default function Thumbnail() {
  return (
    <GlassSurface shape="pill" style={{ width: 216, padding: 6 }}>
      <Pagination count={4} defaultPage={2} />
    </GlassSurface>
  );
}
