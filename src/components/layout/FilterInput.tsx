import { Funnel, X } from "lucide-react";
import { type KeyboardEvent, useRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FilterInputProps {
  value: string;
  onValueChange: (text: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Also the field's accessible name. */
  placeholder: string;
  /** Gets the field once it is in the page (e.g. to focus it). */
  inputRef?: (element: HTMLInputElement | null) => void;
  /** Classes for the field: height, rounding; room for the funnel (`pl-9`) is there by default. */
  className?: string;
  /** Classes for the box around it: width. */
  wrapperClassName?: string;
  /** Classes for the funnel's place, to line it up with the field's padding. */
  iconClassName?: string;
}

/**
 * A filter box: funnel icon, the field, and an **×** that clears it while there is text.
 * Clearing keeps the focus in the field.
 */
export function FilterInput({
  value,
  onValueChange,
  onKeyDown,
  placeholder,
  inputRef,
  className,
  wrapperClassName,
  iconClassName,
}: FilterInputProps) {
  const field = useRef<HTMLInputElement | null>(null);
  const clear = () => {
    onValueChange("");
    field.current?.focus();
  };
  return (
    <div className={cn("relative", wrapperClassName)}>
      <Funnel
        className={cn(
          "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground",
          iconClassName,
        )}
      />
      <Input
        ref={(element) => {
          field.current = element;
          inputRef?.(element);
        }}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn("pr-9 pl-9", className)}
      />
      {value !== "" && (
        <button
          type="button"
          aria-label="Clear filter"
          title="Clear filter"
          onClick={clear}
          className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
