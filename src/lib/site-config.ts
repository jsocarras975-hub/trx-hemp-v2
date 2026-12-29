import type { CategorySlug, LoyaltyTier } from "./types";

export const STORE_CONFIG = {
  name: "TRX Hemp Co.",
  shortName: "TRX",
  url: "https://trxhempco.com",
  street: "4518 Walzem Rd",
  unit: process.env.NEXT_PUBLIC_STORE_UNIT?.trim() || "",
  city: "San Antonio",
  state: "TX",
  postalCode: "78218",
  country: "US",
  timezone: "America/Chicago",
  phoneDisplay: "(210) 859-4886",
  phoneHref: "tel:+12108594886",
  phoneSchema: "+1-210-859-4886",
  email: "hello@trxhempco.com",
  emailHref: "mailto:hello@trxhempco.com",
  geo: {
    lat: 29.5096,
    lng: -98.3999,
  },
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=4518+Walzem+Rd+San+Antonio+TX+78218",
  appleMapsUrl:
    "https://maps.apple.com/?q=4518+Walzem+Rd,+San+Antonio,+TX+78218",
  googleReviewUrl:
    "https://www.google.com/maps/search/?api=1&query=TRX+Hemp+Co+4518+Walzem+Rd+San+Antonio+TX",
  googleRating: 4.9,
  taxRate: 0.0825,
  priceRange: "$$",
  hoursDisplay: "Mon–Sat 10:00 AM – 10:00 PM · Sun 12:00 PM – 6:00 PM",
  parkingNote:
    "Free plaza parking directly in front of the shop on Walzem Road, just off I-35 near Windcrest.",
  socials: [
    {
      label: "Google Reviews",
      href: "https://www.google.com/maps/search/?api=1&query=TRX+Hemp+Co+4518+Walzem+Rd+San+Antonio+TX",
    },
    {
      label: "Email",
      href: "mailto:hello@trxhempco.com",
    },
  ],
} as const;

export function getFullAddress(): string {
  const streetLine = STORE_CONFIG.unit
    ? `${STORE_CONFIG.street}, ${STORE_CONFIG.unit}`
    : STORE_CONFIG.street;
  return `${streetLine}, ${STORE_CONFIG.city}, ${STORE_CONFIG.state} ${STORE_CONFIG.postalCode}`;
}

export const WEEKLY_HOURS: Array<{
  dayIndex: number; // 0 = Sun ... 6 = Sat
  label: string;
  openHour: number;
  closeHour: number;
  display: string;
}> = [
  { dayIndex: 1, label: "Monday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 2, label: "Tuesday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 3, label: "Wednesday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 4, label: "Thursday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 5, label: "Friday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 6, label: "Saturday", openHour: 10, closeHour: 22, display: "10:00 AM – 10:00 PM" },
  { dayIndex: 0, label: "Sunday", openHour: 12, closeHour: 18, display: "12:00 PM – 6:00 PM" },
];

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
  image: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "edibles",
    label: "Hemp Edibles",
    shortLabel: "Edibles",
    description:
      "Batch-tested gummies, botanical syrups, and zero-THC sleep chews with clear serving strengths.",
    image: "/images/prod-gummies.jpg",
  },
  {
    slug: "drinks",
    label: "Hemp Drinks",
    shortLabel: "Drinks",
    description:
      "Chilled sparkling lemonades, botanical tonics, and approachable low-dose social seltzers.",
    image: "/images/prod-drinks.jpg",
  },
  {
    slug: "botanical-hemp",
    label: "Botanical Hemp",
    shortLabel: "Botanical",
    description:
      "Compliant small-batch hemp botanicals and CBD-rich reserves with published ISO 17025 COAs.",
    image: "/images/prod-botanical.jpg",
  },
  {
    slug: "accessories",
    label: "Accessories",
    shortLabel: "Accessories",
    description:
      "Organic unbleached papers, palm leaf rolls, precision pocket scales, and counter essentials.",
    image: "/images/prod-accessories.jpg",
  },
];

