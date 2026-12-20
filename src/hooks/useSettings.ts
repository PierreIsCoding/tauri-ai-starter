import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getSettings,
  setAuthor,
  setLibraryFolder,
  setRightPanelOpen as saveRightPanelOpen,
  setTheme as saveTheme,
} from "@/lib/commands/settings";
import { DEFAULT_SETTINGS, type Settings, type Theme } from "@/types/settings";

export interface SettingsState {
  /** `null` while loading. */
  settings: Settings | null;
  updateLibrary: (path: string) => Promise<void>;
  updateAuthor: (name: string) => Promise<void>;
  /** Shows or hides the right panel on a wide window, and remembers it. */
  setRightPanelOpen: (open: boolean) => void;
  /** Switches between light and dark, and remembers it. */
  toggleTheme: () => void;
}

/**
 * The settings from `config.json` and `settings.md`. The theme is applied with `next-themes`;
 * `config.json` is where it is remembered.
 */
export function useSettings(): SettingsState {
  const [settings, setSettings] = useState<Settings | null>(null);
  const { setTheme } = useTheme();

  useEffect(() => {
    let cancelled = false;
    void getSettings().then((result) => {
      if (cancelled) return;
      if (!result.success) toast.error(result.error);
      const loaded = result.success ? result.data : DEFAULT_SETTINGS;
      setSettings(loaded);
      setTheme(loaded.theme);
    });
    return () => {
      cancelled = true;
    };
  }, [setTheme]);

  const updateLibrary = useCallback(async (path: string) => {
    const result = await setLibraryFolder(path);
    if (result.success) {
      setSettings(result.data);
      toast.success("Library folder set.");
    } else {
      toast.error(result.error);
    }
  }, []);

  const updateAuthor = useCallback(async (name: string) => {
    const result = await setAuthor(name);
    if (result.success) {
      setSettings(result.data);
      toast.success("Name saved.");
    } else {
      toast.error(result.error);
    }
  }, []);

  const setRightPanelOpen = useCallback((open: boolean) => {
    setSettings((current) => (current ? { ...current, rightPanelOpen: open } : current));
    void saveRightPanelOpen(open).then((result) => {
      if (!result.success) toast.error(result.error);
    });
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = settings?.theme === "dark" ? "light" : "dark";
    setSettings((current) => (current ? { ...current, theme: next } : current));
    setTheme(next);
    void saveTheme(next).then((result) => {
      if (!result.success) toast.error(result.error);
    });
  }, [settings?.theme, setTheme]);

  return { settings, updateLibrary, updateAuthor, setRightPanelOpen, toggleTheme };
}
