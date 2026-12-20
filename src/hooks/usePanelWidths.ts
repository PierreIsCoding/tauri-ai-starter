import { useEffect, useRef, useState } from "react";
import { getPanelWidths, setPanelWidth } from "@/lib/commands/settings";
import { DEFAULT_PANEL_WIDTHS } from "@/lib/panel-widths";
import type { Panel, PanelWidths } from "@/types/panels";

/** How long the app waits for the saved widths before its first paint. */
const PRELOAD_WAIT_MS = 300;

let loading: Promise<PanelWidths | null> | null = null;
let preloaded: PanelWidths | null = null;

function loadSavedWidths(): Promise<PanelWidths | null> {
  loading ??= getPanelWidths().then((result) => {
    // A failed read only means the defaults show; not worth a toast.
    preloaded = result.success ? result.data : null;
    return preloaded;
  });
  return loading;
}

/**
 * Starts reading the saved widths and resolves once they are in, or after a short wait, so
 * the first paint can use them without a jump from the default widths.
 */
export function preloadPanelWidths(): Promise<void> {
  const wait = new Promise<void>((resolve) => setTimeout(resolve, PRELOAD_WAIT_MS));
  return Promise.race([loadSavedWidths().then(() => undefined), wait]);
}

export interface PanelWidthsState {
  /** The widths the user chose (the window may show them narrower). */
  widths: PanelWidths;
  /** Changes a panel's width live, e.g. while dragging. */
  resize: (panel: Panel, width: number) => void;
  /** Saves a panel's width to `config.json` if it differs from what was saved last. */
  save: (panel: Panel, width: number) => void;
}

/**
 * The desktop panels' widths, remembered in `config.json` across restarts. The saved widths
 * apply on start; a panel the user resized before they arrived keeps the user's width.
 */
export function usePanelWidths(): PanelWidthsState {
  const [widths, setWidths] = useState<PanelWidths>(() => preloaded ?? DEFAULT_PANEL_WIDTHS);
  /** Panels the user resized; the saved width no longer applies to them. */
  const touched = useRef(new Set<Panel>());
  /** What `config.json` holds as far as we know, so unchanged widths aren't sent again. */
  const saved = useRef<Partial<PanelWidths>>(preloaded ?? {});

  useEffect(() => {
    if (preloaded) return;
    let cancelled = false;
    void loadSavedWidths().then((loaded) => {
      if (cancelled || !loaded) return;
      // A panel resized meanwhile keeps the user's width, and what we know was saved for it:
      // the loaded value may be older than that save.
      const keep = (panel: Panel) => touched.current.has(panel);
      saved.current = {
        left: keep("left") ? saved.current.left : loaded.left,
        right: keep("right") ? saved.current.right : loaded.right,
      };
      setWidths((current) => ({
        left: keep("left") ? current.left : loaded.left,
        right: keep("right") ? current.right : loaded.right,
      }));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const resize = (panel: Panel, width: number) => {
    touched.current.add(panel);
    setWidths((current) => (current[panel] === width ? current : { ...current, [panel]: width }));
  };

  const save = (panel: Panel, width: number) => {
    if (saved.current[panel] === width) return;
    void setPanelWidth(panel, width).then((result) => {
      if (result.success) saved.current = { ...saved.current, [panel]: result.data };
    });
  };

  return { widths, resize, save };
}