export function getCategoryMeta(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export const TIER_RULES: Array<{
  tier: LoyaltyTier;
  minPoints: number;
  maxPoints: number | null;
  multiplier: string;
  perks: string[];
}> = [
  {
    tier: "Bronze",
    minPoints: 0,
    maxPoints: 249,
    multiplier: "1 pt / $1",
    perks: [
      "1 loyalty point per $1 spent on picked-up orders",
      "Birthday reward unlocked each calendar year",
      "Member referral bonus (free TRX accessory)",
    ],
  },
  {
    tier: "Silver",
    minPoints: 250,
    maxPoints: 749,
    multiplier: "1.25× perks",
    perks: [
      "Priority email alerts before limited drops hit the counter",
      "Enhanced birthday reward applied in store",
      "1-click reorder wallet & pickup QR check-in",
    ],
  },
  {
    tier: "Gold",
    minPoints: 750,
    maxPoints: null,
    multiplier: "1.5× perks",
    perks: [
      "First-hold window on small-batch seasonal drops",
      "Highest birthday reward tier at the Walzem Rd counter",
      "Double referral bonus on verified friend pickups",
    ],
  },
];

export function computeTier(points: number): LoyaltyTier {
  if (points >= 750) return "Gold";
  if (points >= 250) return "Silver";
  return "Bronze";
}

export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatShortPrice(cents: number): string {
  if (cents % 100 === 0) return `$${cents / 100}`;
  return `$${(cents / 100).toFixed(2)}`;
}

function getCentralParts(date: Date): {
  dayIndex: number;
  hour: number;
  minute: number;
  dateLabel: string;
} {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: STORE_CONFIG.timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    month: "short",
    day: "numeric",
  });
  const parts = formatter.formatToParts(date);
  const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hourStr = parts.find((p) => p.type === "hour")?.value ?? "12";
  const minStr = parts.find((p) => p.type === "minute")?.value ?? "0";
  const monthStr = parts.find((p) => p.type === "month")?.value ?? "Jan";
  const dayStr = parts.find((p) => p.type === "day")?.value ?? "1";
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  let hour = parseInt(hourStr, 10);
  if (hour === 24) hour = 0;
  return {
    dayIndex: map[weekdayStr] ?? 1,
    hour,
    minute: parseInt(minStr, 10),
    dateLabel: `${weekdayStr}, ${monthStr} ${dayStr}`,
  };
}

export function getStoreStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
  detail: string;
  dayIndex: number;
} {
  const { dayIndex, hour, minute } = getCentralParts(now);
  const today = WEEKLY_HOURS.find((h) => h.dayIndex === dayIndex)!;
  const nowMinutes = hour * 60 + minute;
  const openMinutes = today.openHour * 60;
  const closeMinutes = today.closeHour * 60;

  if (nowMinutes >= openMinutes && nowMinutes < closeMinutes) {
    const remaining = closeMinutes - nowMinutes;
    const hrs = Math.floor(remaining / 60);
    const mins = remaining % 60;
    const closeLabel = today.closeHour > 12 ? `${today.closeHour - 12}:00 PM` : `${today.closeHour}:00 AM`;
    const countdown = hrs > 0 ? `${hrs}h ${mins}m` : `${mins} min`;
    return {
      isOpen: true,
      label: "Open now",
      detail: remaining <= 90 ? `Closes in ${countdown}` : `Until ${closeLabel} CT`,
      dayIndex,
    };
  }

  if (nowMinutes < openMinutes) {
    const openLabel = today.openHour >= 12 ? `${today.openHour === 12 ? 12 : today.openHour - 12}:00 PM` : `${today.openHour}:00 AM`;
    return {
      isOpen: false,
      label: "Opens today",
      detail: `At ${openLabel} CT`,
      dayIndex,
    };
  }

  const nextDayIndex = (dayIndex + 1) % 7;
  const tomorrow = WEEKLY_HOURS.find((h) => h.dayIndex === nextDayIndex)!;
  const openLabel =
    tomorrow.openHour >= 12
      ? `${tomorrow.openHour === 12 ? 12 : tomorrow.openHour - 12}:00 PM`
      : `${tomorrow.openHour}:00 AM`;
  return {
    isOpen: false,
    label: "Closed now",
    detail: `Opens ${tomorrow.label.slice(0, 3)} ${openLabel} CT`,
    dayIndex,
  };
}

function formatHourMinute(h: number, m: number): string {
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
}

export function getPickupTimeSlots(now: Date = new Date()): string[] {
  const { dayIndex, hour, minute } = getCentralParts(now);
  const today = WEEKLY_HOURS.find((h) => h.dayIndex === dayIndex)!;
  const slots: string[] = [];

  const nextHalfHour = minute < 30 ? hour * 60 + 30 : (hour + 1) * 60;
  const startToday = Math.max(today.openHour * 60, nextHalfHour);
  const endToday = today.closeHour * 60 - 30;

  if (startToday <= endToday) {
    slots.push("ASAP (ready in ~20 min)");
    for (let m = startToday; m <= endToday && slots.length < 10; m += 30) {
      const sh = Math.floor(m / 60);
      const sm = m % 60;
      slots.push(`Today · ${formatHourMinute(sh, sm)}`);
    }
  }

  const tomorrowIndex = (dayIndex + 1) % 7;
  const tomorrow = WEEKLY_HOURS.find((h) => h.dayIndex === tomorrowIndex)!;
  for (
    let m = tomorrow.openHour * 60;
    m <= tomorrow.closeHour * 60 - 30 && slots.length < 16;
    m += 60
  ) {
    const sh = Math.floor(m / 60);
    const sm = m % 60;
    slots.push(`Tomorrow (${tomorrow.label.slice(0, 3)}) · ${formatHourMinute(sh, sm)}`);
  }

  return slots;
}

