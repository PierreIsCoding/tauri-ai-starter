import { useLayoutEffect, useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TabMenuProps {
  /** Where the right-click was, in CSS pixels of the window. */
  x: number;
  y: number;
  /** False when this is the only tab. */
  hasOthers: boolean;
  onCloseAll: () => void;
  onCloseOthers: () => void;
  onDismiss: () => void;
}

/** A tab's right-click menu: **Close All** and **Close Others**. */
export function TabMenu({ x, y, hasOthers, onCloseAll, onCloseOthers, onDismiss }: TabMenuProps) {
  const anchor = useRef<HTMLSpanElement>(null);

  // The menu opens at the pointer: its (invisible) trigger is moved there.
  useLayoutEffect(() => {
    const element = anchor.current;
    if (!element) return;
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  }, [x, y]);

  return (
    <DropdownMenu open onOpenChange={(open) => !open && onDismiss()}>
      <DropdownMenuTrigger asChild>
        <span ref={anchor} aria-hidden className="pointer-events-none fixed size-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-40"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <DropdownMenuItem onSelect={onCloseAll}>Close All</DropdownMenuItem>
        <DropdownMenuItem disabled={!hasOthers} onSelect={onCloseOthers}>
          Close Others
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
