import { SAMPLE_FOLDERS } from "@/lib/sample-data";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShowcaseCard } from "@/components/sample/components/Showcase";

const ITEMS = SAMPLE_FOLDERS.flatMap((folder) => folder.items);
/** The row shown as selected, to show the selected style. */
const SELECTED_ID = ITEMS[1]?.id;

/** Table with the sample items; one row shown as selected. */
export function TableCard() {
  return (
    <ShowcaseCard title="Table" file="ui/table.tsx" wide>
      <Table>
        <TableCaption>The sample items from src/lib/sample-data.ts.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Size</TableHead>
            <TableHead className="text-right">Modified</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ITEMS.map((item) => (
            <TableRow key={item.id} data-state={item.id === SELECTED_ID ? "selected" : undefined}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell className="text-muted-foreground">{item.type}</TableCell>
              <TableCell className="text-right text-muted-foreground tabular-nums">
                {item.size}
              </TableCell>
              <TableCell className="text-right text-muted-foreground tabular-nums">
                {item.modified}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ShowcaseCard>
  );
}
