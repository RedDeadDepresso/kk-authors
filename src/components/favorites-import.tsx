import { Button } from "@/components/ui/button";
import type { Author } from "@/lib/authors";
import {
  FavoritesFileError,
  matchFavorites,
  parseFavoritesFile,
} from "@/lib/import-favorites";
import { Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface FavoritesImportProps {
  authors: Author[];
  loading: boolean;
  /** Marks the names as favorites; returns how many were not favorites yet. */
  onAdd: (names: string[]) => number;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * "Import favorites": reads a file made by KKAFIO's Export Favorite Authors task
 * and marks the authors it links to as favorites. The file is picked with the
 * button or dropped anywhere on the page. Favorites are only ever added.
 */
export function FavoritesImport({ authors, loading, onAdd }: FavoritesImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const importFile = useCallback(
    async (file: File) => {
      if (loading || authors.length === 0) {
        toast.error("The authors are still loading. Try again in a moment.");
        return;
      }
      try {
        const { names, unmatchedLinks } = matchFavorites(
          authors,
          parseFavoritesFile(await file.text()),
        );
        const added = onAdd(names);
        const already = names.length - added;
        toast.success(
          names.length === 0
            ? "None of the links in the file match an author in the list."
            : `Added ${plural(added, "author")} to your favorites` +
                (already ? ` (${already} already were)` : "") +
                ".",
          {
            description:
              unmatchedLinks > 0
                ? `${plural(unmatchedLinks, "link")} in the file ${unmatchedLinks === 1 ? "is" : "are"} not in the list.`
                : undefined,
          },
        );
      } catch (e) {
        toast.error(
          e instanceof FavoritesFileError ? e.message : "Could not read that file.",
        );
      }
    },
    [authors, loading, onAdd],
  );

  // Drop a file anywhere on the page. Only file drags are touched, so dragging
  // text or links around the page behaves as before.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files");

    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      setDragging(true);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault(); // without this the browser opens the file
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const file = e.dataTransfer?.files[0];
      if (file) void importFile(file);
    };

    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [importFile]);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void importFile(file);
          e.target.value = ""; // so the same file can be picked again
        }}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        title="Import the favorites file made by KKAFIO's Export Favorite Authors task"
      >
        <Upload />
        Import favorites
      </Button>

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6">
          <div className="rounded-xl border-2 border-dashed border-primary px-10 py-16 text-center text-xl font-semibold">
            Drop the KKAFIO favorites file to import it
          </div>
        </div>
      )}
    </>
  );
}
