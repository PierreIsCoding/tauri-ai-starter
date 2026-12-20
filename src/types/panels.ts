/** A resizable desktop panel. */
export type Panel = "left" | "right";

/** Panel widths in whole pixels, as saved in `config.json` (`panelWidths`). */
export interface PanelWidths {
  left: number;
  right: number;
}
