import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { ButtonCard } from "@/components/sample/components/ButtonCard";
import {
  CheckboxCard,
  InputCard,
  LabelCard,
  SelectCard,
  TextareaCard,
} from "@/components/sample/components/FormCards";
import { CardCard, ScrollAreaCard, SeparatorCard } from "@/components/sample/components/LayoutCards";
import {
  DialogCard,
  DropdownMenuCard,
  PopoverCard,
  SheetCard,
  ToastCard,
  TooltipCard,
} from "@/components/sample/components/OverlayCards";
import { TableCard } from "@/components/sample/components/TableCard";

/**
 * Placeholder view: every shadcn/ui component in `src/components/ui/` in its variants, sizes and
 * states. Cards are in alphabetical order; the wide ones (Button, Table) come last so the
 * half-width cards pair up.
 */
export function ComponentsScreen() {
  return (
    <div className="max-w-5xl">
      <ScreenHeader
        title="Components"
        subtitle="The shadcn/ui components on the theme variables in src/index.css."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <CardCard />
        <CheckboxCard />
        <DialogCard />
        <DropdownMenuCard />
        <InputCard />
        <LabelCard />
        <PopoverCard />
        <ScrollAreaCard />
        <SelectCard />
        <SeparatorCard />
        <SheetCard />
        <TextareaCard />
        <ToastCard />
        <TooltipCard />
        <ButtonCard />
        <TableCard />
      </div>
    </div>
  );
}
