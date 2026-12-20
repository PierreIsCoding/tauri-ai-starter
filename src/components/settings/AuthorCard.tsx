import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthorCardProps {
  author: string;
  hasLibrary: boolean;
  onSave: (name: string) => Promise<void>;
}

/** An example setting stored in `settings.md` (`author`); copy it for the project's own. */
export function AuthorCard({ author, hasLibrary, onSave }: AuthorCardProps) {
  const [value, setValue] = useState(author);

  const save = () => {
    const name = value.trim();
    if (name !== author) void onSave(name);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>You</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Label htmlFor="author-name">Your name</Label>
        <Input
          id="author-name"
          value={value}
          placeholder="Your name"
          disabled={!hasLibrary}
          onChange={(event) => setValue(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <p className="text-xs text-muted-foreground">
          {hasLibrary ? (
            <>
              Saved as <code className="font-mono">author:</code> in{" "}
              <code className="font-mono">settings.md</code>.
            </>
          ) : (
            "Choose a library folder first; your name is stored there."
          )}
        </p>
      </CardContent>
    </Card>
  );
}
