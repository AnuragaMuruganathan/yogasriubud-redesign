import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Rooms from "@/components/Rooms";
import Experience from "@/components/Experience";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import MotionProvider from "@/components/MotionProvider";
import { Suspense } from "react";

export default function Home() {
  return (
    <MotionProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense>
          <Hero />
        </Suspense>
        <Suspense>
          <About />
        </Suspense>
        <Suspense>
          <Rooms />
        </Suspense>
        <Suspense>
          <Experience />
        </Suspense>
        <Suspense>
          <Gallery />
        </Suspense>
        <Suspense>
          <Contact />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
      </Suspense>
      <Motion />
    </MotionProvider>
  );
}
