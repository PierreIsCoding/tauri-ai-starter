import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ShowcaseCard } from "@/components/sample/components/Showcase";
import { SAMPLE_FOLDERS } from "@/lib/sample-data";

const ITEM_NAMES = SAMPLE_FOLDERS.flatMap((folder) => folder.items.map((item) => item.name));

/** A nested Card with every part: header, action, content and footer. */
export function CardCard() {
  return (
    <ShowcaseCard title="Card" file="ui/card.tsx">
      <Card size="sm">
        <CardHeader>
          <CardTitle>Nested card</CardTitle>
          <CardDescription>With an action and a footer.</CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="More">
              <MoreHorizontal />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">Card content.</CardContent>
        <CardFooter className="gap-2">
          <Button size="sm">Save</Button>
          <Button size="sm" variant="outline">
            Cancel
          </Button>
        </CardFooter>
      </Card>
    </ShowcaseCard>
  );
}

/** ScrollArea of a fixed height with the sample item names. */
export function ScrollAreaCard() {
  return (
    <ShowcaseCard title="ScrollArea" file="ui/scroll-area.tsx">
      <ScrollArea className="h-32 rounded-lg border">
        <ul className="flex flex-col gap-2 p-3 text-sm">
          {ITEM_NAMES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </ScrollArea>
    </ShowcaseCard>
  );
}

/** Separator, horizontal and vertical. */
export function SeparatorCard() {
  return (
    <ShowcaseCard title="Separator" file="ui/separator.tsx">
      <div className="flex flex-col gap-3 text-sm">
        <p>Above the line</p>
        <Separator />
        <div className="flex h-5 items-center gap-3">
          <span>Docs</span>
          <Separator orientation="vertical" />
          <span>Source</span>
          <Separator orientation="vertical" />
          <span>Issues</span>
        </div>
      </div>
    </ShowcaseCard>
  );
}
