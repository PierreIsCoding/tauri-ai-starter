import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getOpenTabs, setOpenTabs } from "@/lib/commands/settings";
import {
  closeOtherTabs,
  closeTab,
  keepTab,
  NO_TABS,
  openTab,
  restoreTabs,
  savedTabs,
  type TabsState,
} from "@/lib/tabs";
import type { TabMemory } from "@/types/tabs";

/** Tabs are saved this long after the last change. */
const SAVE_DELAY_MS = 500;

interface Options {
  /** The selected item: its tab, if it has one, is the active tab. */
  active: string | null;
  /** Whether an item ID is still known; saved tabs of unknown items are dropped. */
  exists: (id: string) => boolean;
  /** The saved tabs are back: show this one, unless the user selected something meanwhile. */
  onRestore: (active: string) => void;
}

export interface Tabs {
  state: TabsState;
  /** Goes to the item's tab or adds one; `preview` replaces the preview tab there is. */
  open: (id: string, preview: boolean) => void;
  /** A preview tab becomes a normal one. */
  keep: (id: string) => void;
  close: (id: string) => void;
  closeOthers: (id: string) => void;
  closeAll: () => void;
  /** How the tab was left; screens write to it. */
  memoryOf: (id: string) => TabMemory;
}

/** The open tabs: restored from `config.json` on start, saved after a short pause. */
export function useTabs({ active, exists, onRestore }: Options): Tabs {
  const [state, setState] = useState<TabsState>(NO_TABS);
  const memories = useRef(new Map<string, TabMemory>());
  /** Nothing is saved before the saved tabs were read, so they can't be lost. */
  const [restored, setRestored] = useState(false);
  const latest = useRef({ active, exists, onRestore });
  useEffect(() => {
    latest.current = { active, exists, onRestore };
  });

  useEffect(() => {
    let cancelled = false;
    void getOpenTabs().then((result) => {
      if (cancelled) return;
      if (result.success) {
        const back = restoreTabs(result.data, latest.current.exists);
        // Tabs opened while the saved ones were read stay, after them.
        setState((now) => {
          const tabs = [...back.state.tabs];
          for (const tab of now.tabs) if (!tabs.some((t) => t.id === tab.id)) tabs.push(tab);
          return { tabs };
        });
        if (back.active !== null && latest.current.active === null) {
          latest.current.onRestore(back.active);
        }
      }
      setRestored(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const lastSaved = useRef("");
  useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => {
      const tabs = savedTabs(state, active);
      const text = JSON.stringify(tabs);
      if (text === lastSaved.current) return;
      void setOpenTabs(tabs).then((result) => {
        // A failed save is tried again at the next change.
        if (result.success) lastSaved.current = text;
        else toast.error(`Couldn't remember the tabs: ${result.error}`);
      });
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state, active, restored]);

  const memoryOf = useCallback((id: string) => {
    let memory = memories.current.get(id);
    if (!memory) {
      memory = { scroll: null };
      memories.current.set(id, memory);
    }
    return memory;
  }, []);

  const open = useCallback((id: string, preview: boolean) => {
    setState((now) => {
      const replaced = preview && !now.tabs.some((tab) => tab.id === id)
        ? now.tabs.find((tab) => tab.preview)
        : undefined;
      if (replaced) memories.current.delete(replaced.id);
      return openTab(now, id, latest.current.active, preview);
    });
  }, []);
  const keep = useCallback((id: string) => setState((now) => keepTab(now, id)), []);
  const close = useCallback((id: string) => {
    memories.current.delete(id);
    setState((now) => closeTab(now, id));
  }, []);
  const closeOthers = useCallback((id: string) => {
    for (const key of memories.current.keys()) if (key !== id) memories.current.delete(key);
    setState((now) => closeOtherTabs(now, id));
  }, []);
  const closeAll = useCallback(() => {
    memories.current.clear();
    setState(NO_TABS);
  }, []);

  return { state, open, keep, close, closeOthers, closeAll, memoryOf };
}
