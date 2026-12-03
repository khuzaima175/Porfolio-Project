import type { Metadata, Viewport } from "next";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-500.css";
import "@fontsource/bricolage-grotesque/latin-600.css";
import "@fontsource/bricolage-grotesque/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { CustomCursor } from "@/components/chrome/CustomCursor";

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
    <html lang="en" className="dark">
      <body className="bg-brand-black text-brand-text antialiased selection:bg-brand-accent/30 selection:text-[#EAE8E3] font-sans">
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
