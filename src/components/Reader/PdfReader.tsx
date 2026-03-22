import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import { readFileAsArrayBuffer } from "../../utils/fileHandlers";
import type { BookMeta } from "../../types/book";

interface PdfReaderProps {
  book: BookMeta;
  onNext: (fn: () => void) => void;
  onPrev: (fn: () => void) => void;
  onProgress: (progress: number, location?: string) => void;
}

export function PdfReader({ book, onNext, onPrev, onProgress }: PdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(book.currentPage ?? 1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<1 | -1>(1);
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];

  // Load PDF
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const pdfjsLib = await import("pdfjs-dist");
        // @ts-ignore
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();

        const arrayBuffer = await readFileAsArrayBuffer(book.filePath);
        if (cancelled) return;

        const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        if (cancelled) return;

        setPdf(doc);
        setTotalPages(doc.numPages);
        setCurrentPage(book.currentPage ?? 1);
        setLoading(false);
      } catch (err) {
        console.error("PDF load error:", err);
        setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [book.filePath]);

  // Render page
  useEffect(() => {
    if (!pdf || !canvasRef.current) return;
    let cancelled = false;

    const render = async () => {
      const page = await pdf.getPage(currentPage);
      if (cancelled) return;

      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      const container = canvas.parentElement!;
      const viewport = page.getViewport({ scale: 1 });

      // Fit to container
      const scaleX = container.clientWidth / viewport.width;
      const scaleY = container.clientHeight / viewport.height;
      const scale = Math.min(scaleX, scaleY) * (window.devicePixelRatio || 1);

      const scaledViewport = page.getViewport({ scale });
      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;
      canvas.style.width = `${scaledViewport.width / (window.devicePixelRatio || 1)}px`;
      canvas.style.height = `${scaledViewport.height / (window.devicePixelRatio || 1)}px`;

      await page.render({ canvasContext: ctx, viewport: scaledViewport }).promise;

      onProgress(Math.round((currentPage / totalPages) * 100), String(currentPage));
    };

    render();
    return () => { cancelled = true; };
  }, [pdf, currentPage, totalPages]);

  // Navigation
  const goNext = useCallback(() => {
    setCurrentPage((p) => {
      const next = Math.min(p + 1, totalPages);
      setDirection(1);
      return next;
    });
  }, [totalPages]);

  const goPrev = useCallback(() => {
    setCurrentPage((p) => {
      const prev = Math.max(p - 1, 1);
      setDirection(-1);
      return prev;
    });
  }, []);

  useEffect(() => {
    onNext(() => goNext());
    onPrev(() => goPrev());
  }, [onNext, onPrev, goNext, goPrev]);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div className="h-full w-full flex items-center justify-center" style={{ backgroundColor: colors.bg }}>
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
          <p className="text-sm opacity-50">Loading PDF...</p>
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
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="h-full w-full flex items-center justify-center p-4"
          >
            <canvas ref={canvasRef} className="max-h-full shadow-lg rounded" />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Page indicator */}
      {!loading && totalPages > 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs opacity-30">
          {currentPage} / {totalPages}
        </div>
      )}
    </div>
  );
}
