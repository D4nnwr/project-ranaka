"use client";
import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

export type Titik = { id: string; nama: string; koordinat: [number, number] };
type Props = { pusat: [number, number]; zoom: number; miring: number; titik: Titik[]; onPilih: (id: string) => void };

export default function Peta({ pusat, zoom, miring, titik, onPilih }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<maplibregl.Map | null>(null);
  const pilih = useRef(onPilih);
  pilih.current = onPilih;

  useEffect(() => {
    const map = new maplibregl.Map({
      container: wadah.current!,
      center: pusat,
      zoom,
      maxPitch: 75,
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
    return () => map.remove();
    // Peta cukup dibuat sekali
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    peta.current?.flyTo({ center: pusat, zoom, pitch: miring, duration: 3500, essential: true });
  }, [pusat, zoom, miring]);

  useEffect(() => {
    const penanda = titik.map((t) => {
      const el = document.createElement("button");
      el.className = "flex flex-col items-center cursor-pointer";
      const ikon = document.createElement("span");
      ikon.className = "text-3xl animate-bounce";
      ikon.textContent = "📍";
      const label = document.createElement("span");
      label.className = "rounded bg-emerald-900 px-2 py-1 text-xs font-semibold text-white";
      label.textContent = t.nama;
      el.append(ikon, label);
      el.onclick = () => pilih.current(t.id);
      return new maplibregl.Marker({ element: el, opacityWhenCovered: "1" }).setLngLat(t.koordinat).addTo(peta.current!);
    });
    return () => penanda.forEach((p) => p.remove());
  }, [titik]);

  return <div ref={wadah} className="!absolute inset-0" />;
}
