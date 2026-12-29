"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefCallback,
  useCallback,
  useRef,
} from "react";
import { pagination } from "../../generated/recipes/pagination.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { ChevronLeftIcon, ChevronRightIcon, MoreIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { usePagination, type UsePaginationOptions } from "./use-pagination.ts";

export interface PaginationProps extends Omit<ComponentPropsWithoutRef<"nav">, "children">, UsePaginationOptions {
  /**
   * Draws every page as a link, for pages with an address of their own:
   * `renderLink={(page) => <a href={`?page=${page}`} />}`.
   */
  renderLink?: ((page: number) => ReactElement<Record<string, unknown>>) | undefined;
}

const classes = pagination();

/** Hands the focus on when a cell turns from a link into a button, which is another element, at the first or last page. */
function useKeptFocus(): RefCallback<HTMLElement> {
  const last = useRef<HTMLElement | null>(null);
  const focused = useRef(false);
  return useCallback((node: HTMLElement | null) => {
    if (!node) focused.current = !!last.current?.matches(":focus");
    else if (focused.current) node.focus({ preventScroll: true });
    last.current = node;
  }, []);
}

interface CellProps {
  label: string;
  /** Left out where there is nowhere to go. */
  link?: ReactElement<Record<string, unknown>> | undefined;
  current?: boolean | undefined;
  disabled?: boolean | undefined;
  onPress(event: Event): void;
  children: ReactNode;
}

function Cell({ label, link, current = false, disabled = false, onPress, children }: CellProps) {
  const item = useRender({
    defaultTagName: "button",
    render: link,
    ref: useKeptFocus(),
    props: {
      ...(link ? {} : { type: "button" as const }),
      className: classes.item,
      "aria-current": current ? "page" : undefined,
      // Not `disabled`: whoever pressed it until the last page would lose the focus.
      "aria-disabled": disabled || undefined,
      onClick: (event: MouseEvent) => {
        // A link that is opened in another tab leaves this one where it is.
        if (disabled || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        onPress(event.nativeEvent);
      },
      children: (
        <>
          <span className={typeof children === "number" ? undefined : classes.icon} aria-hidden>
            {children}
          </span>
          <span className={visuallyHidden()}>{label}</span>
        </>
      ),
    },
  });
  return <li className={classes.cell}>{item}</li>;
}

/** The pages of a list, with the way to the one before and the one after. Nothing at all when there is only one page. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { count, page: given, defaultPage, onPageChange, siblings, renderLink, className, ...props },
  ref,
) {
  const labels = useLabels();
  const { page, items, hasPrevious, hasNext, setPage } = usePagination({ count, page: given, defaultPage, onPageChange, siblings });
  if (items.length < 2) return null;
  return (
    <nav aria-label={labels.pagination} {...props} ref={ref} className={cx(classes.root, className)}>
      {/* Safari forgets that a list without bullets is one. */}
      <ul className={classes.list} role="list">
        <Cell
          label={labels.previousPage}
          link={hasPrevious ? renderLink?.(page - 1) : undefined}
          disabled={!hasPrevious}
          onPress={(event) => setPage(page - 1, event)}
        >
          <ChevronLeftIcon />
        </Cell>
        {items.map((item) =>
          typeof item === "number" ? (
            <Cell
              key={item}
              label={labels.page(item)}
              link={renderLink?.(item)}
              current={item === page}
              onPress={(event) => setPage(item, event)}
            >
              {item}
            </Cell>
          ) : (
            <li key={item} className={classes.cell} aria-hidden>
              <span className={classes.ellipsis}>
                <span className={classes.icon}>
                  <MoreIcon />
                </span>
              </span>
            </li>
          ),
        )}
        <Cell
          label={labels.nextPage}
          link={hasNext ? renderLink?.(page + 1) : undefined}
          disabled={!hasNext}
          onPress={(event) => setPage(page + 1, event)}
        >
          <ChevronRightIcon />
        </Cell>
      </ul>
    </nav>
  );
});
