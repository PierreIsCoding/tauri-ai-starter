import { type RefObject, useEffect, useState } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

/** An element's inner size (`clientWidth` × `clientHeight`), kept up to date; `null` until measured. */
export function useElementSize(ref: RefObject<HTMLElement | null>): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/**
 * The scale that makes `content` as large as fits in `space` (small content is enlarged too),
 * a pixel spare so no scrollbar appears; 1 until both are known.
 */
export function fitScale(content: ElementSize | null, space: ElementSize | null): number {
  if (!content || !space || content.width <= 0 || content.height <= 0) return 1;
  return Math.max(0, Math.min((space.width - 1) / content.width, (space.height - 1) / content.height));
}
