import { open } from "@tauri-apps/plugin-dialog";
import { call } from "@/lib/commands/invoke";
import type { CommandResult } from "@/types/command";
import type { Panel, PanelWidths } from "@/types/panels";
import type { Settings, Theme } from "@/types/settings";
import type { OpenTabs } from "@/types/tabs";

export function getSettings(): Promise<CommandResult<Settings>> {
  return call<Settings>("get_settings");
}

/** Sets the library folder and creates `settings.md` there if missing. */
export function setLibraryFolder(path: string): Promise<CommandResult<Settings>> {
  return call<Settings>("set_library_folder", { path });
}

/** Sets `author` in `settings.md`, changing only that line. */
export function setAuthor(name: string): Promise<CommandResult<Settings>> {
  return call<Settings>("set_author", { name });
}

/** Remembers whether the right panel is open on a wide window (`rightPanelOpen`). */
export function setRightPanelOpen(open: boolean): Promise<CommandResult<null>> {
  return call<null>("set_right_panel_open", { open });
}

/** Remembers the light or dark look (`theme`). */
export function setTheme(theme: Theme): Promise<CommandResult<null>> {
  return call<null>("set_theme", { theme });
}

/** The panels' saved widths; defaults when not saved. */
export function getPanelWidths(): Promise<CommandResult<PanelWidths>> {
  return call<PanelWidths>("get_panel_widths");
}

/** Remembers one panel's width; Rust clamps it to the limits. Returns the width as saved. */
export function setPanelWidth(panel: Panel, width: number): Promise<CommandResult<number>> {
  return call<number>("set_panel_width", { panel, width });
}

/** The tabs of last time; no tabs when none were saved. */
export function getOpenTabs(): Promise<CommandResult<OpenTabs>> {
  return call<OpenTabs>("get_open_tabs");
}

/** Remembers the open tabs and the active one's index. */
export function setOpenTabs(tabs: OpenTabs): Promise<CommandResult<null>> {
  return call<null>("set_open_tabs", { items: tabs.items, active: tabs.active });
}

/** Opens the folder picker. Returns `null` when the user cancels. */
export async function chooseFolder(title: string): Promise<CommandResult<string | null>> {
  try {
    const picked = await open({ directory: true, multiple: false, title });
    return { success: true, data: picked };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}
