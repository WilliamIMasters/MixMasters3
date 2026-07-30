"use client";

import { useEffect, type RefObject } from "react";

/**
 * Mirrors `ref`'s rendered height into a CSS custom property on the
 * document root, so another element (e.g. a page's own sticky sub-header)
 * can position itself directly below it via `top: var(cssVarName)` instead
 * of a hardcoded pixel guess -- the header's real height varies (offline
 * banner, org switcher, text wrapping at narrow viewports).
 */
export function usePublishElementHeight(ref: RefObject<HTMLElement | null>, cssVarName: string): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const setVar = () => {
      document.documentElement.style.setProperty(cssVarName, `${el.offsetHeight}px`);
    };
    setVar();

    const observer = new ResizeObserver(setVar);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, cssVarName]);
}
