"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { LINKS, NAV } from "@/lib/site";
import { Arrow } from "./Icons";

export default function Header() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const navigating = useRef(false);

  // Highlight the section that occupies the middle of the screen
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile menu: scroll lock, Esc to close, focus moves in on open and back to the button on close
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) requestAnimationFrame(() => document.querySelector<HTMLElement>("#mobile-menu a")?.focus());
    else if (wasOpen.current && !navigating.current) burger.current?.focus({ preventScroll: true });
    navigating.current = false;
    wasOpen.current = open;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    navigating.current = open;
    setOpen(false);
    document.documentElement.style.overflow = "";
    // wait one frame so the closed menu never sits between the click and the scroll
    requestAnimationFrame(() => {
      const top = el.getBoundingClientRect().top + window.scrollY - (document.querySelector("header")?.offsetHeight ?? 0);
      window.scrollTo({ top: id === "home" ? 0 : top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
      (el as HTMLElement).focus?.({ preventScroll: true });
    });
  };

  return (
    <header className="sticky top-0 z-50 h-[var(--header-h)] bg-cream" translate="no">
      <div className="flex h-full items-center justify-between gap-[var(--seam)] pl-[calc(var(--seam)+var(--pad))] pr-[calc(var(--seam)+12px)] lg:pr-[calc(var(--seam)+var(--pad)/2)]">
        <a href="#home" onClick={(e) => go(e, "home")} aria-label="Yoga Sri Villa & Spa, back to top" className="shrink-0">
          <Image src="/logo.webp" alt="Yoga Sri" width={225} height={220} priority className="h-[58px] w-auto md:h-[70px]" />
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => go(e, n.id)}
                  aria-current={active === n.id ? "location" : undefined}
                  className="relative block rounded-full px-4 py-2.5 text-[length:var(--nav-size)] font-medium text-ink transition-colors hover:text-sage"
                >
                  {active === n.id && (
                    <m.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--sand)]"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-[var(--seam)]">
          <a href={LINKS.book} target="_blank" rel="noopener" className="btn btn-ink !hidden sm:!inline-flex">
            Book now <Arrow className="arr" />
          </a>
          <button
            ref={burger}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-11 w-11 place-items-center rounded-full bg-ink text-ivory lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-[2px] w-5 rounded bg-current transition-transform duration-300 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[2px] w-5 rounded bg-current transition-transform duration-300 ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            key="menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overscroll-contain bg-cream px-[var(--seam)] pb-[var(--seam)] lg:hidden"
          >
            <ul className="flex flex-1 flex-col gap-[var(--seam)]">
              {NAV.map((n, i) => (
                <m.li
                  key={n.id}
                  className="flex-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.3 }}
                >
                  <a
                    href={`#${n.id}`}
                    onClick={(e) => go(e, n.id)}
                    className={`flex h-full min-h-12 items-center rounded-[var(--radius)] px-[var(--pad)] text-[22px] font-medium ${active === n.id ? "bg-ink text-ivory" : "bg-ivory text-ink"}`}
                  >
                    {n.label}
                  </a>
                </m.li>
              ))}
            </ul>
            <a href={LINKS.book} target="_blank" rel="noopener" className="btn btn-ink mt-[var(--seam)] w-full">
              Book now <Arrow className="arr" />
            </a>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
