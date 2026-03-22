import { motion } from "framer-motion";
import {
  ArrowLeft,
  Settings,
  ListTree,
  ChevronLeft,
  ChevronRight,
  Maximize,
} from "lucide-react";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import type { BookMeta } from "../../types/book";

interface ReaderControlsProps {
  book: BookMeta;
  onClose: () => void;
  onBack: () => void;
  onSettings: () => void;
  onToc: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ReaderControls({
  book,
  onClose,
  onBack,
  onSettings,
  onToc,
  onPrev,
  onNext,
}: ReaderControlsProps) {
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];
  const isDark = settings.theme === "dark" || settings.theme === "night";

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-30"
        onClick={onClose}
      />

      {/* Top bar */}
      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -60, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="absolute top-0 left-0 right-0 z-40 glass"
        style={{
          backgroundColor: isDark ? "rgba(26,26,46,0.85)" : "rgba(255,255,255,0.85)",
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-black/5 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Library</span>
          </button>

          <div className="flex-1 text-center px-4">
            <p className="text-sm font-medium truncate">{book.title}</p>
            <p className="text-xs opacity-50">{book.author}</p>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToc}
              className="p-2 rounded-lg hover:bg-black/5 transition-colors"
              title="Table of Contents"
            >
              <ListTree className="w-5 h-5" />
            </button>
            <button
              onClick={onSettings}
              className="p-2 rounded-lg hover:bg-black/5 transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen();
                else document.documentElement.requestFullscreen();
              }}
              className="p-2 rounded-lg hover:bg-black/5 transition-colors"
              title="Fullscreen"
            >
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Bottom bar */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="absolute bottom-0 left-0 right-0 z-40 glass"
        style={{
          backgroundColor: isDark ? "rgba(26,26,46,0.85)" : "rgba(255,255,255,0.85)",
        }}
      >
        <div className="flex items-center justify-between px-6 py-3">
          <button
            onClick={onPrev}
            className="p-2 rounded-lg hover:bg-black/5 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Progress bar */}
          <div className="flex-1 mx-4">
            <div className="h-1 bg-black/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: colors.accent }}
                initial={{ width: 0 }}
                animate={{ width: `${book.progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-[11px] text-center mt-1 opacity-40">
              {Math.round(book.progress)}%
            </p>
          </div>

          <button
            onClick={onNext}
            className="p-2 rounded-lg hover:bg-black/5 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Side navigation zones (for mouse users) */}
      <div
        className="absolute left-0 top-1/4 bottom-1/4 w-16 z-35 cursor-pointer flex items-center justify-center
                   opacity-0 hover:opacity-100 transition-opacity"
        onClick={onPrev}
      >
        <div className="p-2 rounded-full bg-black/10">
          <ChevronLeft className="w-6 h-6" />
        </div>
      </div>
      <div
        className="absolute right-0 top-1/4 bottom-1/4 w-16 z-35 cursor-pointer flex items-center justify-center
                   opacity-0 hover:opacity-100 transition-opacity"
        onClick={onNext}
      >
        <div className="p-2 rounded-full bg-black/10">
          <ChevronRight className="w-6 h-6" />
        </div>
      </div>
    </>
  );
}
