import { motion } from "framer-motion";
import {
  X,
  AlignLeft,
  AlignJustify,
  Minus,
  Plus,
} from "lucide-react";
import { useSettingsStore, themeColors } from "../../store/useSettingsStore";
import type { ReadingSettings } from "../../types/book";

interface SettingsPanelProps {
  onClose: () => void;
}

const FONTS = [
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Palatino", value: "'Palatino Linotype', Palatino, serif" },
  { label: "Merriweather", value: "Merriweather, Georgia, serif" },
  { label: "System", value: "'Segoe UI', system-ui, sans-serif" },
  { label: "Literata", value: "Literata, Georgia, serif" },
  { label: "OpenDyslexic", value: "OpenDyslexic, sans-serif" },
];

const THEMES: Array<{ key: ReadingSettings["theme"]; label: string }> = [
  { key: "light", label: "Light" },
  { key: "sepia", label: "Sepia" },
  { key: "dark", label: "Dark" },
  { key: "night", label: "Night" },
];

const TRANSITIONS: Array<{ key: ReadingSettings["pageTransition"]; label: string }> = [
  { key: "slide", label: "Slide" },
  { key: "curl", label: "Curl" },
  { key: "fade", label: "Fade" },
  { key: "none", label: "None" },
];

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, updateSettings } = useSettingsStore();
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
        initial={{ x: 320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 320, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="absolute right-0 top-0 bottom-0 w-80 z-50 shadow-xl overflow-y-auto flex flex-col"
        style={{
          backgroundColor: isDark ? colors.surface : "#ffffff",
          color: colors.text,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/5">
          <h3 className="font-semibold text-sm">Reading Settings</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Theme */}
          <Section label="Theme">
            <div className="grid grid-cols-4 gap-2">
              {THEMES.map((t) => {
                const tc = themeColors[t.key];
                return (
                  <button
                    key={t.key}
                    onClick={() => updateSettings({ theme: t.key })}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all
                      ${settings.theme === t.key ? "border-blue-500 scale-105" : "border-transparent hover:border-gray-200"}`}
                  >
                    <div
                      className="w-8 h-8 rounded-full shadow-inner border border-black/10"
                      style={{ backgroundColor: tc.bg }}
                    />
                    <span className="text-[10px] font-medium">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </Section>

          {/* Font Size */}
          <Section label="Font Size">
            <div className="flex items-center justify-between">
              <button
                onClick={() => updateSettings({ fontSize: Math.max(12, settings.fontSize - 1) })}
                className="p-2 rounded-lg hover:bg-black/5 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-lg font-medium w-12 text-center">{settings.fontSize}</span>
              <button
                onClick={() => updateSettings({ fontSize: Math.min(32, settings.fontSize + 1) })}
                className="p-2 rounded-lg hover:bg-black/5 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <input
              type="range"
              min={12}
              max={32}
              value={settings.fontSize}
              onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
              className="w-full accent-blue-500 mt-2"
            />
          </Section>

          {/* Font Family */}
          <Section label="Font">
            <div className="grid grid-cols-2 gap-2">
              {FONTS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => updateSettings({ fontFamily: f.value })}
                  className={`px-3 py-2 rounded-lg text-sm transition-all border
                    ${settings.fontFamily === f.value
                      ? "border-blue-500 bg-blue-500/10 font-medium"
                      : "border-transparent hover:bg-black/5"}`}
                  style={{ fontFamily: f.value }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </Section>

          {/* Line Height */}
          <Section label="Line Spacing">
            <div className="flex items-center gap-3">
              <span className="text-xs opacity-50">Tight</span>
              <input
                type="range"
                min={1.2}
                max={2.5}
                step={0.1}
                value={settings.lineHeight}
                onChange={(e) => updateSettings({ lineHeight: Number(e.target.value) })}
                className="flex-1 accent-blue-500"
              />
              <span className="text-xs opacity-50">Wide</span>
            </div>
            <p className="text-[11px] text-center opacity-40 mt-1">{settings.lineHeight.toFixed(1)}</p>
          </Section>

          {/* Text Align */}
          <Section label="Text Alignment">
            <div className="flex gap-2">
              <button
                onClick={() => updateSettings({ textAlign: "left" })}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all
                  ${settings.textAlign === "left" ? "border-blue-500 bg-blue-500/10" : "border-transparent hover:bg-black/5"}`}
              >
                <AlignLeft className="w-4 h-4" />
                <span className="text-sm">Left</span>
              </button>
              <button
                onClick={() => updateSettings({ textAlign: "justify" })}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all
                  ${settings.textAlign === "justify" ? "border-blue-500 bg-blue-500/10" : "border-transparent hover:bg-black/5"}`}
              >
                <AlignJustify className="w-4 h-4" />
                <span className="text-sm">Justify</span>
              </button>
            </div>
          </Section>

          {/* Margins */}
          <Section label="Margins">
            <div className="flex gap-2">
              {(["small", "medium", "large"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => updateSettings({ marginSize: m })}
                  className={`flex-1 py-2 rounded-lg text-sm capitalize border transition-all
                    ${settings.marginSize === m ? "border-blue-500 bg-blue-500/10 font-medium" : "border-transparent hover:bg-black/5"}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </Section>

          {/* Page Transition */}
          <Section label="Page Transition">
            <div className="grid grid-cols-2 gap-2">
              {TRANSITIONS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => updateSettings({ pageTransition: t.key })}
                  className={`py-2 rounded-lg text-sm border transition-all
                    ${settings.pageTransition === t.key ? "border-blue-500 bg-blue-500/10 font-medium" : "border-transparent hover:bg-black/5"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Section>
        </div>
      </motion.div>
    </>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-[11px] font-semibold uppercase tracking-wider opacity-40 mb-2 block">
        {label}
      </label>
      {children}
    </div>
  );
}
