import { useState } from "react";
import { Copy, Info, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ShowcaseCard } from "@/components/sample/components/Showcase";

/** Dialog with a title, a description, a field and footer buttons. */
export function DialogCard() {
  return (
    <ShowcaseCard title="Dialog" file="ui/dialog.tsx">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" className="self-start">
            Open dialog
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename item</DialogTitle>
            <DialogDescription>A placeholder dialog: nothing is renamed.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="dialog-name">Name</Label>
            <Input id="dialog-name" defaultValue="Roadmap 2027" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button onClick={() => toast("Nothing was renamed.")}>Save</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ShowcaseCard>
  );
}

/** DropdownMenu with a label, items, a separator, a checkbox item and a destructive item. */
export function DropdownMenuCard() {
  const [pinned, setPinned] = useState(true);

  return (
    <ShowcaseCard title="DropdownMenu" file="ui/dropdown-menu.tsx">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="self-start">
            Open menu
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuLabel>Item</DropdownMenuLabel>
          <DropdownMenuItem>
            <Pencil />
            Rename
            <DropdownMenuShortcut>F2</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Info />
            Details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pinned
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ShowcaseCard>
  );
}

/** Popover with a short text and a field. */
export function PopoverCard() {
  return (
    <ShowcaseCard title="Popover" file="ui/popover.tsx">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="self-start">
            Open popover
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">A popover holds a few quick settings.</p>
          <Input aria-label="Width" defaultValue="320" />
        </PopoverContent>
      </Popover>
    </ShowcaseCard>
  );
}

/** Sheet from the left and from the right. */
export function SheetCard() {
  return (
    <ShowcaseCard title="Sheet" file="ui/sheet.tsx">
      <div className="flex flex-wrap gap-2">
        <SideSheet side="left" />
        <SideSheet side="right" />
      </div>
    </ShowcaseCard>
  );
}

function SideSheet({ side }: { side: "left" | "right" }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open {side}</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Sheet from the {side}</SheetTitle>
          <SheetDescription>The narrow window shows the side panels like this.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

/** Toasts through the `Toaster` mounted in the shell. */
export function ToastCard() {
  return (
    <ShowcaseCard title="Toast" file="ui/sonner.tsx">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => toast("A plain message.")}>
          Toast
        </Button>
        <Button variant="outline" onClick={() => toast.success("Saved.")}>
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.error("Couldn't save the file.")}>
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast("Item deleted.", {
              action: { label: "Undo", onClick: () => toast("Nothing was deleted.") },
            })
          }
        >
          With Undo
        </Button>
      </div>
    </ShowcaseCard>
  );
}

/** Tooltip on an icon button. */
export function TooltipCard() {
  return (
    <ShowcaseCard title="Tooltip" file="ui/tooltip.tsx">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Details" className="self-start">
            <Info />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Details</TooltipContent>
      </Tooltip>
    </ShowcaseCard>
  );
}
