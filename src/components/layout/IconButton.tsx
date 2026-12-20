import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  /** `sm`: 32 px, e.g. next to tabs. */
  size?: "lg" | "sm";
}

/** Square outlined icon button with a tooltip, as in the top bar of the screenshots. */
export function IconButton({
  icon: Icon,
  label,
  onClick,
  active = false,
  disabled = false,
  size = "lg",
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon-lg"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          disabled={disabled}
          className={cn(
            size === "lg" ? "size-10 rounded-xl" : "size-8 rounded-lg",
            active && "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
          )}
        >
          <Icon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
