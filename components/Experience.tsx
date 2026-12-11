import Img from "./Img";
import { ArrowUpRight, WhatsApp } from "./Icons";
import { LINKS } from "@/lib/site";
import { Marquee, PondRings, PoolRipples, type Spot } from "./Ambient";

const FLOW = ["Morning yoga", "Balinese massage", "Flower baths", "Garden pool", "Fresh breakfast", "Rice-field calm"];

const ITEMS = [
  { cls: "exp-yoga", slug: "villa-garden-pool", title: "The yoga", text: "Morning sessions in the rooftop yoga pavilion.", sizes: "(min-width: 1024px) 50vw, 100vw", water: [[45, 80, -0.8], [62, 86, -3.9]] as Spot[] },
  { cls: "exp-spa", slug: "spa", title: "Spa & treatment", text: "Balinese massage and treatments to unwind.", sizes: "(min-width: 1024px) 120vh, 100vw" },
  { cls: "exp-pool", slug: "hotel-pool", title: "The pool", text: "Swim and unwind by the garden pavilion.", sizes: "(min-width: 1024px) 60vh, 100vw", water: [[48, 70, -2.2], [66, 74, -5.1]] as Spot[] },
  { cls: "exp-food", slug: "restaurant", title: "Restaurant & cafe", text: "Breakfast made with fresh local ingredients.", sizes: "(min-width: 1024px) 60vh, 100vw" },
  { cls: "exp-bath", slug: "flower-bath", title: "Relaxing & wellness", text: "Flower baths and slow afternoons.", sizes: "(min-width: 1024px) 60vh, 100vw" },
];

export default function Experience() {
  return (
    <section tabIndex={-1} id="experience" className="frame" aria-labelledby="exp-title">
      <div className="bento exp-grid">
        <div className="tile tile--ink tile--pad lotus lotus--lg exp-intro flex flex-col gap-[clamp(14px,2.4vh,24px)]" data-reveal>
          <h2 id="exp-title" className="t-h2">Wellness &amp; entertainment</h2>
          <div className="flex flex-col gap-[clamp(14px,2.4vh,24px)]">
            <p className="t-body on-dark-muted max-w-[30ch]">Yoga, spa, pool and good food, all a few steps from your room.</p>
            <a href={LINKS.whatsappExperience} target="_blank" rel="noopener" className="btn btn-light w-fit">
              <WhatsApp /> Ask us on WhatsApp
            </a>
          </div>
          <Marquee items={FLOW} />
          <PondRings />
        </div>

        {ITEMS.map((it) => (
          <a
            key={it.cls}
            href={LINKS.whatsappExperience}
            target="_blank"
            rel="noopener"
            className={`group tile tile-link exp-card ${it.cls} flex flex-col`}
            data-reveal
            aria-label={`${it.title}: ask about it on WhatsApp`}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <div className="media">
                <div className="pl rp-host" data-parallax>
                  <Img slug={it.slug} alt="" sizes={it.sizes} />
                  {"water" in it && it.water && <PoolRipples spots={it.water} />}
                </div>
              </div>
            </div>
            <div className="flex min-h-[clamp(84px,11.5vh,104px)] items-start justify-between gap-[var(--seam)] px-[var(--pad)] py-[clamp(10px,1.4vh,16px)]">
              <div className="min-w-0">
                <h3 className="t-h3">{it.title}</h3>
                <p className="t-small muted mt-1">{it.text}</p>
              </div>
              <span className="grid h-10 w-10 shrink-0 self-center place-items-center rounded-full bg-[var(--sand)] text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-ivory">
                <ArrowUpRight />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
