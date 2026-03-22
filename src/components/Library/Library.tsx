import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Search,
  Grid3X3,
  List,
  SortAsc,
} from "lucide-react";
import { useBookStore } from "../../store/useBookStore";
import { BookCard } from "./BookCard";
import { ImportButton } from "./ImportButton";

export function Library() {
  const { books, searchQuery, setSearchQuery, sortBy, setSortBy, openBook, removeBook } = useBookStore();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showSortMenu, setShowSortMenu] = useState(false);

  const filteredBooks = useMemo(() => {
    let result = [...books];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "title":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "author":
        result.sort((a, b) => a.author.localeCompare(b.author));
        break;
      case "recent":
        result.sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0));
        break;
      case "added":
        result.sort((a, b) => b.addedAt - a.addedAt);
        break;
    }

    return result;
  }, [books, searchQuery, sortBy]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-gray-800" strokeWidth={1.5} />
          <h1 className="text-xl font-semibold text-gray-800 tracking-tight">
            PageTurn
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search library..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 w-64 bg-gray-50 border border-gray-200 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400
                         placeholder:text-gray-400 transition-all"
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
              title="Sort"
            >
              <SortAsc className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {showSortMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-full mt-1 bg-white shadow-lg rounded-lg border border-gray-100 py-1 z-50 min-w-[140px]"
                >
                  {(["recent", "added", "title", "author"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => { setSortBy(s); setShowSortMenu(false); }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors capitalize
                        ${sortBy === s ? "text-blue-600 font-medium" : "text-gray-600"}`}
                    >
                      {s === "recent" ? "Recently Read" : s === "added" ? "Date Added" : s}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* View toggle */}
          <button
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
          >
            {viewMode === "grid" ? <List className="w-5 h-5" /> : <Grid3X3 className="w-5 h-5" />}
          </button>

          {/* Import */}
          <ImportButton />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {books.length === 0 ? (
          <EmptyLibrary />
        ) : filteredBooks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Search className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-lg">No books match your search</p>
          </div>
        ) : viewMode === "grid" ? (
          <motion.div
            className="grid gap-6"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
            }}
          >
            <AnimatePresence>
              {filteredBooks.map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <BookCard
                    book={book}
                    onOpen={() => openBook(book.id)}
                    onRemove={() => removeBook(book.id)}
                    mode="grid"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-2">
            <AnimatePresence>
              {filteredBooks.map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.02 }}
                >
                  <BookCard
                    book={book}
                    onOpen={() => openBook(book.id)}
                    onRemove={() => removeBook(book.id)}
                    mode="list"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyLibrary() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="w-24 h-24 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-6">
          <BookOpen className="w-12 h-12 text-gray-300" strokeWidth={1} />
        </div>
        <h2 className="text-xl font-medium text-gray-700 mb-2">
          Your library is empty
        </h2>
        <p className="text-gray-400 mb-8 max-w-sm">
          Import your e-books to start reading. Supports EPUB, PDF, MOBI, TXT, and comic book formats.
        </p>
        <ImportButton large />
      </motion.div>
    </div>
  );
}
