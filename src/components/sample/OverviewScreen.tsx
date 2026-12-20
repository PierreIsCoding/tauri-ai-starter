import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { SAMPLE_FOLDERS } from "@/lib/sample-data";

interface OverviewScreenProps {
  /** A row was clicked: show that item. */
  onSelect: (id: string) => void;
}

const ROWS = SAMPLE_FOLDERS.flatMap((folder) =>
  folder.items.map((item) => ({ ...item, folder: folder.name })),
);

/** Placeholder view: every item in one table. A pattern for list and table screens. */
export function OverviewScreen({ onSelect }: OverviewScreenProps) {
  return (
    <div className="max-w-4xl">
      <ScreenHeader title="Overview" subtitle={`All ${ROWS.length} items. Click a row to open it.`} />
      <div className="overflow-x-auto rounded-xl border bg-background">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Name</th>
              <th className="px-4 py-2.5 font-medium">Folder</th>
              <th className="px-4 py-2.5 font-medium">Type</th>
              <th className="px-4 py-2.5 font-medium">Owner</th>
              <th className="px-4 py-2.5 text-right font-medium">Modified</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr
                key={row.id}
                onClick={() => onSelect(row.id)}
                className="cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/50"
              >
                <td className="px-4 py-2.5 font-medium">
                  {/* A real button, so rows can be opened from the keyboard too. */}
                  <button type="button" className="text-left outline-none focus-visible:underline">
                    {row.name}
                  </button>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.folder}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.type}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{row.owner}</td>
                <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">
                  {row.modified}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
