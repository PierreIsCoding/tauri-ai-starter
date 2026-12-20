import { FileText } from "lucide-react";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { SAMPLE_FOLDERS, type SampleItem } from "@/lib/sample-data";

interface ActivityScreenProps {
  /** An entry was clicked: show that item. */
  onSelect: (id: string) => void;
}

/** The items grouped by the month they were changed in, newest first. */
function byMonth(): [string, SampleItem[]][] {
  const items = SAMPLE_FOLDERS.flatMap((folder) => folder.items).sort((a, b) =>
    b.modified.localeCompare(a.modified),
  );
  const groups = new Map<string, SampleItem[]>();
  for (const item of items) {
    const month = new Date(`${item.modified}T00:00:00`).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });
    groups.set(month, [...(groups.get(month) ?? []), item]);
  }
  return [...groups];
}

/** Placeholder view: recent changes grouped by month. A pattern for timeline screens. */
export function ActivityScreen({ onSelect }: ActivityScreenProps) {
  return (
    <div className="max-w-3xl">
      <ScreenHeader title="Activity" subtitle="Recent changes, newest first." />
      <div className="flex flex-col gap-6">
        {byMonth().map(([month, items]) => (
          <section key={month} className="flex flex-col gap-2">
            <h2 className="text-xs font-medium text-muted-foreground">{month}</h2>
            <ul className="flex flex-col gap-1 rounded-xl border bg-background p-2">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted/60"
                  >
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">
                      <span className="font-medium">{item.owner}</span> changed{" "}
                      <span className="font-medium">{item.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {item.modified}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
