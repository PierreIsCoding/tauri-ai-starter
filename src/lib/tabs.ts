/**
 * The open tabs. Pure functions. Which tab is active follows the selected item.
 *
 * Selecting an item opens it in a **preview** tab (italic): the next item selected takes its
 * place, so there is at most one. Opening an item (double-click) or double-clicking its tab
 * keeps it as a normal tab.
 */
import type { OpenTabs, Tab } from "@/types/tabs";

export interface TabsState {
  tabs: Tab[];
}

export const NO_TABS: TabsState = { tabs: [] };

export function findTab(state: TabsState, id: string | null): Tab | undefined {
  return state.tabs.find((tab) => tab.id === id);
}

/**
 * Goes to the item's tab, or adds one. `preview`: the new tab takes the place of the preview
 * tab there is, else it goes right of `after` (the active tab), or at the end. Opening an item
 * that has a preview tab as a normal tab keeps it.
 */
export function openTab(
  state: TabsState,
  id: string,
  after: string | null,
  preview: boolean,
): TabsState {
  const existing = findTab(state, id);
  if (existing) return preview ? state : keepTab(state, id);
  const tab: Tab = { id, preview };
  const replaced = preview ? state.tabs.findIndex((item) => item.preview) : -1;
  if (replaced !== -1) {
    return { tabs: state.tabs.map((item, index) => (index === replaced ? tab : item)) };
  }
  const here = state.tabs.findIndex((item) => item.id === after);
  const at = here === -1 ? state.tabs.length : here + 1;
  return { tabs: [...state.tabs.slice(0, at), tab, ...state.tabs.slice(at)] };
}

/** The tab is no longer a preview: nothing replaces it. */
export function keepTab(state: TabsState, id: string): TabsState {
  if (!findTab(state, id)?.preview) return state;
  return { tabs: state.tabs.map((tab) => (tab.id === id ? { ...tab, preview: false } : tab)) };
}

export function closeTab(state: TabsState, id: string): TabsState {
  if (!findTab(state, id)) return state;
  return { tabs: state.tabs.filter((tab) => tab.id !== id) };
}

export function closeOtherTabs(state: TabsState, id: string): TabsState {
  return { tabs: state.tabs.filter((tab) => tab.id === id) };
}

/** The tab shown after closing `id`: its right neighbour, else its left one, else none. */
export function tabAfterClose(state: TabsState, id: string): string | null {
  const index = state.tabs.findIndex((tab) => tab.id === id);
  if (index === -1) return null;
  return (state.tabs[index + 1] ?? state.tabs[index - 1])?.id ?? null;
}

/** The next (`1`) or previous (`-1`) tab, going round; with no active tab, the first. */
export function neighbourTab(state: TabsState, active: string | null, step: 1 | -1): string | null {
  const { tabs } = state;
  if (tabs.length === 0) return null;
  const here = tabs.findIndex((tab) => tab.id === active);
  if (here === -1) return tabs[0].id;
  return tabs[(here + step + tabs.length) % tabs.length].id;
}

/**
 * Saved tabs whose item still exists, without repeats; and the one to show. They come back as
 * normal tabs: whether one was a preview isn't saved.
 */
export function restoreTabs(
  saved: OpenTabs,
  exists: (id: string) => boolean,
): { state: TabsState; active: string | null } {
  const tabs: Tab[] = [];
  for (const id of saved.items) {
    if (exists(id) && !tabs.some((tab) => tab.id === id)) tabs.push({ id, preview: false });
  }
  const wanted = saved.items[saved.active];
  const active = wanted !== undefined && exists(wanted) ? wanted : (tabs[0]?.id ?? null);
  return { state: { tabs }, active };
}

/** What `config.json` keeps: the tabs, and the active one's index (0 when none is active). */
export function savedTabs(state: TabsState, active: string | null): OpenTabs {
  const index = state.tabs.findIndex((tab) => tab.id === active);
  return { items: state.tabs.map((tab) => tab.id), active: Math.max(index, 0) };
}
