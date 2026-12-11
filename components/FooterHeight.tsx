"use client";

import { useEffect } from "react";

// Writes the real footer height into --footer-h so the last section + footer
// always fill exactly one screen. Uses the observer's own size (no forced reflow).
export default function FooterHeight() {
  useEffect(() => {
    const f = document.getElementById("site-footer");
    if (!f) return;
    const ro = new ResizeObserver(([e]) => {
      const h = e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height;
      document.documentElement.style.setProperty("--footer-h", `${Math.floor(h)}px`);
    });
    ro.observe(f);
    return () => ro.disconnect();
  }, []);
  return null;
}
