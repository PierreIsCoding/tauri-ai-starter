import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { KEY_STEP } from "@/lib/panel-widths";
import { cn } from "@/lib/utils";

/** Keyboard changes are saved this long after the last key press. */
const KEY_SAVE_DELAY_MS = 500;

interface PanelResizeHandleProps {
  /** Accessible name, e.g. "Resize sidebar". */
  label: string;
  /** The panel edge the handle sits on: the sidebar's right edge or the details panel's left. */
  edge: "right" | "left";
  /** The panel's width as shown. */
  width: number;
  min: number;
  /** The widest the panel may be now (its maximum, or less to keep the main area's minimum). */
  max: number;
  defaultWidth: number;
  /** Changes the width live. */
  onResize: (width: number) => void;
  /** The change is finished (drag ended, keyboard paused): save it. */
  onCommit: (width: number) => void;
}

interface Drag {
  pointerId: number;
  startX: number;
  startWidth: number;
  width: number;
}

/**
 * A VS Code-style sash on a panel's inner edge: drag to resize, double-click or
 * Enter for the default width, arrows/Home/End from the keyboard. Shows a blue line on hover
 * (after a short delay), while dragging and when focused from the keyboard.
 */
export function PanelResizeHandle({
  label,
  edge,
  width,
  min,
  max,
  defaultWidth,
  onResize,
  onCommit,
}: PanelResizeHandleProps) {
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const keySave = useRef<{ timer: number; width: number } | null>(null);
  // Moving right widens the sidebar but narrows the details panel.
  const direction = edge === "right" ? 1 : -1;
  const clamp = (value: number) => Math.round(Math.min(max, Math.max(min, value)));

  const flushKeySave = () => {
    const pending = keySave.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    keySave.current = null;
    onCommit(pending.width);
  };
  const flushRef = useRef(flushKeySave);
  flushRef.current = flushKeySave;
  // Leaving the desktop layout saves a keyboard change that is still waiting.
  useEffect(() => () => flushRef.current(), []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    flushKeySave();
    event.currentTarget.setPointerCapture(event.pointerId);
    // The drag look (and the cover over the window) waits for the first move, so a click or
    // double-click lands on the handle itself.
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: width, width };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (event.clientX === current.startX && !dragging) return;
    if (!dragging) setDragging(true);
    const next = clamp(current.startWidth + direction * (event.clientX - current.startX));
    if (next === current.width) return;
    current.width = next;
    onResize(next);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (current.width !== current.startWidth) onCommit(current.width);
  };

  const handleDoubleClick = () => {
    flushKeySave();
    onResize(defaultWidth);
    onCommit(defaultWidth);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    switch (event.key) {
      case "ArrowLeft":
        next = clamp(width - direction * KEY_STEP);
        break;
      case "ArrowRight":
        next = clamp(width + direction * KEY_STEP);
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      case "Enter":
        next = defaultWidth;
        break;
      default:
        return;
    }
    event.preventDefault();
    onResize(next);
    if (keySave.current) window.clearTimeout(keySave.current.timer);
    keySave.current = { width: next, timer: window.setTimeout(flushKeySave, KEY_SAVE_DELAY_MS) };
  };

  return (
    <>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={width}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        className={cn(
          "group absolute inset-y-0 z-20 w-2 cursor-col-resize touch-none outline-none",
          edge === "right" ? "-right-1" : "-left-1",
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        onBlur={flushKeySave}
      >
        <div
          className={cn(
            "pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-primary transition-opacity",
            dragging
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 group-hover:delay-300 group-focus-visible:opacity-100",
          )}
        />
      </div>
      {/* While dragging: col-resize everywhere and no text selection. */}
      {dragging && <div className="fixed inset-0 z-50 cursor-col-resize select-none" />}
    </>
  );
}
