import { useEffect, useRef, useState } from "react";
import ePub, { type Book, type Rendition } from "epubjs";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import { readFileAsArrayBuffer } from "../../utils/fileHandlers";
import type { BookMeta, TocItem } from "../../types/book";

interface EpubReaderProps {
  book: BookMeta;
  onNext: (fn: () => void) => void;
  onPrev: (fn: () => void) => void;
  onGoTo: (fn: (href: string) => void) => void;
  onProgress: (progress: number, location?: string) => void;
  onTocLoaded: (toc: TocItem[]) => void;
}

const MARGIN_MAP = { small: 40, medium: 80, large: 120 };

export function EpubReader({ book, onNext, onPrev, onGoTo, onProgress, onTocLoaded }: EpubReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<Book | null>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];
  const [loading, setLoading] = useState(true);

  // Load EPUB
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      try {
        const arrayBuffer = await readFileAsArrayBuffer(book.filePath);
        if (cancelled) return;

        const epubBook = ePub(arrayBuffer);
        bookRef.current = epubBook;

        const margin = MARGIN_MAP[settings.marginSize];
        const rendition = epubBook.renderTo(containerRef.current!, {
          width: "100%",
          height: "100%",
          spread: "auto",
          flow: "paginated",
          manager: "continuous",
        });
        renditionRef.current = rendition;

        // Apply theme
        rendition.themes.default({
          body: {
            "font-family": `${settings.fontFamily} !important`,
            "font-size": `${settings.fontSize}px !important`,
            "line-height": `${settings.lineHeight} !important`,
            color: `${colors.text} !important`,
            "background-color": `${colors.bg} !important`,
            "text-align": `${settings.textAlign} !important`,
            padding: `20px ${margin}px !important`,
          },
          "p, div, span, li, h1, h2, h3, h4, h5, h6": {
            color: `${colors.text} !important`,
          },
          a: {
            color: `${colors.accent} !important`,
          },
        });

        // Load TOC
        await epubBook.ready;
        const nav = await epubBook.loaded.navigation;
        const tocItems: TocItem[] = nav.toc.map((item, i) => ({
          id: item.id || `toc-${i}`,
          label: item.label.trim(),
          href: item.href,
          level: 0,
          children: item.subitems?.map((sub, j) => ({
            id: sub.id || `toc-${i}-${j}`,
            label: sub.label.trim(),
            href: sub.href,
            level: 1,
          })),
        }));
        onTocLoaded(tocItems);

        // Restore position
        if (book.currentLocation) {
          await rendition.display(book.currentLocation);
        } else {
          await rendition.display();
        }

        // Track progress
        rendition.on("relocated", (location: any) => {
          const progress = epubBook.locations?.percentageFromCfi?.(location.start.cfi);
          if (typeof progress === "number") {
            onProgress(Math.round(progress * 100), location.start.cfi);
          }
        });

        // Generate locations for accurate progress
        await epubBook.locations.generate(1024);

        setLoading(false);
      } catch (err) {
        console.error("EPUB load error:", err);
        setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
      renditionRef.current?.destroy();
      bookRef.current?.destroy();
    };
  }, [book.filePath]);

  // Update styles when settings change
  useEffect(() => {
    const r = renditionRef.current;
    if (!r) return;
    const margin = MARGIN_MAP[settings.marginSize];
    r.themes.default({
      body: {
        "font-family": `${settings.fontFamily} !important`,
        "font-size": `${settings.fontSize}px !important`,
        "line-height": `${settings.lineHeight} !important`,
        color: `${colors.text} !important`,
        "background-color": `${colors.bg} !important`,
        "text-align": `${settings.textAlign} !important`,
        padding: `20px ${margin}px !important`,
      },
      "p, div, span, li, h1, h2, h3, h4, h5, h6": {
        color: `${colors.text} !important`,
      },
      a: {
        color: `${colors.accent} !important`,
      },
    });
  }, [settings, colors]);

  // Register navigation callbacks
  useEffect(() => {
    onNext(() => {
      renditionRef.current?.next();
    });
    onPrev(() => {
      renditionRef.current?.prev();
    });
    onGoTo((href: string) => {
      renditionRef.current?.display(href);
    });
  }, [onNext, onPrev, onGoTo]);

  return (
    <div className="h-full w-full relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm opacity-50">Loading book...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className="h-full w-full epub-container"
        style={{ opacity: loading ? 0 : 1, transition: "opacity 0.3s" }}
      />
    </div>
  );
}
