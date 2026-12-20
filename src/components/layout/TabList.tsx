import { cn } from "@/lib/utils";

interface TabListProps<T extends string> {
  /** `count`, when given, shows after the label. */
  tabs: { tab: T; label: string; count?: number }[];
  tab: T;
  onChange: (tab: T) => void;
}

/** A row of tabs in a muted pill, for switching views inside a screen. */
export function TabList<T extends string>({ tabs, tab, onChange }: TabListProps<T>) {
  return (
    <div role="tablist" className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
      {tabs.map(({ tab: id, label, count }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
            tab === id && "bg-background font-medium text-foreground shadow-sm",
          )}
        >
          {label}
          {count !== undefined && (
            <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">{count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
