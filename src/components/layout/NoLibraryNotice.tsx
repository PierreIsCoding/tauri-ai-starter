import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NoLibraryNoticeProps {
  onChooseFolder: () => void;
  busy?: boolean;
}

/** Shown in the main area until a library folder is chosen. */
export function NoLibraryNotice({ onChooseFolder, busy = false }: NoLibraryNoticeProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <FolderOpen className="size-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">Choose a library folder to get started.</p>
      <Button onClick={onChooseFolder} disabled={busy}>
        Choose folder
      </Button>
    </div>
  );
}
