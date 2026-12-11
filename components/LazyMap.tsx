"use client";

import { useEffect, useRef, useState } from "react";
import { LINKS } from "@/lib/site";

// The Google Maps embed pulls ~0.5 MB of third-party JS, so it is only mounted
// once the contact section is about to scroll into view (and then stays).
export default function LazyMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0">
      {show && (
        <iframe
          title="Map to Yoga Sri Villa & Spa, Kedewatan, Ubud"
          src={LINKS.mapEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 grayscale-[35%]"
        />
      )}
    </div>
  );
}
