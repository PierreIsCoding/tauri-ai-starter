import { MousePointerClick } from "lucide-react";
import type { SampleItem } from "@/lib/sample-data";

interface ItemDetailsProps {
  item: SampleItem | null;
}

/** Placeholder for the right panel: facts about the selected item, or "Nothing selected". */
export function ItemDetails({ item }: ItemDetailsProps) {
  if (!item) {
    return (
      <div className="flex flex-col items-center gap-2 px-5 py-16 text-center text-sm text-muted-foreground">
        <MousePointerClick className="size-6" />
        Nothing selected
      </div>
    );
  }
  const facts: [string, string][] = [
    ["Type", item.type],
    ["Size", item.size],
    ["Modified", item.modified],
    ["Owner", item.owner],
  ];
  return (
    <div className="flex flex-col gap-5 px-5 py-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{item.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{item.summary}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
