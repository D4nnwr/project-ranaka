import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import MusikLatar from "../components/MusikLatar";

export const metadata: Metadata = { title: "RANAKA" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="overflow-hidden bg-emerald-950 text-white">
        {children}
        <MusikLatar />
      </body>
    </html>
  );
}