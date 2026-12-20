import { Menu, Moon, PanelRight, Settings, Sun } from "lucide-react";
import { IconButton } from "@/components/layout/IconButton";
import { Logo } from "@/components/layout/Logo";
import type { Theme } from "@/types/settings";

interface TopBarProps {
  rightPanelOpen: boolean;
  theme: Theme;
  settingsActive: boolean;
  onToggleRightPanel: () => void;
  onToggleTheme: () => void;
  /** Narrow window: opens the left panel as a drawer. */
  onOpenLeftPanel: () => void;
  onOpenSettings: () => void;
  /** The logo goes back to Home. */
  onHome: () => void;
}

export function TopBar({
  rightPanelOpen,
  theme,
  settingsActive,
  onToggleRightPanel,
  onToggleTheme,
  onOpenLeftPanel,
  onOpenSettings,
  onHome,
}: TopBarProps) {
  const dark = theme === "dark";
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 md:px-5">
      <div className="md:hidden">
        <IconButton icon={Menu} label="Menu" onClick={onOpenLeftPanel} />
      </div>
      <button
        type="button"
        onClick={onHome}
        title="Home"
        className="hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring md:block"
      >
        <Logo />
      </button>

      <div className="flex items-center gap-3">
        <IconButton
          icon={PanelRight}
          label={rightPanelOpen ? "Hide details" : "Show details"}
          active={rightPanelOpen}
          onClick={onToggleRightPanel}
        />
        <IconButton
          icon={dark ? Sun : Moon}
          label={dark ? "Light mode" : "Dark mode"}
          onClick={onToggleTheme}
        />
        <IconButton
          icon={Settings}
          label="Settings"
          active={settingsActive}
          onClick={onOpenSettings}
        />
      </div>
    </header>
  );
}
