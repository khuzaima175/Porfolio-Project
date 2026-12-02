import type { Metadata, Viewport } from "next";
import { DM_Sans, Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { CustomCursor } from "@/components/chrome/CustomCursor";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-display",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0D0D",
};

export const metadata: Metadata = {
  title: "Khuzaima Ahmed — Systems & AI Engineer",
  description:
    "Portfolio of Khuzaima Ahmed. Systems, audio DSP, sensor fusion, and local-first AI software built for speed, privacy, and clean engineering.",
  keywords: [
    "Systems Engineer",
    "AI Engineer",
    "DSP",
    "GNSS",
    "Web Audio API",
    "Local-First",
    "FastAPI",
    "TypeScript",
  ],
  authors: [{ name: "Khuzaima Ahmed" }],
  openGraph: {
    title: "Khuzaima Ahmed — Systems & AI Engineer",
    description:
      "Engineering portfolio of Khuzaima Ahmed: desktop tools, AI products, and web & mobile apps built for speed and reliability.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${dmSans.variable} ${bricolage.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-brand-black text-brand-text antialiased selection:bg-brand-accent/30 selection:text-[#EAE8E3] font-sans">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
