import Image from "next/image";
import { LINKS, NAV } from "@/lib/site";
import { Mail, Phone } from "./Icons";
import FooterHeight from "./FooterHeight";

export default function Footer() {
  return (
    <footer id="site-footer" className="bg-[var(--ink-2)] text-ivory" translate="no">
      <FooterHeight />
      <div className="flex flex-col gap-[var(--seam)] py-[clamp(14px,2vh,20px)] pl-[calc(var(--seam)+var(--pad))] pr-[calc(var(--seam)+var(--pad))] lg:flex-row lg:items-center lg:justify-between">
        <a href="#home" aria-label="Yoga Sri Villa & Spa, back to top" className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[var(--radius)] bg-ivory">
          <Image src="/logo.webp" alt="Yoga Sri" width={225} height={220} className="h-[50px] w-auto" />
        </a>
        <nav aria-label="Footer">
          <ul className="-mx-3 flex flex-wrap gap-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="block rounded-full px-3 py-2.5 text-[length:var(--nav-size)] font-medium text-ivory/90 transition-colors hover:bg-white/10 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-[var(--seam)] lg:items-end">
          <div className="-mx-3 flex flex-col gap-[var(--seam)] sm:flex-row lg:flex-col lg:items-end xl:flex-row">
            <a href={LINKS.phone} className="t-small flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-ivory/85 transition-colors hover:bg-white/10 hover:text-white">
              <Phone /> {LINKS.phoneLabel}
            </a>
            <a href={LINKS.email} className="t-small flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-ivory/85 transition-colors hover:bg-white/10 hover:text-white">
              <Mail /> {LINKS.emailLabel}
            </a>
          </div>
          <p className="text-[13px] text-ivory/65">© 2026 Yoga Sri Villa &amp; Spa, Kedewatan, Ubud, Bali</p>
        </div>
      </div>
    </footer>
  );
}
