import { FileText } from "lucide-react";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import type { SampleItem } from "@/lib/sample-data";

interface ItemScreenProps {
  item: SampleItem;
}

/** Placeholder for an item in the main area: its name and some text. Shown in a white card. */
export function ItemScreen({ item }: ItemScreenProps) {
  return (
    <div className="max-w-3xl">
      <ScreenHeader title={item.name} subtitle={item.type} />
      <div className="flex flex-col gap-4 text-sm leading-relaxed">
        <div className="flex items-center gap-2 text-muted-foreground">
          <FileText className="size-4" />
          <span>{item.summary}</span>
        </div>
        <p>
          This is placeholder text for the selected item. A real app shows the item's content
          here: a document, a form, a table or anything else the project needs.
        </p>
        <p className="text-muted-foreground">
          Double-click the item in the left panel, or its tab, to keep the tab; otherwise the next
          item you select takes its place. The tabs come back when the app starts again.
        </p>
      </div>
    </div>
  );
}
