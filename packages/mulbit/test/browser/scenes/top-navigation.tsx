import { ActionButton } from "../../../src/components/action-button/index.ts";
import { TopNavigation, type TopNavigationRootProps } from "../../../src/components/top-navigation/index.ts";
import { CloseIcon, MoreIcon, SearchIcon } from "../../../src/icons.tsx";

const Share = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1" />
  </svg>
);
const words = "해 질 무렵 물가에 앉아 있으면 빛이 물결을 따라 천천히 흩어진다. 가까이 있는 것은 또렷하고 멀리 있는 것은 흐리다. ";

function Screen({ scrolled = 0, plain, ...props }: TopNavigationRootProps & { scrolled?: number; plain?: boolean }) {
  return (
    <div
      ref={(node) => void node?.scrollTo(0, scrolled)}
      tabIndex={0}
      style={{ height: 230, overflow: "auto", borderRadius: 24, background: plain ? "var(--mulbit-color-bg-layer-default)" : undefined, boxShadow: "0 0 0 1px #8884" }}
    >
      <TopNavigation.Root {...props} />
      <div style={{ padding: "4px 16px 40px", lineHeight: 1.7 }}>
        {[0, 1, 2, 3].map((at) => (
          <p key={at} style={{ margin: "0 0 12px" }}>
            {words.repeat(2)}
          </p>
        ))}
      </div>
    </div>
  );
}
const More = () => <TopNavigation.IconButton icon={<MoreIcon />} aria-label="더 보기" />;
const Send = () => <TopNavigation.IconButton icon={<Share />} aria-label="공유하기" />;

export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}>
      <Screen plain title="설정" leading={<TopNavigation.BackButton />} />
      <Screen plain scrolled={110} title="물가 산책" subtitle="물가 마을 · 사진 24장" leading={<TopNavigation.BackButton />} trailing={<><Send /><More /></>} />
      <Screen scrolled={110} title="호숫가의 저녁" leading={<TopNavigation.BackButton />} trailing={<><Send /><More /></>} />
      <Screen plain scrolled={60} align="start" title="홈" trailing={<><TopNavigation.IconButton icon={<SearchIcon />} aria-label="검색" /><Send /><More /></>} />
      <Screen plain scrolled={60} title="제목이 아주 길어서 버튼 사이에 다 들어가지 못하는 화면" leading={<TopNavigation.BackButton />} trailing={<><Send /><More /></>} />
      <Screen plain scrolled={60} align="start" title="글쓰기" leading={<TopNavigation.IconButton icon={<CloseIcon />} aria-label="닫기" />} trailing={<ActionButton variant="ghost">완료</ActionButton>} />
    </div>
  );
}
