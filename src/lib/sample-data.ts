/**
 * Placeholder content for the shell: a hard-coded tree of folders and items. Replace it with
 * the project's own data (and delete `src/components/sample/` with it).
 */

export type SampleItemType = "Document" | "Spreadsheet" | "Image" | "Presentation";

export interface SampleItem {
  /** Unique and stable: tabs are saved by it in `config.json`. */
  id: string;
  name: string;
  type: SampleItemType;
  size: string;
  modified: string;
  owner: string;
  summary: string;
}

export interface SampleFolder {
  id: string;
  name: string;
  items: SampleItem[];
}

export const SAMPLE_FOLDERS: SampleFolder[] = [
  {
    id: "projects",
    name: "Projects",
    items: [
      {
        id: "projects/roadmap",
        name: "Roadmap 2027",
        type: "Document",
        size: "48 KB",
        modified: "2026-12-12",
        owner: "Sam",
        summary: "The plan for next year, quarter by quarter.",
      },
      {
        id: "projects/budget",
        name: "Budget",
        type: "Spreadsheet",
        size: "112 KB",
        modified: "2026-12-03",
        owner: "Alex",
        summary: "Costs and income per project, with a total per month.",
      },
      {
        id: "projects/kickoff",
        name: "Kick-off slides",
        type: "Presentation",
        size: "2.4 MB",
        modified: "2026-11-28",
        owner: "Sam",
        summary: "Slides for the first meeting with the whole team.",
      },
    ],
  },
  {
    id: "research",
    name: "Research",
    items: [
      {
        id: "research/interviews",
        name: "User interviews",
        type: "Document",
        size: "86 KB",
        modified: "2026-12-15",
        owner: "Robin",
        summary: "Notes from eight interviews, with the main findings at the top.",
      },
      {
        id: "research/survey",
        name: "Survey results",
        type: "Spreadsheet",
        size: "340 KB",
        modified: "2026-12-09",
        owner: "Robin",
        summary: "Answers from 212 people, one row per answer.",
      },
      {
        id: "research/sketches",
        name: "Sketches",
        type: "Image",
        size: "5.1 MB",
        modified: "2026-11-30",
        owner: "Alex",
        summary: "Photos of whiteboard sketches from the design day.",
      },
    ],
  },
  {
    id: "archive",
    name: "Archive",
    items: [
      {
        id: "archive/report-2025",
        name: "Year report 2025",
        type: "Document",
        size: "1.2 MB",
        modified: "2026-01-20",
        owner: "Sam",
        summary: "What happened last year, in twelve pages.",
      },
      {
        id: "archive/logo",
        name: "Old logo",
        type: "Image",
        size: "220 KB",
        modified: "2025-06-02",
        owner: "Alex",
        summary: "The logo before the redesign, kept for reference.",
      },
    ],
  },
];

const ITEMS = new Map(SAMPLE_FOLDERS.flatMap((folder) => folder.items.map((item) => [item.id, item])));

export function findItem(id: string | null): SampleItem | null {
  return (id !== null && ITEMS.get(id)) || null;
}

/** The folders with only the items whose name contains `text` (letter case ignored). */
export function filterFolders(folders: SampleFolder[], text: string): SampleFolder[] {
  const query = text.trim().toLowerCase();
  if (query === "") return folders;
  return folders
    .map((folder) => ({
      ...folder,
      items: folder.items.filter((item) => item.name.toLowerCase().includes(query)),
    }))
    .filter((folder) => folder.items.length > 0);
}
