import { useEffect, useRef } from "react";

interface Options {
  /** Ctrl+W. */
  onClose: () => void;
  /** Ctrl+Tab (`1`) and Ctrl+Shift+Tab (`-1`). */
  onStep: (step: 1 | -1) => void;
}

/**
 * The tabs' keys. Caught before any editor sees them, and never left to WebView2
 * (Ctrl+W would close the window). While a dialog or menu is open they do nothing.
 */
export function useTabKeys(options: Options) {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.altKey || event.metaKey) return;
      const close = event.key.toLowerCase() === "w" && !event.shiftKey;
      if (!close && event.key !== "Tab") return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat && close) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) return;
      if (close) latest.current.onClose();
      else latest.current.onStep(event.shiftKey ? -1 : 1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
}
