import { ArrowLeft, ArrowRight } from "../icons.tsx";
import { neighbours } from "../manifest.ts";
import { linkTo } from "../router.ts";

export function PrevNext({ slug }: { slug: string }) {
  const [before, after] = neighbours(slug);
  return (
    <nav className="prev-next" aria-label="이어지는 문서">
      {before ? (
        <a href={linkTo(before.slug)}>
          <span><ArrowLeft width="14" height="14" /> 이전 문서</span>
          <strong>{before.title}</strong>
        </a>
      ) : (
        <span />
      )}
      {after && (
        <a href={linkTo(after.slug)} data-next>
          <span>다음 문서 <ArrowRight width="14" height="14" /></span>
          <strong>{after.title}</strong>
        </a>
      )}
    </nav>
  );
}
