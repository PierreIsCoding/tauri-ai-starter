import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LibrariesCardProps {
  libraryFolder: string;
  busy: boolean;
  onChoose: () => void;
}

/** Stored paths use forward slashes; Windows shows backslashes. */
function toDisplayPath(path: string): string {
  return path.replaceAll("/", "\\");
}

export function LibrariesCard({ libraryFolder, busy, onChoose }: LibrariesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Library</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Label htmlFor="library-folder">Library folder</Label>
        <div className="flex gap-2">
          <Input
            id="library-folder"
            readOnly
            value={toDisplayPath(libraryFolder)}
            placeholder="No folder chosen"
            className="font-mono text-xs"
          />
          <Button variant="outline" onClick={onChoose} disabled={busy}>
            Choose folder…
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Where the app keeps <code className="font-mono">settings.md</code> and your data.
        </p>
      </CardContent>
    </Card>
  );
}
