import { ThemeProvider } from "next-themes";
import { AppShell } from "@/components/layout/AppShell";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  return (
    // Light by default; the choice is remembered in config.json (see useSettings). The theme
    // script is for server rendering and never runs here: marking it as data stops React's
    // "script tag" warning.
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      scriptProps={{ type: "application/json" }}
    >
      <TooltipProvider>
        <AppShell />
      </TooltipProvider>
    </ThemeProvider>
  );
}
