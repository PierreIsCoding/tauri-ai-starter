import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ShowcaseCardProps {
  /** The component's name, e.g. `Button`. */
  title: string;
  /** Its file under `src/components/`, e.g. `ui/button.tsx`. */
  file: string;
  /** Spans both grid columns. */
  wide?: boolean;
  children: ReactNode;
}

/** One card on the Components screen: a component's name, its file and its examples. */
export function ShowcaseCard({ title, file, wide = false, children }: ShowcaseCardProps) {
  return (
    <Card className={cn(wide && "lg:col-span-2")}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          <code>{file}</code>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
    </Card>
  );
}

interface ExampleProps {
  label: string;
  className?: string;
  children: ReactNode;
}

/** A labelled row of examples inside a `ShowcaseCard`. */
export function Example({ label, className, children }: ExampleProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>{children}</div>
    </div>
  );
}
