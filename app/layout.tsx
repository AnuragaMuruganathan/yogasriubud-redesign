import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

// Poppins: loaded by the original site and the closest match to the logo's
// geometric wordmark (round O, flat-barred G). One family for the whole site.
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yoga Sri Villa & Spa | Boutique wellness hotel in Ubud, Bali",
  description:
    "Boutique wellness hotel in Kedewatan, Ubud: deluxe rooms and a private pool villa, Balinese spa treatments and morning yoga.",
  openGraph: {
    title: "Yoga Sri Villa & Spa",
    description: "Boutique wellness hotel in Ubud with spa, pool villa and morning yoga.",
    images: ["/img/hotel-pool-1000.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f1ece3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
