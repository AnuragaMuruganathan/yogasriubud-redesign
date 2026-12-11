import Img from "./Img";
import { PondRings } from "./Ambient";
import LazyMap from "./LazyMap";
import { Arrow, Check, Mail, Phone, Pin, WhatsApp } from "./Icons";
import { LINKS } from "@/lib/site";

const RULES = [
  "Check-in 14:00 to 22:00",
  "Check-out 11:00, late until 12:00 if available",
  "Children of any age welcome",
  "No pets, smoking or parties",
];

export default function Contact() {
  return (
    <section tabIndex={-1} id="contact" className="frame frame--last" aria-labelledby="contact-title">
      <div className="bento contact-grid">
        <div className="tile tile--ink tile--pad lotus contact-info flex flex-col justify-between gap-[clamp(5px,2vh,22px)]" data-reveal>
          <PondRings />
          <h2 id="contact-title" className="t-h2">Stay with us</h2>
          <ul className="t-body flex flex-col gap-[var(--seam)]">
            <li>
              <a href={LINKS.maps} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-[var(--seam)] hover:underline">
                <Pin className="shrink-0" />
                <span>Jl. Dukuh Sakti No.6, Kedewatan, Ubud, Gianyar, Bali 80571</span>
              </a>
            </li>
            <li>
              <a href={LINKS.phone} className="flex min-h-11 items-center gap-[var(--seam)] hover:underline">
                <Phone className="shrink-0" /> {LINKS.phoneLabel}
              </a>
            </li>
            <li>
              <a href={LINKS.email} className="flex min-h-11 items-center gap-[var(--seam)] break-all hover:underline">
                <Mail className="shrink-0" /> {LINKS.emailLabel}
              </a>
            </li>
          </ul>
          <div className="flex flex-wrap gap-[var(--seam)]">
            <a href={LINKS.book} target="_blank" rel="noopener" className="btn btn-light">
              Book now <Arrow className="arr" />
            </a>
            <a href={LINKS.whatsapp} target="_blank" rel="noopener" className="btn btn-line">
              <WhatsApp /> WhatsApp
            </a>
          </div>
        </div>

        <div className="tile contact-map bg-[var(--sand)]" data-reveal>
          <LazyMap />
        </div>

        <div className="tile tile--pad lotus contact-rules flex flex-col justify-center gap-[clamp(8px,1.4vh,14px)]" data-reveal>
          <h3 className="t-h3">Good to know</h3>
          <ul className="flex flex-col gap-[var(--seam)]">
            {RULES.map((r) => (
              <li key={r} className="t-small flex gap-2.5">
                <Check className="mt-0.5 shrink-0 text-sage" />
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="tile contact-pic" data-reveal>
          <Img slug="flower-pool-2" alt="Flower carpet spelling Ubud Bali in the villa pool" sizes="(min-width: 1024px) 64vh, 100vw" style={{ objectPosition: "62% 80%" }} />
        </div>
      </div>
    </section>
  );
}
