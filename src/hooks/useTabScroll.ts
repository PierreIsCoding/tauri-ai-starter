import { type RefObject, useLayoutEffect } from "react";
import type { TabMemory } from "@/types/tabs";

/** How long to wait for content that arrives late to be tall enough. */
const RESTORE_LIMIT_MS = 3000;

/**
 * Puts a tab's scroll position back once its content is there (`ready`) and keeps it up to
 * date. Scrolling or typing ends a restore that is still waiting.
 */
export function useTabScroll(
  ref: RefObject<HTMLElement | null>,
  memory: TabMemory,
  ready: boolean,
) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!ready || !element) return;
    const target = memory.scroll ?? 0;
    const deadline = performance.now() + RESTORE_LIMIT_MS;
    let restoring = target > 0;
    let frame = 0;
    const step = () => {
      if (!restoring) return;
      element.scrollTop = target;
      if (Math.abs(element.scrollTop - target) <= 1 || performance.now() > deadline) {
        restoring = false;
        return;
      }
      frame = requestAnimationFrame(step);
    };
    step();
    memory.scroll = target;

    const onScroll = () => {
      if (!restoring) memory.scroll = element.scrollTop;
    };
    const stop = () => {
      restoring = false;
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    const userEvents = ["wheel", "pointerdown", "keydown"] as const;
    for (const name of userEvents) element.addEventListener(name, stop, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", onScroll);
      for (const name of userEvents) element.removeEventListener(name, stop);
    };
  }, [ref, memory, ready]);
}
