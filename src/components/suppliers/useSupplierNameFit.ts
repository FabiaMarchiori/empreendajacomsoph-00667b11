import { useLayoutEffect, useRef } from "react";

/** Fit whole words only when needed, retaining the approved identity footprint. */
export function useSupplierNameFit(name: string, code?: string | null) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const identity = ref.current;
    if (!identity) return;
    const heading = identity.querySelector("h2");
    const main = identity.parentElement;
    if (!heading || !main) return;
    let previousWidth = -1;
    let frame = 0;
    let disposed = false;
    const fit = (force = false) => {
      const width = identity.getBoundingClientRect().width;
      if (disposed || width <= 0 || (!force && Math.abs(width - previousWidth) < .1)) return;
      previousWidth = width;
      // Recreate the previous wrapping invisibly, before paint. Measuring it at
      // the original column width prevents larger logos from shrinking artwork.
      const growth = parseFloat(getComputedStyle(main).getPropertyValue("--supplier-logo-column-growth")) || 0;
      const legacy = identity.cloneNode(true) as HTMLDivElement;
      legacy.setAttribute("aria-hidden", "true");
      legacy.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:${width + growth}px;min-height:0;left:0;top:0;`;
      const originalHeading = legacy.querySelector("h2")!;
      originalHeading.style.fontSize = "";
      const words = [...legacy.querySelectorAll<HTMLElement>(".category-supplier-card-name-word")];
      words.forEach(word => { word.style.whiteSpace = "normal"; word.style.overflowWrap = "anywhere"; });
      main.appendChild(legacy);
      const legacyHeight = legacy.getBoundingClientRect().height;
      const baseSize = parseFloat(getComputedStyle(originalHeading).fontSize);
      words.forEach(word => { word.style.whiteSpace = "nowrap"; });
      const longestWord = Math.max(1, ...words.map(word => word.getBoundingClientRect().width));
      legacy.remove();
      identity.style.minHeight = `${legacyHeight}px`;
      const logo = main.querySelector<HTMLElement>(".category-supplier-card-logo");
      const availableHeight = Math.max(legacyHeight, logo?.offsetHeight ?? 0);
      let size = Math.floor(Math.min(baseSize, baseSize * (width - .5) / longestWord) * 100) / 100;
      const apply = () => { heading.style.fontSize = size >= baseSize ? "" : `${size}px`; };
      apply();
      // Whole-word wrapping can add a line: keep the visible copy within the
      // reserved header, rather than taking height away from the product.
      for (let step = 0; step < 60; step++) {
        const copyHeight = [...identity.children].reduce((bottom, child) => Math.max(bottom, child.getBoundingClientRect().bottom - identity.getBoundingClientRect().top), 0);
        if (copyHeight <= availableHeight + .1 && heading.scrollHeight <= Math.ceil(heading.getBoundingClientRect().height) + 1) break;
        size = Math.max(1, Math.round((size - .1) * 100) / 100);
        apply();
      }
    };
    fit(true);
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => fit()); };
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);
    observer?.observe(identity);
    if (!observer) window.addEventListener("resize", schedule);
    void document.fonts?.ready.then(() => { if (!disposed) fit(true); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [name, code]);
  return ref;
}
