import { useRef, useCallback, useEffect } from "react";

interface TouchGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onTap?: (x: number, y: number) => void;
  onPinchIn?: () => void;
  onPinchOut?: () => void;
  threshold?: number;
  element?: HTMLElement | null;
}

interface TouchState {
  startX: number;
  startY: number;
  startTime: number;
  startDistance?: number;
  moved: boolean;
}

export function useTouchGestures(options: TouchGestureOptions) {
  const stateRef = useRef<TouchState | null>(null);
  const threshold = options.threshold ?? 50;

  const getDistance = (t1: Touch, t2: Touch) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const onTouchStart = useCallback((e: TouchEvent) => {
    if (e.touches.length === 1) {
      stateRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        startTime: Date.now(),
        moved: false,
      };
    } else if (e.touches.length === 2) {
      stateRef.current = {
        startX: 0,
        startY: 0,
        startTime: Date.now(),
        startDistance: getDistance(e.touches[0], e.touches[1]),
        moved: false,
      };
    }
  }, []);

  const onTouchMove = useCallback((e: TouchEvent) => {
    if (!stateRef.current) return;

    if (e.touches.length === 1) {
      const dx = Math.abs(e.touches[0].clientX - stateRef.current.startX);
      const dy = Math.abs(e.touches[0].clientY - stateRef.current.startY);
      if (dx > 10 || dy > 10) stateRef.current.moved = true;
    }
  }, []);

  const onTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (!stateRef.current) return;
      const state = stateRef.current;
      stateRef.current = null;

      // Pinch gesture
      if (state.startDistance !== undefined && e.changedTouches.length >= 1) {
        return;
      }

      const touch = e.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;
      const elapsed = Date.now() - state.startTime;

      // Tap detection
      if (!state.moved && elapsed < 300) {
        options.onTap?.(touch.clientX, touch.clientY);
        return;
      }

      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx < threshold && absDy < threshold) return;

      if (absDx > absDy) {
        if (dx < -threshold) options.onSwipeLeft?.();
        else if (dx > threshold) options.onSwipeRight?.();
      } else {
        if (dy < -threshold) options.onSwipeUp?.();
        else if (dy > threshold) options.onSwipeDown?.();
      }
    },
    [options, threshold]
  );

  useEffect(() => {
    const el = options.element ?? document;
    if (!el) return;

    el.addEventListener("touchstart", onTouchStart as EventListener, { passive: true });
    el.addEventListener("touchmove", onTouchMove as EventListener, { passive: true });
    el.addEventListener("touchend", onTouchEnd as EventListener, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart as EventListener);
      el.removeEventListener("touchmove", onTouchMove as EventListener);
      el.removeEventListener("touchend", onTouchEnd as EventListener);
    };
  }, [options.element, onTouchStart, onTouchMove, onTouchEnd]);
}
