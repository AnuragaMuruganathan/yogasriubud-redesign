"use client";

import { LazyMotion } from "framer-motion";

const features = () => import("./motion-features").then((m) => m.default);

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      {children}
    </LazyMotion>
  );
}
