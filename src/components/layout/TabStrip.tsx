import { FileText, X } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { TabMenu } from "@/components/layout/TabMenu";
import type { TabsState } from "@/lib/tabs";
import { cn } from "@/lib/utils";
import type { Tab } from "@/types/tabs";

interface TabStripProps {
  state: TabsState;
  /** The active tab's ID, or `null`. */
  active: string | null;
  nameOf: (tab: Tab) => string;
  onActivate: (id: string) => void;
  /** Double-click on a preview tab: keep it. */
  onKeep: (id: string) => void;
  onClose: (id: string) => void;
  onCloseAll: () => void;
  /** Closes every tab but this one. */
  onCloseOthers: (id: string) => void;
}

/** The open tabs, as folder tabs above the main area; the active one joins the white card below. */
export function TabStrip({
  state,
  active,
  nameOf,
  onActivate,
  onKeep,
  onClose,
  onCloseAll,
  onCloseOthers,
}: TabStripProps) {
  const { tabs } = state;
  /** The tab whose right-click menu is open. */
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const strip = useRef<HTMLDivElement>(null);
  /** The tab the arrow keys are on; the active one when there is none. */
  const [focused, setFocused] = useState<string | null>(null);
  const has = (id: string | null) => tabs.some((tab) => tab.id === id);
  const tabStop = has(focused) ? focused : has(active) ? active : tabs[0]?.id;

  useEffect(() => {
    strip.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, tabs]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const here = tabs.findIndex((tab) => buttons.current.get(tab.id) === event.target);
    if (here === -1) return;
    const count = tabs.length;
    const next = {
      ArrowRight: (here + 1) % count,
      ArrowLeft: (here - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons.current.get(tabs[next].id)?.focus();
  };

  return (
    <div className="flex shrink-0 px-4 pt-6 md:px-7">
      <div
        ref={strip}
        role="tablist"
        aria-label="Open tabs"
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          // Left the strip: the Tab key comes back to the active tab.
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
        }}
        // The side margins keep the tabs, scrolled too, off the card's rounded corners.
        className="relative z-10 mx-4 -mb-px flex min-w-0 flex-1 items-end gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none]"
      >
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            name={nameOf(tab)}
            preview={tab.preview}
            active={tab.id === active}
            tabStop={tab.id === tabStop}
            onActivate={() => onActivate(tab.id)}
            onKeep={() => onKeep(tab.id)}
            onClose={() => onClose(tab.id)}
            onMenu={(x, y) => setMenu({ id: tab.id, x, y })}
            onFocus={() => setFocused(tab.id)}
            buttonRef={(element) => {
              if (element) buttons.current.set(tab.id, element);
              else buttons.current.delete(tab.id);
            }}
          />
        ))}
      </div>
      {menu && (
        <TabMenu
          x={menu.x}
          y={menu.y}
          hasOthers={tabs.length > 1}
          onCloseAll={onCloseAll}
          onCloseOthers={() => onCloseOthers(menu.id)}
          onDismiss={() => setMenu(null)}
        />
      )}
    </div>
  );
}

interface TabItemProps {
  name: string;
  /** A preview tab: italic until it is kept. */
  preview: boolean;
  active: boolean;
  tabStop: boolean;
  onActivate: () => void;
  onKeep: () => void;
  onClose: () => void;
  /** Right-click, at this point of the window. */
  onMenu: (x: number, y: number) => void;
  onFocus: () => void;
  buttonRef: (element: HTMLButtonElement | null) => void;
}

function TabItem({
  name,
  preview,
  active,
  tabStop,
  onActivate,
  onKeep,
  onClose,
  onMenu,
  onFocus,
  buttonRef,
}: TabItemProps) {
  return (
    <div
      role="presentation"
      data-active={active}
      title={name}
      // Middle button: no autoscroll, close on release.
      onMouseDown={(event) => {
        if (event.button === 1) event.preventDefault();
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu(event.clientX, event.clientY);
      }}
      onAuxClick={(event) => {
        if (event.button === 1) onClose();
      }}
      className={cn(
        "flex max-w-60 shrink-0 items-center rounded-t-lg border border-b-0 pr-1.5 transition-colors",
        // The active tab covers the card's top border; the others stop just above it.
        active
          ? "h-9 bg-background"
          : "mb-px h-8 bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      <button
        type="button"
        role="tab"
        aria-selected={active}
        tabIndex={tabStop ? 0 : -1}
        ref={buttonRef}
        onClick={onActivate}
        onDoubleClick={onKeep}
        onFocus={onFocus}
        className={cn(
          "flex h-full min-w-0 items-center gap-2 rounded-t-lg pr-3 pl-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
          active ? "text-base font-bold" : "text-sm",
          preview && "italic",
        )}
      >
        <FileText className="size-4 shrink-0" />
        <span className={cn("truncate", preview && "pr-0.5")}>{name}</span>
      </button>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Close ${name}`}
        title={active ? "Close (Ctrl+W)" : "Close"}
        onClick={onClose}
        className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted-foreground/15 hover:text-foreground"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
