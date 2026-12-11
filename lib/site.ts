export const LINKS = {
  book: "https://www.booking.com/Share-63yU16",
  bookVilla: "https://www.booking.com/Share-zX11K7",
  bookDeluxe: "https://www.booking.com/Share-x0pQCQm",
  whatsapp: "https://api.whatsapp.com/send?phone=6282221641486",
  whatsappExperience:
    "https://api.whatsapp.com/send?phone=6282221641486&text=Hello,%20I%20would%20like%20to%20learn%20more%20about%20Wellness%20%26%20Entertainment.",
  phone: "tel:+6282221641486",
  phoneLabel: "+62\u00a0822\u00a02164\u00a01486",
  email: "mailto:reservation@yogasriubud.com",
  emailLabel: "reservation@yogasriubud.com",
  maps: "https://maps.app.goo.gl/FEwa9XJFwR9MsXKT7",
  mapEmbed:
    "https://www.google.com/maps?q=Jl.%20Dukuh%20Sakti%20No.6,%20Kedewatan,%20Ubud,%20Gianyar,%20Bali%2080571&z=15&output=embed",
};

export const NAV = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "rooms", label: "Rooms" },
  { id: "experience", label: "Experience" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
] as const;

export type Room = {
  id: string;
  name: string;
  short: string;
  price: string;
  size: string;
  bed: string;
  view: string;
  text: string;
  inRoom: string[];
  images: string[];
  book: string;
};

export const ROOMS: Room[] = [
  {
    id: "double",
    name: "Deluxe Double Room",
    short: "Double",
    price: "Rp620,000",
    size: "45\u00a0m²",
    bed: "1 large double bed",
    view: "Balcony, pool view",
    text: "Air-conditioned, with a private entrance and a terrace over the pool.",
    inRoom: ["Air conditioning", "Private bathroom", "Flat-screen TV", "Electric kettle", "Free WiFi", "Safety box"],
    images: ["double-1", "double-2", "double-3", "double-4", "double-5"],
    book: LINKS.bookDeluxe,
  },
  {
    id: "twin",
    name: "Deluxe Twin Room",
    short: "Twin",
    price: "Rp620,000",
    size: "45\u00a0m²",
    bed: "Twin beds",
    view: "Balcony, pool view",
    text: "Two beds, a private entrance and a terrace with views of the pool.",
    inRoom: ["Air conditioning", "Private bathroom", "Flat-screen TV", "Electric kettle", "Free WiFi", "Desk & seating"],
    images: ["twin-1", "twin-2", "twin-3", "twin-4", "twin-5"],
    book: LINKS.bookDeluxe,
  },
  {
    id: "villa",
    name: "Villa with Private Pool",
    short: "Pool villa",
    price: "Rp1,240,000",
    size: "100\u00a0m²",
    bed: "1 large double bed",
    view: "Private pool",
    text: "A separate bedroom, full kitchen, hot tub and a pool of your own.",
    inRoom: ["Private pool", "Hot tub", "Full kitchen", "Living area", "Bathtub & shower", "Garden terrace"],
    images: ["villa-4", "villa-1", "villa-2", "villa-3", "villa-5"],
    book: LINKS.bookVilla,
  },
];

export const AMENITIES = [
  { icon: "pool", label: "Swimming pool" },
  { icon: "wifi", label: "Free WiFi" },
  { icon: "transfer", label: "Airport transfer" },
  { icon: "parking", label: "Free parking" },
  { icon: "garden", label: "Garden" },
] as const;

export const GALLERY = [
  { slug: "g-villa-bed-wood", alt: "Pool villa bedroom with timber slat headboard" },
  { slug: "g-swans", alt: "Towel swans on a bed decorated with rose petals" },
  { slug: "g-villa-lounge", alt: "Pool villa living room with sofas and wooden ceiling" },
  { slug: "g-villa-shower", alt: "Rain shower in the villa bathroom" },
  { slug: "g-kettle", alt: "Tea tray with kettle and cups" },
  { slug: "g-amenities", alt: "Bathroom amenities in a stone niche" },
  { slug: "courtyard-pool", alt: "Two-storey courtyard around the main pool" },
  { slug: "g-villa-vanity", alt: "Villa vanity with stone basin and mirror" },
  { slug: "g-villa-roses", alt: "Villa bed with rose petals and towel swans" },
  { slug: "g-villa-living", alt: "Bright villa living room with TV and coffee table" },
  { slug: "g-villa-bath-niche", alt: "Freestanding bathtub under a stone wall niche" },
  { slug: "g-villa-bed-garden", alt: "Villa bedroom opening onto the garden" },
  { slug: "villa-pool-terrace", alt: "Covered villa terrace beside a small pool" },
] as const;
