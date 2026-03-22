import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import { readFileAsArrayBuffer } from "../../utils/fileHandlers";
import { parseMobi } from "../../utils/mobi-parser";
import type { BookMeta } from "../../types/book";

interface TextReaderProps {
  book: BookMeta;
  onNext: (fn: () => void) => void;
  onPrev: (fn: () => void) => void;
  onProgress: (progress: number, location?: string) => void;
}

export function TextReader({ book, onNext, onPrev, onProgress }: TextReaderProps) {
  const [pages, setPages] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<1 | -1>(1);
  const contentRef = useRef<HTMLDivElement>(null);
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];

  const MARGIN_MAP = { small: 40, medium: 80, large: 120 };
  const margin = MARGIN_MAP[settings.marginSize];

  // Load content
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const buffer = await readFileAsArrayBuffer(book.filePath);
        if (cancelled) return;

        let html: string;
        if (book.format === "mobi" || book.format === "azw") {
          const result = parseMobi(buffer);
          html = result.html;
        } else {
          // Plain text
          const text = new TextDecoder("utf-8").decode(buffer);
          html = text
            .split(/\n\n+/)
            .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
            .join("\n");
        }

        // Split into pages based on approximate character count per page
        const charsPerPage = Math.floor(
          ((window.innerHeight - 120) / (settings.fontSize * settings.lineHeight)) *
          ((window.innerWidth - margin * 2) / (settings.fontSize * 0.55))
        );

        // Simple HTML-aware page splitting
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = html;
        const textContent = tempDiv.textContent ?? "";
        const totalChars = textContent.length;
        const pageCount = Math.max(1, Math.ceil(totalChars / charsPerPage));

        // Split paragraphs into pages
        const paragraphs = html.split(/<\/p>/i).filter(Boolean).map((p) => p + "</p>");
        const charsPerPageTarget = totalChars / pageCount;
        const pagesArr: string[] = [];
        let currentPageContent = "";
        let currentCharCount = 0;

        for (const para of paragraphs) {
          const paraText = para.replace(/<[^>]+>/g, "");
          currentPageContent += para;
          currentCharCount += paraText.length;

          if (currentCharCount >= charsPerPageTarget && pagesArr.length < pageCount - 1) {
            pagesArr.push(currentPageContent);
            currentPageContent = "";
            currentCharCount = 0;
          }
        }
        if (currentPageContent) pagesArr.push(currentPageContent);

        setPages(pagesArr.length ? pagesArr : ["<p>Empty document</p>"]);

        // Restore position
        const savedPage = book.currentLocation ? parseInt(book.currentLocation) : 0;
        setCurrentPage(Math.min(savedPage, pagesArr.length - 1));
        setLoading(false);
      } catch (err) {
        console.error("Text load error:", err);
        setPages(["<p>Failed to load document.</p>"]);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [book.filePath, book.format]);

  // Navigation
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

  // Report progress
  useEffect(() => {
    if (pages.length > 0) {
      onProgress(
        Math.round(((currentPage + 1) / pages.length) * 100),
        String(currentPage)
      );
    }
  }, [currentPage, pages.length]);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 400 : -400, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -400 : 400, opacity: 0 }),
  };

  return (
    <div className="h-full w-full overflow-hidden" style={{ backgroundColor: colors.bg }}>
      {loading ? (
        <div className="h-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm opacity-50">Loading...</p>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentPage}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="h-full w-full overflow-y-auto"
            style={{
              padding: `40px ${margin}px`,
              fontFamily: settings.fontFamily,
              fontSize: `${settings.fontSize}px`,
              lineHeight: settings.lineHeight,
              color: colors.text,
              textAlign: settings.textAlign,
            }}
          >
            <div
              ref={contentRef}
              className="max-w-3xl mx-auto"
              dangerouslySetInnerHTML={{ __html: pages[currentPage] ?? "" }}
            />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Page indicator */}
      {!loading && pages.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs opacity-30">
          {currentPage + 1} / {pages.length}
        </div>
      )}
    </div>
  );
}
