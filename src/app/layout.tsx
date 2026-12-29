import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import "./globals.css";
import { STORE_CONFIG } from "@/lib/site-config";
import { getActiveBannerAnnouncement } from "@/lib/store";
import { CartProvider } from "@/components/CartProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { StoreStatusBanner } from "@/components/StoreStatusBanner";
import { SiteHeader } from "@/components/SiteHeader";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { AgeGateModal } from "@/components/AgeGateModal";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(STORE_CONFIG.url),
  title: {
    default: "TRX Hemp Co. | San Antonio Hemp Counter on Walzem Road",
    template: "%s · TRX Hemp Co.",
  },
  description:
    "Lab-tested hemp-derived edibles, sparkling drinks, botanical hemp, and accessories for adults 21+ at 4518 Walzem Rd, San Antonio, TX 78218. Order ahead for pickup and pay in store.",
  applicationName: STORE_CONFIG.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#101d30",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const announcement = await getActiveBannerAnnouncement();

  return (
    <html lang="en" className={`${cormorant.variable} ${outfit.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <AuthProvider>
          <CartProvider>
            <StoreStatusBanner announcement={announcement} />
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <MobileBottomNav />
            <AgeGateModal />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
