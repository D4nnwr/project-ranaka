import type { Metadata, Viewport } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import MusikLatar from "../components/MusikLatar";

export const metadata: Metadata = { title: "RANAKA" };

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content", // layout menyusut saat keyboard muncul
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="h-dvh overflow-hidden bg-emerald-950 text-white">
        {children}
        <MusikLatar />
      </body>
    </html>
  );
}