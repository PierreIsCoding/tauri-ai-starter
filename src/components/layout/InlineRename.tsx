import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface InlineRenameProps {
  /** The current name; the field starts with it, selected. */
  value: string;
  label: string;
  /** Called with the trimmed new name; only when it is non-empty and different. */
  onSave: (name: string) => void;
  onDone: () => void;
  className?: string;
  /** Shown muted after the field, not editable (e.g. a file's extension). */
  suffix?: string | null;
}

/** A name turned into a text field: Enter or leaving the field saves, Escape cancels. */
export function InlineRename({
  value,
  label,
  onSave,
  onDone,
  className,
  suffix = null,
}: InlineRenameProps) {
  const [text, setText] = useState(value);
  // Enter and blur both end editing: only the first one counts.
  const [finished, setFinished] = useState(false);

  const finish = (save: boolean) => {
    if (finished) return;
    setFinished(true);
    const name = text.trim();
    if (save && name !== "" && name !== value) onSave(name);
    onDone();
  };

  const field = (
    <Input
      value={text}
      aria-label={label}
      autoFocus
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") finish(true);
        if (event.key === "Escape") finish(false);
        // Keys typed here are not app shortcuts.
        event.stopPropagation();
      }}
      onBlur={() => finish(true)}
      className={cn("h-auto py-1", suffix && "min-w-0 flex-1", className)}
    />
  );
  if (!suffix) return field;
  return (
    <div className="flex min-w-0 items-center gap-1">
      {field}
      <span className={cn("shrink-0 text-muted-foreground", className)}>{suffix}</span>
    </div>
  );
}
