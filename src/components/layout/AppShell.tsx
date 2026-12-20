import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Logo } from "@/components/layout/Logo";
import { NoLibraryNotice } from "@/components/layout/NoLibraryNotice";
import { PanelResizeHandle } from "@/components/layout/PanelResizeHandle";
import { CardScreen, ScrollingScreen } from "@/components/layout/ScreenFrame";
import { TabStrip } from "@/components/layout/TabStrip";
import { TopBar } from "@/components/layout/TopBar";
import { ActivityScreen } from "@/components/sample/ActivityScreen";
import { ComponentsScreen } from "@/components/sample/ComponentsScreen";
import { HomeScreen } from "@/components/sample/HomeScreen";
import { ItemDetails } from "@/components/sample/ItemDetails";
import { ItemScreen } from "@/components/sample/ItemScreen";
import { OverviewScreen } from "@/components/sample/OverviewScreen";
import { SettingsScreen } from "@/components/settings/SettingsScreen";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { usePanelWidths } from "@/hooks/usePanelWidths";
import { useSettings } from "@/hooks/useSettings";
import { useTabKeys } from "@/hooks/useTabKeys";
import { useTabs } from "@/hooks/useTabs";
import { useTabScroll } from "@/hooks/useTabScroll";
import { useWindowWidth } from "@/hooks/useWindowWidth";
import { chooseFolder } from "@/lib/commands/settings";
import { fitWidths, maxWidth, PANEL_LIMITS } from "@/lib/panel-widths";
import { findItem, type SampleItem } from "@/lib/sample-data";
import { findTab, neighbourTab, tabAfterClose } from "@/lib/tabs";
import type { TabMemory } from "@/types/tabs";
import type { View } from "@/types/view";

/**
 * The app layout: top bar, resizable left panel, main area and resizable right
 * panel. On a narrow window both panels become sheets.
 */
