import type { Metadata, Viewport } from "next";
import { Inter, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
  description:
    "An immersive Indian digital chai-stall music experience. Listen to handpicked retro, romantic, and sukoon tracks amidst steaming chai, warm glowing bulb, falling rain, and vintage radio.",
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
  authors: [{ name: "Chai Ki Tapri Team" }],
  creator: "Chai Ki Tapri",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://chaikitapri.in",
    siteName: "Chai Ki Tapri",
    title: "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
    description:
      "Enter the digital Indian chai tapri: turn on the old radio, hear the rain, watch the kettle steam, and immerse yourself in nostalgic music.",
    images: [
      {
        url: "/scenes/main-tapri.jpg",
        width: 1200,
        height: 675,
        alt: "Chai Ki Tapri Ambience",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
    description:
      "Enter the digital Indian chai tapri: turn on the old radio, hear the rain, and immerse yourself in nostalgic music.",
    images: ["/scenes/main-tapri.jpg"],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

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
