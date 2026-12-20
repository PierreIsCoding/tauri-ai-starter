import {
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  History,
  House,
  LayoutList,
  type LucideIcon,
} from "lucide-react";
import { type KeyboardEvent, type ReactNode, useState } from "react";
import { FilterInput } from "@/components/layout/FilterInput";
import { filterFolders, SAMPLE_FOLDERS, type SampleFolder, type SampleItem } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import type { View } from "@/types/view";

/** The left panel's **Views**: add a project's own screens here (and to `View` in `types/view.ts`). */
const VIEWS: { view: View; label: string; icon: LucideIcon }[] = [
  { view: "home", label: "Home", icon: House },
  { view: "overview", label: "Overview", icon: LayoutList },
  { view: "components", label: "Components", icon: LayoutList },
  { view: "activity", label: "Activity", icon: History },
];

interface AppSidebarProps {
  /** The view on screen, highlighted; `null` while an item or Settings is shown. */
  view: View | null;
  onNavigate: (view: View) => void;
  selected: string | null;
  onSelect: (id: string) => void;
  /** Double-click or Enter: open the item in a tab that stays (not a preview). */
  onOpen: (id: string) => void;
}

/**
 * The left panel: the **Views** (screens), then a filter box and the placeholder tree from
 * `sample-data.ts`. Folders expand and collapse; while filtering, every folder with a match is
 * open.
 */
export function AppSidebar({ view, onNavigate, selected, onSelect, onOpen }: AppSidebarProps) {
  const [filter, setFilter] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const filtering = filter.trim() !== "";
  const folders = filterFolders(SAMPLE_FOLDERS, filter);

  const toggle = (id: string) =>
    setCollapsed((now) => {
      const next = new Set(now);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <nav className="flex flex-col gap-6 px-3 py-5" aria-label="Navigation">
      <Section title="Views">
        <ul className="flex flex-col gap-0.5">
          {VIEWS.map(({ view: id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={view === id ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                  view === id
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Items">
      <FilterInput
          value={filter}
          onValueChange={setFilter}
          placeholder="Filter items"
          className="bg-background"
        />
      {folders.length === 0 ? (
        <p className="px-2.5 py-1 text-sm text-muted-foreground">No items match</p>
      ) : (
        <ul role="tree" className="flex flex-col gap-0.5">
          {folders.map((folder) => (
            <FolderRow
              key={folder.id}
              folder={folder}
              open={filtering || !collapsed.has(folder.id)}
              selected={selected}
              onToggle={() => toggle(folder.id)}
              onSelect={onSelect}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}
      </Section>
    </nav>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-2.5 text-xs font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

interface FolderRowProps {
  folder: SampleFolder;
  open: boolean;
  selected: string | null;
  onToggle: () => void;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
}

function FolderRow({ folder, open, selected, onToggle, onSelect, onOpen }: FolderRowProps) {
  const Icon = open ? FolderOpen : Folder;
  return (
    <li role="treeitem" aria-expanded={open}>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
      >
        <ChevronRight
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")}
        />
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate">{folder.name}</span>
      </button>
      {open && (
        <ul role="group" className="flex flex-col gap-0.5 pt-0.5">
          {folder.items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              active={item.id === selected}
              onSelect={() => onSelect(item.id)}
              onOpen={() => onOpen(item.id)}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

interface ItemRowProps {
  item: SampleItem;
  active: boolean;
  onSelect: () => void;
  onOpen: () => void;
}

function ItemRow({ item, active, onSelect, onOpen }: ItemRowProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    onSelect();
    onOpen();
  };
  return (
    <li role="treeitem" aria-selected={active}>
      <button
        type="button"
        onClick={onSelect}
        onDoubleClick={onOpen}
        onKeyDown={onKeyDown}
        title={`${item.name} (double-click to keep its tab)`}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg py-1.5 pr-2 pl-8 text-left text-sm transition-colors",
          active
            ? "bg-primary/10 font-medium text-primary"
            : "text-sidebar-foreground hover:bg-sidebar-accent",
        )}
      >
        <FileText className="size-4 shrink-0" />
        <span className="truncate">{item.name}</span>
      </button>
    </li>
  );
}
