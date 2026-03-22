import { useEffect } from "react";

interface KeyboardNavOptions {
  onNext: () => void;
  onPrev: () => void;
  onToggleFullscreen?: () => void;
  onEscape?: () => void;
  enabled?: boolean;
}

export function useKeyboardNavigation(options: KeyboardNavOptions) {
  const { onNext, onPrev, onToggleFullscreen, onEscape, enabled = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const handler = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
        case " ":
          e.preventDefault();
          onNext();
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          onPrev();
          break;
        case "f":
        case "F11":
          e.preventDefault();
          onToggleFullscreen?.();
          break;
        case "Escape":
          e.preventDefault();
          onEscape?.();
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onNext, onPrev, onToggleFullscreen, onEscape, enabled]);
}
