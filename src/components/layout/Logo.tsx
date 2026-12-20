import { AppWindow } from "lucide-react";

/** Placeholder logo: an icon and the app name. Replace with the project's own. */
export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <AppWindow className="size-4.5" />
      </div>
      <span className="text-lg font-semibold tracking-tight">Tauri AI Starter</span>
    </div>
  );
}
