import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { AuthorCard } from "@/components/settings/AuthorCard";
import { LibrariesCard } from "@/components/settings/LibrariesCard";
import type { Settings } from "@/types/settings";

interface SettingsScreenProps {
  settings: Settings;
  onChooseLibrary: () => void;
  choosingLibrary: boolean;
  onSaveAuthor: (name: string) => Promise<void>;
}

/** Settings: one card per group. Add the project's own cards here. */
export function SettingsScreen({
  settings,
  onChooseLibrary,
  choosingLibrary,
  onSaveAuthor,
}: SettingsScreenProps) {
  const hasLibrary = settings.libraryFolder !== "";
  return (
    <div className="max-w-3xl">
      <ScreenHeader title="Settings" subtitle="Saved automatically." />
      <div className="flex flex-col gap-4">
        <LibrariesCard
          libraryFolder={settings.libraryFolder}
          busy={choosingLibrary}
          onChoose={onChooseLibrary}
        />
        <AuthorCard
          key={`${settings.libraryFolder}|${settings.author}`}
          author={settings.author}
          hasLibrary={hasLibrary}
          onSave={onSaveAuthor}
        />
      </div>
    </div>
  );
}
