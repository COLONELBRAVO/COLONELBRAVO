import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSettingsStore } from "../../store/useSettingsStore";
import { readFileAsArrayBuffer } from "../../utils/fileHandlers";
import { parseCbz, cleanupComicPages, type ComicPage } from "../../utils/cbz-parser";
import type { BookMeta } from "../../types/book";

interface ComicReaderProps {
  book: BookMeta;
  onNext: (fn: () => void) => void;
  onPrev: (fn: () => void) => void;
  onProgress: (progress: number, location?: string) => void;
}

export function ComicReader({ book, onNext, onPrev, onProgress }: ComicReaderProps) {
  const [pages, setPages] = useState<ComicPage[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<1 | -1>(1);
  useSettingsStore();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const buffer = await readFileAsArrayBuffer(book.filePath);
        if (cancelled) return;

        const comicPages = await parseCbz(buffer);
        if (cancelled) {
          cleanupComicPages(comicPages);
          return;
        }

        setPages(comicPages);
        const savedPage = book.currentLocation ? parseInt(book.currentLocation) : 0;
        setCurrentPage(Math.min(savedPage, comicPages.length - 1));
        setLoading(false);
      } catch (err) {
        console.error("Comic load error:", err);
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [book.filePath]);

  // Cleanup URLs on unmount
  useEffect(() => {
    return () => { cleanupComicPages(pages); };
  }, [pages]);

  const goNext = useCallback(() => {
    setCurrentPage((p) => {
      const next = Math.min(p + 1, pages.length - 1);
      setDirection(1);
      return next;
    });
  }, [pages.length]);

  const goPrev = useCallback(() => {
    setCurrentPage((p) => {
      const prev = Math.max(p - 1, 0);
      setDirection(-1);
      return prev;
    });
  }, []);

  useEffect(() => {
    onNext(() => goNext());
    onPrev(() => goPrev());
  }, [onNext, onPrev, goNext, goPrev]);

  useEffect(() => {
    if (pages.length > 0) {
      onProgress(
        Math.round(((currentPage + 1) / pages.length) * 100),
        String(currentPage)
      );
    }
  }, [currentPage, pages.length]);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0.5 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0.5 }),
  };

  return (
    <div className="h-full w-full flex items-center justify-center bg-black">
      {loading ? (
        <div className="flex flex-col items-center gap-3 text-white">
          <div className="w-8 h-8 border-2 border-gray-500 border-t-white rounded-full animate-spin" />
          <p className="text-sm opacity-50">Loading comic...</p>
        </div>
      ) : pages.length === 0 ? (
        <p className="text-white opacity-50">No pages found in this comic</p>
      ) : (
        <>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.img
              key={currentPage}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              src={pages[currentPage]?.url}
              alt={`Page ${currentPage + 1}`}
              className="max-h-full max-w-full object-contain"
              draggable={false}
            />
          </AnimatePresence>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/30">
            {currentPage + 1} / {pages.length}
          </div>
        </>
      )}
    </div>
  );
}
