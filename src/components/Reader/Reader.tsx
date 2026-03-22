import { useCallback, useState, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { useBookStore } from "../../store/useBookStore";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import { useKeyboardNavigation } from "../../hooks/useKeyboardNavigation";
import { useTouchGestures } from "../../hooks/useTouchGestures";
import { EpubReader } from "./EpubReader";
import { PdfReader } from "./PdfReader";
import { TextReader } from "./TextReader";
import { ComicReader } from "./ComicReader";
import { ReaderControls } from "./ReaderControls";
import { SettingsPanel } from "../Settings/SettingsPanel";
import { TableOfContents } from "./TableOfContents";
import type { TocItem } from "../../types/book";

export function Reader() {
  const { app, getBook, closeBook, updateBook, toggleSettings, toggleToc } = useBookStore();
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];
  const book = getBook(app.currentBookId ?? "");
  const [showControls, setShowControls] = useState(false);
  const [toc, setToc] = useState<TocItem[]>([]);
  const readerRef = useRef<HTMLDivElement>(null);

  // Navigation callbacks - to be connected to format readers
  const nextRef = useRef<() => void>(() => {});
  const prevRef = useRef<() => void>(() => {});
  const goToRef = useRef<(href: string) => void>(() => {});

  const handleNext = useCallback(() => nextRef.current(), []);
  const handlePrev = useCallback(() => prevRef.current(), []);
  const handleGoTo = useCallback((href: string) => goToRef.current(href), []);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen();
    }
  }, []);

  const handleTap = useCallback(
    (x: number) => {
      const width = window.innerWidth;
      const zone = width / 3;
      if (x < zone) handlePrev();
      else if (x > zone * 2) handleNext();
      else setShowControls((v) => !v);
    },
    [handleNext, handlePrev]
  );

  useKeyboardNavigation({
    onNext: handleNext,
    onPrev: handlePrev,
    onToggleFullscreen: handleToggleFullscreen,
    onEscape: () => {
      if (app.settingsOpen) toggleSettings();
      else if (app.tocOpen) toggleToc();
      else if (showControls) setShowControls(false);
      else closeBook();
    },
  });

  useTouchGestures({
    onSwipeLeft: handleNext,
    onSwipeRight: handlePrev,
    onTap: (x) => handleTap(x),
    element: readerRef.current,
  });

  if (!book) return null;

  const handleProgress = (progress: number, location?: string) => {
    updateBook(book.id, { progress, currentLocation: location });
  };

  const renderReader = () => {
    switch (book.format) {
      case "epub":
        return (
          <EpubReader
            book={book}
            onNext={(fn) => { nextRef.current = fn; }}
            onPrev={(fn) => { prevRef.current = fn; }}
            onGoTo={(fn) => { goToRef.current = fn; }}
            onProgress={handleProgress}
            onTocLoaded={setToc}
          />
        );
      case "pdf":
        return (
          <PdfReader
            book={book}
            onNext={(fn) => { nextRef.current = fn; }}
            onPrev={(fn) => { prevRef.current = fn; }}
            onProgress={handleProgress}
          />
        );
      case "mobi":
      case "azw":
      case "txt":
        return (
          <TextReader
            book={book}
            onNext={(fn) => { nextRef.current = fn; }}
            onPrev={(fn) => { prevRef.current = fn; }}
            onProgress={handleProgress}
          />
        );
      case "cbz":
      case "cbr":
        return (
          <ComicReader
            book={book}
            onNext={(fn) => { nextRef.current = fn; }}
            onPrev={(fn) => { prevRef.current = fn; }}
            onProgress={handleProgress}
          />
        );
    }
  };

  return (
    <div
      ref={readerRef}
      className="h-full w-full relative"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {/* Reader content */}
      <div className="h-full w-full">{renderReader()}</div>

      {/* Controls overlay */}
      <AnimatePresence>
        {showControls && (
          <ReaderControls
            book={book}
            onClose={() => setShowControls(false)}
            onBack={closeBook}
            onSettings={toggleSettings}
            onToc={toggleToc}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )}
      </AnimatePresence>

      {/* Settings panel */}
      <AnimatePresence>
        {app.settingsOpen && <SettingsPanel onClose={toggleSettings} />}
      </AnimatePresence>

      {/* Table of contents */}
      <AnimatePresence>
        {app.tocOpen && (
          <TableOfContents
            items={toc}
            onSelect={(href) => { handleGoTo(href); toggleToc(); }}
            onClose={toggleToc}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
