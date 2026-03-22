import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { useBookStore } from "../../store/useBookStore";
import { pickBookFiles, createBookMeta } from "../../utils/fileHandlers";

interface ImportButtonProps {
  large?: boolean;
}

export function ImportButton({ large }: ImportButtonProps) {
  const { addBook } = useBookStore();
  const [importing, setImporting] = useState(false);

  const handleImport = async () => {
    try {
      setImporting(true);
      const files = await pickBookFiles();

      for (const file of files) {
        const meta = await createBookMeta(file);
        if (meta) addBook(meta);
      }
    } catch (err) {
      console.error("Import error:", err);
    } finally {
      setImporting(false);
    }
  };

  if (large) {
    return (
      <button
        onClick={handleImport}
        disabled={importing}
        className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl
                   hover:bg-gray-800 active:scale-[0.98] transition-all font-medium disabled:opacity-50"
      >
        {importing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Plus className="w-5 h-5" />
        )}
        Import Books
      </button>
    );
  }

  return (
    <button
      onClick={handleImport}
      disabled={importing}
      className="p-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800
                 active:scale-95 transition-all disabled:opacity-50"
      title="Import books"
    >
      {importing ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Plus className="w-5 h-5" />
      )}
    </button>
  );
}
