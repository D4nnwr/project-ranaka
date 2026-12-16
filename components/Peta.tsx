"use client";
import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

export type Titik = { id: string; nama: string; koordinat: [number, number] };
type Props = { pusat: [number, number]; zoom: number; miring: number; titik: Titik[]; onPilih: (id: string) => void };

// Layar HP (di bawah breakpoint sm Tailwind)
const layarKecil = () => typeof window !== "undefined" && window.innerWidth < 640;

// Di HP zoom diturunkan sedikit supaya objek besar (pulau) muat di layar sempit
const zoomSesuai = (z: number) => (layarKecil() ? z - 0.7 : z);

// Sisakan ruang untuk bubble: bawah di HP, kanan di PC
const paddingSesuai = () =>
  layarKecil()
    ? { top: 0, left: 0, right: 0, bottom: Math.round(window.innerHeight * 0.3) }
    : { top: 0, left: 0, bottom: 0, right: Math.min(460, Math.round(window.innerWidth * 0.3)) };

export default function Peta({ pusat, zoom, miring, titik, onPilih }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<maplibregl.Map | null>(null);
  const pilih = useRef(onPilih);
  pilih.current = onPilih;

  useEffect(() => {
    const map = new maplibregl.Map({
      container: wadah.current!,
      center: pusat,
      zoom: zoomSesuai(zoom),
      maxPitch: 75,
      attributionControl: { compact: true }, // atribusi diringkas jadi ikon (i)
      style: {
        version: 8,
        sources: {
          satelit: {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            maxzoom: 18,
            attribution: "Citra: Esri, Maxar, Earthstar Geographics",
          },
        },
        layers: [{ id: "satelit", type: "raster", source: "satelit" }],
      },
    });
    map.on("load", () => {
      map.addSource("dem", {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
      });
      map.setTerrain({ source: "dem", exaggeration: 2 });
    });
    peta.current = map;

    // Peta menyesuaikan diri kalau ukuran wadah berubah (rotate HP, resize jendela)
    const pengamat = new ResizeObserver(() => map.resize());
    pengamat.observe(wadah.current!);

    return () => {
      pengamat.disconnect();
      map.remove();
    };
    // Peta cukup dibuat sekali
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    peta.current?.flyTo({
      center: pusat,
      zoom: zoomSesuai(zoom),
      pitch: miring,
      padding: paddingSesuai(),
      duration: 3500,
      essential: true,
    });
  }, [pusat, zoom, miring]);

  useEffect(() => {
    const penanda = titik.map((t) => {
      const el = document.createElement("button");
      el.className = "flex flex-col items-center cursor-pointer";
      const ikon = document.createElement("span");
      ikon.className = "text-2xl sm:text-3xl animate-bounce";
      ikon.textContent = "📍";
      const label = document.createElement("span");
      label.className =
        "max-w-[40vw] truncate whitespace-nowrap rounded bg-emerald-900 px-1.5 py-0.5 text-[10px] font-semibold text-white sm:max-w-none sm:px-2 sm:py-1 sm:text-xs";
      label.textContent = t.nama;
      el.append(ikon, label);
      el.onclick = () => pilih.current(t.id);
      return new maplibregl.Marker({ element: el, opacityWhenCovered: "1" }).setLngLat(t.koordinat).addTo(peta.current!);
    });
    return () => penanda.forEach((p) => p.remove());
  }, [titik]);

  return <div ref={wadah} className="!absolute inset-0" />;
}