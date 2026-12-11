import Img from "./Img";
import { PoolRipples } from "./Ambient";
import { Arrow } from "./Icons";
import { AMENITIES } from "@/lib/site";

export default function About() {
  return (
    <section tabIndex={-1} id="about" className="frame" aria-labelledby="about-title">
      <div className="bento about-grid">
        <div className="tile about-img" data-reveal>
          <div className="media">
            <div className="pl rp-host" data-parallax>
              <Img slug="villa-pool-day" alt="Pool villa opening onto its private pool and garden" sizes="(min-width: 1024px) 150vh, 100vw" />
              <PoolRipples spots={[[52, 90, -1.2], [40, 86, -4.4]]} />
            </div>
          </div>
        </div>

        <div className="tile tile--pad about-text flex flex-col justify-between gap-6" data-reveal>
          <h2 id="about-title" className="t-h2 max-w-[18ch]">A wellness boutique hotel in the green of Ubud</h2>
          <div className="flex flex-col gap-[clamp(5px,1.6vh,20px)]">
            <p className="t-lead muted max-w-[46ch]">
              Comfortable rooms, a Balinese spa and daily yoga in one quiet place close to nature, and an easy base for exploring Bali.
            </p>
            <a href="#experience" className="link-arrow min-h-11 w-fit text-ink">
              Discover the experience <Arrow className="arr" />
            </a>
          </div>
        </div>

        <div className="tile about-side" data-reveal>
          <div className="media">
            <div className="pl" data-parallax>
              <Img slug="balcony-view" alt="Balcony overlooking palm trees and rooftops" sizes="(min-width: 1024px) 80vh, 120vw" />
            </div>
          </div>
        </div>

        <div className="tile tile--sage about-amen flex flex-col gap-[var(--seam)] p-[var(--seam)]" data-reveal>
          <h3 className="t-h3 px-[calc(var(--pad)-var(--seam))] pt-[calc(var(--pad)-var(--seam))] pb-1">On site</h3>
          <ul className="grid flex-1 grid-cols-2 gap-[var(--seam)] sm:grid-cols-3">
            {[...AMENITIES.map((a) => ({ label: a.label as string, icon: `url(/img/icons/${a.icon}.png)` })), { label: "Morning yoga", icon: "url(/lotus-mark.webp)" }].map((a) => (
              <li key={a.label} className="flex min-h-[92px] flex-col justify-between gap-[var(--seam)] rounded-[10px] bg-white/[0.08] p-[clamp(12px,1.6vh,18px)] transition-colors duration-300 hover:bg-white/[0.14]">
                <span className="icon-mask h-[clamp(28px,4.6vh,44px)] w-[clamp(28px,4.6vh,44px)]" style={{ ["--icon" as string]: a.icon }} aria-hidden="true" />
                <span className="t-body font-medium">{a.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="tile about-pic" data-reveal>
          <div className="media">
            <div className="pl" data-parallax>
              <Img slug="villa-bedroom-wood" alt="Villa bedroom with timber ceiling and woven wall plates" sizes="(min-width: 1024px) 90vh, 120vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
