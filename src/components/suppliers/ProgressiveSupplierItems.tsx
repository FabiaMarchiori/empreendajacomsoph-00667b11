import { Fragment, useEffect, useRef, useState, type Key, type ReactNode } from "react";

const initialCards = 6;
const cardsPerScroll = 12;

/** Keep card shells and image requests out of the initial render until they are near the reader. */
export function ProgressiveSupplierItems<T>({ items, itemKey, render }: {
  items: T[];
  itemKey: (item: T) => Key;
  render: (item: T, index: number) => ReactNode;
}) {
  const trigger = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(initialCards);
  const hasMore = limit < items.length;

  useEffect(() => {
    if (!hasMore || !trigger.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setLimit(items.length);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setLimit(previous => previous + cardsPerScroll);
    }, { rootMargin: "0px 0px 420px" });
    observer.observe(trigger.current);
    return () => observer.disconnect();
  }, [hasMore, items.length, limit]);

  return <>
    {items.slice(0, limit).map((item, index) => <Fragment key={itemKey(item)}>{render(item, index)}</Fragment>)}
    {hasMore && <div ref={trigger} aria-hidden="true" style={{ gridColumn: "1 / -1", height: 1 }} />}
  </>;
}
