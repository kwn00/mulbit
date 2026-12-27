import { Pagination } from "../../../src/components/pagination/index.ts";

export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 600px)" }}>
      <div style={{ background: "var(--mulbit-color-bg-layer-default)", padding: "20px 0", borderRadius: 24, display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Pagination count={12} />
        <Pagination count={12} defaultPage={6} />
        <Pagination count={12} defaultPage={12} />
        <Pagination count={4} defaultPage={2} />
        <Pagination count={1284} defaultPage={642} />
        <Pagination count={12800} defaultPage={12400} />
        <Pagination count={40} defaultPage={20} siblings={2} renderLink={(page) => <a href={`#page-${page}`} />} />
      </div>
    </div>
  );
}
