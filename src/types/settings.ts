/** Light or dark look, as `theme` in `config.json`. */
export type Theme = "light" | "dark";

/** Settings from `config.json` and `settings.md` (`context/spec/library-layout.md`). */
export interface Settings {
  /** Absolute path with forward slashes, e.g. `D:/Docs/Library`; empty when none is chosen. */
  libraryFolder: string;
  /** `author` in `settings.md`; empty when not set. */
  author: string;
  /** Whether the right panel is open on a wide window. */
  rightPanelOpen: boolean;
  theme: Theme;
}

export const DEFAULT_SETTINGS: Settings = {
  libraryFolder: "",
  author: "",
  rightPanelOpen: true,
  theme: "light",
};
