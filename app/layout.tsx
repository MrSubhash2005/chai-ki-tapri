import type { Metadata, Viewport } from "next";
import { Inter, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";
import { TapriRepository } from "@/lib/db/repository";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let settings: any = null;
  try {
    settings = await TapriRepository.getSettings();
  } catch {
    settings = null;
  }

  const siteName = settings?.siteName || "CHAI KI TAPRI";
  const tagline = settings?.tagline || "Ek chai. Ek gaana. Aur thoda sa sukoon.";
  const title = settings?.seo?.title || `${siteName} ☕ | ${tagline}`;
  const description =
    settings?.seo?.description ||
    "An immersive Indian digital chai-stall music experience. Listen to handpicked retro, romantic, and sukoon tracks amidst steaming chai, warm glowing bulb, falling rain, and vintage radio.";
  const ogImage = settings?.seo?.ogImageUrl || "/scenes/main-tapri.jpg";
  const favicon = settings?.branding?.faviconUrl || "/favicon.ico";

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
    title,
    description,
    keywords: [
      "Chai Ki Tapri",
      "Indian Chai stall",
      "Retro Indian music",
      "Old Hindi songs radio",
      "Chai and rain",
      "Desi vibes sukoon",
      "Virtual cafe",
      "Lofi Hindi",
    ],
    authors: [{ name: settings?.developer?.name || "Chai Ki Tapri Team" }],
    creator: siteName,
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: process.env.NEXT_PUBLIC_APP_URL || "https://chaikitapri.in",
      siteName,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: `${siteName} Ambience`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    manifest: "/manifest.webmanifest",
    icons: {
      icon: favicon,
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#120A06",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSerifDevanagari.variable}`}>
      <body className="bg-chai-950 text-chai-100 antialiased min-h-screen selection:bg-chai-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
