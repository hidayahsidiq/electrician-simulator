import { useEffect } from 'react';
import { useGame } from '@/store/useGame';

export interface KeyHandlers {
  onE?: () => void;
  onR?: () => void;
  onDelete?: () => void;
  onTab?: () => void;
  onEscape?: () => void;
  onF1?: () => void;
  onMovement?: (keys: Record<string, boolean>, dt: number) => void;
  onMouseMove?: (dx: number, dy: number) => void;
  /** If true, attaches window keydown for the standard set */
  enabled?: boolean;
}

export function useKeyboard(h: KeyHandlers) {
  const enabled = h.enabled ?? true;
  useEffect(() => {
    if (!enabled) return;
    const keys: Record<string, boolean> = {};
    let lastTime = performance.now();

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (k === 'e') h.onE?.();
      else if (k === 'r') h.onR?.();
      else if (k === 'delete' || k === 'backspace') h.onDelete?.();
      else if (k === 'tab') { e.preventDefault(); h.onTab?.(); }
      else if (k === 'escape') h.onEscape?.();
      else if (k === 'f1') { e.preventDefault(); h.onF1?.(); }

      // Movement loop
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      h.onMovement?.(keys, dt);
    };
    const onKeyUp = (e: KeyboardEvent) => { keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [enabled, h]);
}