export function AppShell() {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const { settings, updateLibrary, updateAuthor, setRightPanelOpen, toggleTheme } = useSettings();
  /** The view from the left panel; shown while no item is selected. */
  const [view, setView] = useState<View>("home");
  /** Settings covers the main area until it is closed or something else is chosen. */
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const item = findItem(selected);
  const [leftSheetOpen, setLeftSheetOpen] = useState(false);
  const [rightSheetOpen, setRightSheetOpen] = useState(false);
  const [choosingLibrary, setChoosingLibrary] = useState(false);

  const panelWidths = usePanelWidths();
  const windowWidth = useWindowWidth();
  const rightOpen = settings?.rightPanelOpen ?? true;
  const shownWidths = fitWidths(panelWidths.widths, windowWidth, rightOpen);

  const select = useCallback((id: string | null) => {
    setSelected(id);
    setSettingsOpen(false);
    setLeftSheetOpen(false);
  }, []);

  /** Shows a view: no item is selected (so no tab is active). */
  const navigate = useCallback(
    (next: View) => {
      setView(next);
      select(null);
    },
    [select],
  );

  // TABS: the active tab is the selected item's. Every "TABS" comment marks code to remove
  // when a project drops tabs (SETUP.md).
  const tabs = useTabs({
    active: selected,
    exists: (id) => findItem(id) !== null,
    onRestore: select,
  });
  const activeTab = findTab(tabs.state, selected)?.id ?? null;
  const closeTab = (id: string) => {
    if (id === activeTab) select(tabAfterClose(tabs.state, id));
    tabs.close(id);
  };
  useTabKeys({
    onClose: () => {
      if (activeTab !== null) closeTab(activeTab);
    },
    onStep: (step) => {
      const id = neighbourTab(tabs.state, activeTab, step);
      if (id !== null) select(id);
    },
  });

  const chooseLibrary = async () => {
    setChoosingLibrary(true);
    const picked = await chooseFolder("Choose the library folder");
    if (!picked.success) toast.error(picked.error);
    else if (picked.data) await updateLibrary(picked.data);
    setChoosingLibrary(false);
  };

  const toggleRightPanel = () => {
    if (isDesktop) setRightPanelOpen(!rightOpen);
    else setRightSheetOpen((open) => !open);
  };

  /** Shows an item, from the left panel or a view. TABS: without tabs, just select(id). */
  const selectItem = (id: string) => {
    tabs.open(id, true);
    select(id);
  };

  const sidebar = (
    <AppSidebar
      view={settingsOpen || item ? null : view}
      onNavigate={navigate}
      selected={selected}
      onSelect={selectItem}
      // TABS: without tabs, opening is selecting: onOpen={select}
      onOpen={(id) => {
        tabs.open(id, false);
        select(id);
      }}
    />
  );
  const details = <ItemDetails item={item} />;

  let content;
  if (!settings) {
    content = null;
  } else if (settingsOpen) {
    content = (
      <ScrollingScreen>
        <SettingsScreen
          settings={settings}
          onChooseLibrary={() => void chooseLibrary()}
          choosingLibrary={choosingLibrary}
          onSaveAuthor={updateAuthor}
        />
      </ScrollingScreen>
    );
  } else if (settings.libraryFolder === "") {
    content = (
      <ScrollingScreen>
        <NoLibraryNotice onChooseFolder={() => void chooseLibrary()} busy={choosingLibrary} />
      </ScrollingScreen>
    );
  } else if (item) {
    // TABS: without tabs: <CardScreen><ItemScreen item={item} /></CardScreen>
    const memory = activeTab !== null ? tabs.memoryOf(activeTab) : null;
    content = <ItemContent key={item.id} item={item} memory={memory} />;
  } else {
    content = (
      <ScrollingScreen>
        <ViewScreen view={view} onSelect={selectItem} />
      </ScrollingScreen>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <TopBar
        rightPanelOpen={isDesktop ? rightOpen : rightSheetOpen}
        theme={settings?.theme ?? "light"}
        settingsActive={settingsOpen}
        onToggleRightPanel={toggleRightPanel}
        onToggleTheme={toggleTheme}
        onOpenLeftPanel={() => setLeftSheetOpen(true)}
        onOpenSettings={() => setSettingsOpen((open) => !open)}
        onHome={() => navigate("home")}
      />

      <div className="flex min-h-0 flex-1">
        {isDesktop && (
          // The width is set by dragging, so it is an inline style.
          <aside className="relative shrink-0 border-r bg-sidebar" style={{ width: shownWidths.left }}>
            <ScrollArea className="h-full">{sidebar}</ScrollArea>
            <PanelResizeHandle
              label="Resize left panel"
              edge="right"
              width={shownWidths.left}
              min={PANEL_LIMITS.left.min}
              max={maxWidth("left", windowWidth, rightOpen ? shownWidths.right : 0)}
              defaultWidth={PANEL_LIMITS.left.default}
              onResize={(width) => panelWidths.resize("left", width)}
              onCommit={(width) => panelWidths.save("left", width)}
            />
          </aside>
        )}

        <main className="flex min-w-0 flex-1 flex-col bg-muted/40">
          {/* TABS: the tab strip, only with a tab on screen (views and Settings show none). */}
          {!settingsOpen && settings?.libraryFolder && activeTab !== null && (
            <TabStrip
              state={tabs.state}
              active={activeTab}
              nameOf={(tab) => findItem(tab.id)?.name ?? tab.id}
              onActivate={select}
              onKeep={tabs.keep}
              onClose={closeTab}
              onCloseAll={() => {
                if (activeTab !== null) select(null);
                tabs.closeAll();
              }}
              onCloseOthers={(id) => {
                select(id);
                tabs.closeOthers(id);
              }}
            />
          )}
          <div className="min-h-0 flex-1">{content}</div>
        </main>

        {isDesktop && rightOpen && (
          <aside className="relative shrink-0 border-l bg-background" style={{ width: shownWidths.right }}>
            <PanelResizeHandle
              label="Resize right panel"
              edge="left"
              width={shownWidths.right}
              min={PANEL_LIMITS.right.min}
              max={maxWidth("right", windowWidth, shownWidths.left)}
              defaultWidth={PANEL_LIMITS.right.default}
              onResize={(width) => panelWidths.resize("right", width)}
              onCommit={(width) => panelWidths.save("right", width)}
            />
            <ScrollArea className="h-full">{details}</ScrollArea>
          </aside>
        )}
      </div>

      {!isDesktop && (
        <>
          <Sheet open={leftSheetOpen} onOpenChange={setLeftSheetOpen}>
            <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
              <div className="px-5 pt-5">
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
                <SheetDescription className="sr-only">Items</SheetDescription>
              </div>
              <ScrollArea className="min-h-0 flex-1">{sidebar}</ScrollArea>
            </SheetContent>
          </Sheet>

          <Sheet open={rightSheetOpen} onOpenChange={setRightSheetOpen}>
            <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
              <SheetTitle className="sr-only">Details</SheetTitle>
              <SheetDescription className="sr-only">Details of the selected item</SheetDescription>
              <ScrollArea className="min-h-0 flex-1 pt-8">{details}</ScrollArea>
            </SheetContent>
          </Sheet>
        </>
      )}

      <Toaster />
    </div>
  );
}

interface ItemContentProps {
  item: SampleItem;
  /** The item's tab memory, so its scroll position comes back; `null` without a tab. */
  memory: TabMemory | null;
}

/**
 * TABS: the selected item in the main area. With a tab, the tab joins its card and its scroll
 * position comes back.
 */
function ItemContent({ item, memory }: ItemContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scratch] = useState<TabMemory>(() => ({ scroll: null }));
  useTabScroll(ref, memory ?? scratch, true);
  return (
    <CardScreen joined={memory !== null} scrollRef={ref}>
      <ItemScreen item={item} />
    </CardScreen>
  );
}

interface ViewScreenProps {
  view: View;
  /** The view opened an item (a table row, a list entry). */
  onSelect: (id: string) => void;
}

/** The screen for a view from the left panel. Add a project's own screens here. */
function ViewScreen({ view, onSelect }: ViewScreenProps) {
  switch (view) {
    case "home":
      return <HomeScreen />;
    case "overview":
      return <OverviewScreen onSelect={onSelect} />;
    case "components":
      return <ComponentsScreen />;
    case "activity":
      return <ActivityScreen onSelect={onSelect} />;
  }
}
