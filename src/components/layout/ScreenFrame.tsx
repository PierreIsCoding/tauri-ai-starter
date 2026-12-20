import type { ReactNode, Ref } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

/** Padding around every screen in the main area. */
export const SCREEN_PADDING = "px-4 py-6 md:px-7";

/** A screen that scrolls as a whole in the main area (most screens). */
export function ScrollingScreen({ children }: { children: ReactNode }) {
  return (
    <ScrollArea className="h-full">
      <div className={SCREEN_PADDING}>{children}</div>
    </ScrollArea>
  );
}

/**
 * A screen that fills the main area's height and never scrolls as a whole: its parts decide
 * what scrolls (e.g. a fixed header above a scrolling list).
 */
export function FixedScreen({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex h-full flex-col", SCREEN_PADDING, className)}>{children}</div>;
}

interface CardScreenProps {
  children: ReactNode;
  /** An open tab sits right on top: no gap above the card, so the active tab joins it. */
  joined?: boolean;
  /** The element that scrolls (e.g. to remember a tab's scroll position). */
  scrollRef?: Ref<HTMLDivElement>;
}

/**
 * A screen whose content sits in a white card as tall as its content, up to the main area's
 * height, where it starts to scroll inside; the active tab joins it.
 */
export function CardScreen({ children, joined = false, scrollRef }: CardScreenProps) {
  return (
    <FixedScreen className={cn(joined && "pt-0")}>
      <div
        ref={scrollRef}
        className="min-h-0 overflow-y-auto rounded-xl border bg-background px-6 py-5"
      >
        {children}
      </div>
    </FixedScreen>
  );
}
