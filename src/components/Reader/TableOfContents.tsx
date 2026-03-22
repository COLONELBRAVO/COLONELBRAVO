import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import type { TocItem } from "../../types/book";

interface TableOfContentsProps {
  items: TocItem[];
  onSelect: (href: string) => void;
  onClose: () => void;
}

export function TableOfContents({ items, onSelect, onClose }: TableOfContentsProps) {
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];
  const isDark = settings.theme === "dark" || settings.theme === "night";

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/20 z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: -320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -320, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="absolute left-0 top-0 bottom-0 w-80 z-50 shadow-xl overflow-hidden flex flex-col"
        style={{ backgroundColor: isDark ? colors.surface : "#ffffff" }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/5">
          <h3 className="font-semibold text-sm">Contents</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {items.length === 0 ? (
            <p className="text-sm opacity-40 text-center py-8">
              No table of contents available
            </p>
          ) : (
            items.map((item) => (
              <TocEntry key={item.id} item={item} onSelect={onSelect} colors={colors} />
            ))
          )}
        </div>
      </motion.div>
    </>
  );
}

function TocEntry({
  item,
  onSelect,
  colors,
}: {
  item: TocItem;
  onSelect: (href: string) => void;
  colors: { bg: string; text: string; accent: string; surface: string };
}) {
  return (
    <>
      <button
        onClick={() => onSelect(item.href)}
        className="w-full text-left px-4 py-2.5 text-sm hover:bg-black/5 transition-colors truncate"
        style={{ paddingLeft: `${16 + item.level * 16}px` }}
      >
        {item.label}
      </button>
      {item.children?.map((child) => (
        <TocEntry key={child.id} item={child} onSelect={onSelect} colors={colors} />
      ))}
    </>
  );
}