export function estimateDriveMinutes(lat: number, lng: number): number {
  const R = 3958.8; // miles
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(STORE_CONFIG.geo.lat - lat);
  const dLng = toRad(STORE_CONFIG.geo.lng - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(STORE_CONFIG.geo.lat)) * Math.sin(dLng / 2) ** 2;
  const straightMiles = 2 * R * Math.asin(Math.sqrt(a));
  const roadMiles = straightMiles * 1.28;
  const est = Math.round((roadMiles / 28) * 60);
  return Math.max(3, Math.min(est, 120));
}

export const ZIP_COORDS: Record<string, { lat: number; lng: number; area: string }> = {
  "78218": { lat: 29.5096, lng: -98.3999, area: "Walzem / Windcrest" },
  "78239": { lat: 29.5174, lng: -98.3827, area: "Windcrest" },
  "78217": { lat: 29.5284, lng: -98.4239, area: "Northeast San Antonio" },
  "78209": { lat: 29.4981, lng: -98.4631, area: "Alamo Heights" },
  "78216": { lat: 29.5269, lng: -98.4979, area: "North Central" },
  "78205": { lat: 29.4241, lng: -98.4936, area: "Downtown" },
  "78215": { lat: 29.4426, lng: -98.4819, area: "Pearl District" },
  "78233": { lat: 29.5469, lng: -98.3596, area: "Live Oak" },
  "78244": { lat: 29.4835, lng: -98.3474, area: "Converse West" },
  "78109": { lat: 29.5174, lng: -98.3163, area: "Converse" },
  "78219": { lat: 29.4471, lng: -98.4044, area: "East San Antonio" },
  "78232": { lat: 29.5916, lng: -98.4773, area: "Hollywood Park" },
};

export const STORE_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: "Do I need to be 21 to shop or pick up an order?",
    answer:
      "Yes. Under Texas DSHS consumable hemp rules, valid government-issued photo ID showing you are 21 or older is required to enter the counter and to pick up any order.",
  },
  {
    question: "Do I have to create an account to place a pickup order?",
    answer:
      "No. You can check out as a guest with your name and phone number. Creating a free TRX account unlocks loyalty points, your tier progress, birthday reward, and 1-click reorder history.",
  },
  {
    question: "Where can I review third-party lab reports (COAs)?",
    answer:
      "Every consumable product on our menu is linked directly to an ISO/IEC 17025 batch Certificate of Analysis inside our Lab Reports hub. You can search by product name, brand, or batch ID before you visit.",
  },
  {
    question: "How does payment work? Do you ship?",
    answer:
      "We do not collect payment online and we do not ship. Reserve your items online with transparent estimated pricing, choose a pickup slot, and confirm and pay at the Walzem Road counter with cash or card.",
  },
  {
    question: "How do Texas 2026 hemp regulations affect your menu?",
    answer:
      "We keep our online menu focused strictly on adult 21+ compliant inventory reviewed against Texas Health and Safety Code Chapter 443, DSHS 25 TAC Chapter 300, and current state guidance. We do not sell cannabinoid vapes or Delta-8 products. Reach out to our team if you have batch or compliance questions.",
  },
  {
    question: "What is your return and order cancellation policy?",
    answer:
      "Unpaid pickup holds can be cancelled anytime before pickup. Because consumable hemp items are regulated goods, opened items cannot be returned. Unopened, sealed products in original packaging may be exchanged or refunded within 7 days with a receipt.",
  },
];

export const GOOGLE_REVIEWS: Array<{
  author: string;
  neighborhood: string;
  rating: number;
  dateLabel: string;
  quote: string;
}> = [
  {
    author: "Marcus D.",
    neighborhood: "Windcrest",
    rating: 5,
    dateLabel: "Verified local review",
    quote:
      "Cleanest counter on Walzem Road. Staff actually knows potency differences and happily pulls up lab sheets before you decide.",
  },
  {
    author: "Elena R.",
    neighborhood: "Alamo Heights",
    rating: 5,
    dateLabel: "Verified local review",
    quote:
      "Ordered ahead on my lunch break and my bag was waiting when I walked in. Zero hassle, fair prices, and fast ID check.",
  },
  {
    author: "Derrick T.",
    neighborhood: "Northeast San Antonio",
    rating: 5,
    dateLabel: "Verified local review",
    quote:
      "Love the hemp lemonades and gummies selection. Feels like a thoughtful boutique instead of a crowded gas-station counter.",
  },
];
