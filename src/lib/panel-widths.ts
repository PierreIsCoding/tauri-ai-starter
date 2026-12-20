/** Resizable desktop panels: limits and how the widths fit the window. */

import type { Panel, PanelWidths } from "@/types/panels";

interface PanelLimits {
  min: number;
  default: number;
  max: number;
}

/** Same limits as Rust's `Panel::limits` in `settings.rs`. */
export const PANEL_LIMITS: Record<Panel, PanelLimits> = {
  left: { min: 180, default: 224, max: 480 },
  right: { min: 260, default: 320, max: 640 },
};

export const DEFAULT_PANEL_WIDTHS: PanelWidths = {
  left: PANEL_LIMITS.left.default,
  right: PANEL_LIMITS.right.default,
};

/** The main area between the panels never gets narrower than this by resizing. */
export const MAIN_MIN_WIDTH = 360;

/** One arrow key press moves a handle this far. */
export const KEY_STEP = 16;

export function clampWidth(panel: Panel, width: number): number {
  const { min, max } = PANEL_LIMITS[panel];
  return Math.round(Math.min(max, Math.max(min, width)));
}

/**
 * The widest `panel` may be now: its own maximum, or less so the main area keeps
 * `MAIN_MIN_WIDTH` next to the other panel (`otherWidth`, 0 when closed). Never below its
 * minimum: on a very narrow window the main area gives way instead.
 */
export function maxWidth(panel: Panel, windowWidth: number, otherWidth: number): number {
  const { min, max } = PANEL_LIMITS[panel];
  return Math.max(min, Math.min(max, Math.floor(windowWidth - MAIN_MIN_WIDTH - otherWidth)));
}

/**
 * The widths as shown: the saved widths, shrunk within their limits when the window is too
 * narrow to leave the main area its minimum (the right panel gives way first). The saved
 * widths themselves are not changed by this.
 */
export function fitWidths(saved: PanelWidths, windowWidth: number, rightOpen: boolean): PanelWidths {
  let left = clampWidth("left", saved.left);
  let right = clampWidth("right", saved.right);
  let excess = left + (rightOpen ? right : 0) + MAIN_MIN_WIDTH - windowWidth;
  if (excess > 0 && rightOpen) {
    const give = Math.min(excess, right - PANEL_LIMITS.right.min);
    right -= give;
    excess -= give;
  }
  if (excess > 0) left -= Math.min(excess, left - PANEL_LIMITS.left.min);
  return { left, right };
}
