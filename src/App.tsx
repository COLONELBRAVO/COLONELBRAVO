import { AnimatePresence, motion } from "framer-motion";
import { useBookStore } from "./store/useBookStore";
import { useSettingsStore, themeColors } from "./store/useSettingsStore";
import { Library } from "./components/Library/Library";
import { Reader } from "./components/Reader/Reader";

export default function App() {
  const { app } = useBookStore();
  const { settings } = useSettingsStore();
  const colors = themeColors[settings.theme];

  return (
    <div
      className="h-screen w-screen overflow-hidden theme-transition"
      style={{
        backgroundColor: app.view === "reader" ? colors.bg : undefined,
        color: app.view === "reader" ? colors.text : undefined,
      }}
    >
      <AnimatePresence mode="wait">
        {app.view === "library" ? (
          <motion.div
            key="library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="h-full"
          >
            <Library />
          </motion.div>
        ) : (
          <motion.div
            key="reader"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="h-full"
          >
            <Reader />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
