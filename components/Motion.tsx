"use client";

import { useEffect } from "react";

/**
 * Scroll motion, kept inside each section (no pins, no layout changes):
 *  - [data-reveal] tiles rise + fade in once, in batches (opacity/transform only)
 *  - [data-parallax] photos drift a few % inside their clipped tile
 * GSAP is imported after first paint (idle), so it never delays the hero.
 * Tiles already on screen are never hidden, so nothing flashes.
 */
export default function Motion() {
  // Ambient CSS loops (petals, drifting photos, marquee) only run in sections on screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-still", !e.isIntersecting)),
      { rootMargin: "100px 0px" },
    );
    document.querySelectorAll("main > section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;
    const idle = (cb: () => void) =>
      "requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300);

    idle(async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const vh = window.innerHeight;
        const tops = gsap.utils.toArray<HTMLElement>("[data-reveal]").map((el) => [el, el.getBoundingClientRect().top] as const);
        const below = tops.filter(([, t]) => t > vh).map(([el]) => el);
        gsap.set(below, { opacity: 0, y: 32 });
        ScrollTrigger.batch(below, {
          start: "top 92%",
          once: true,
          onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.75, stagger: 0.07, ease: "power3.out", overwrite: true, clearProps: "transform" }),
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -5 },
            { yPercent: 5, ease: "none", scrollTrigger: { trigger: el.closest(".tile") ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });
      });
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      document.fonts?.ready.then(refresh);
      cleanup = () => {
        window.removeEventListener("load", refresh);
        ctx.revert();
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);
  return null;
}
