/** An open tab: one item, at most one tab per item. */
export interface Tab {
  /** The item's ID; also the tab's key. */
  id: string;
  /** The next item selected takes its place; at most one tab. Not saved. */
  preview: boolean;
}

/** The open tabs as `config.json` keeps them (`openTabs`); `active` is an index in `items`. */
export interface OpenTabs {
  items: string[];
  active: number;
}

/**
 * How a tab was left, so going back finds it the same. Screens write to it directly: it is
 * only read when a screen opens, so changes need no render.
 */
export interface TabMemory {
  /** `null` until the screen was shown once. */
  scroll: number | null;
}
