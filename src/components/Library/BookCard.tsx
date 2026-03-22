import { useState } from "react";
import { motion } from "framer-motion";
import { MoreVertical, Trash2, BookOpen } from "lucide-react";
import type { BookMeta } from "../../types/book";
import { formatFileSize } from "../../utils/fileHandlers";

interface BookCardProps {
  book: BookMeta;
  onOpen: () => void;
  onRemove: () => void;
  mode: "grid" | "list";
}

const FORMAT_COLORS: Record<string, string> = {
  epub: "bg-blue-500",
  pdf: "bg-red-500",
  mobi: "bg-orange-500",
  azw: "bg-orange-500",
  txt: "bg-gray-500",
  cbz: "bg-purple-500",
  cbr: "bg-purple-500",
};

export function BookCard({ book, onOpen, onRemove, mode }: BookCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  if (mode === "list") {
    return (
      <div
        onClick={onOpen}
        className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer group"
      >
        {/* Cover thumbnail */}
        <div className="w-12 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
          {book.cover ? (
            <img src={book.cover} alt="" className="w-full h-full object-cover" />
          ) : (
            <BookOpen className="w-5 h-5 text-gray-300" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800 truncate">{book.title}</p>
          <p className="text-xs text-gray-400 truncate">{book.author}</p>
        </div>

        <span className={`px-2 py-0.5 rounded text-[10px] font-medium text-white uppercase ${FORMAT_COLORS[book.format]}`}>
          {book.format}
        </span>

        <span className="text-xs text-gray-300">{formatFileSize(book.fileSize)}</span>

        {/* Progress */}
        {book.progress > 0 && (
          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${book.progress}%` }}
            />
          </div>
        )}

        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Grid mode
  return (
    <div className="group relative" onClick={onOpen}>
      <motion.div
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.97 }}
        className="cursor-pointer"
      >
        {/* Cover */}
        <div className="aspect-[2/3] rounded-xl overflow-hidden bg-gray-100 shadow-md group-hover:shadow-xl transition-shadow relative">
          {book.cover ? (
            <img src={book.cover} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 p-4">
              <BookOpen className="w-10 h-10 text-gray-300 mb-2" strokeWidth={1} />
              <p className="text-xs text-gray-400 text-center line-clamp-3 font-medium">
                {book.title}
              </p>
            </div>
          )}

          {/* Format badge */}
          <span
            className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold text-white uppercase
                        opacity-0 group-hover:opacity-100 transition-opacity ${FORMAT_COLORS[book.format]}`}
          >
            {book.format}
          </span>

          {/* Progress bar at bottom */}
          {book.progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${book.progress}%` }}
              />
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
        </div>

        {/* Title & Author */}
        <div className="mt-2.5 px-1">
          <p className="text-sm font-medium text-gray-800 truncate">{book.title}</p>
          <p className="text-xs text-gray-400 truncate">{book.author}</p>
        </div>
      </motion.div>

      {/* Menu button */}
      <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1 rounded-full bg-white/80 hover:bg-white shadow-sm text-gray-500"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
        {showMenu && (
          <div className="absolute left-0 top-full mt-1 bg-white shadow-lg rounded-lg border border-gray-100 py-1 z-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
                setShowMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 w-full"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
