"use client";
// Letakkan di: components/Kredit.tsx
// Tombol kecil "Kredit & sumber" yang membuka daftar pembuat dan sumber aset

import { useEffect, useState } from "react";

// Ubah atau tambah daftar ini kalau ada sumber yang bertambah
const SUMBER: { judul: string; isi: string }[] = [
  { judul: "Pembuat", isi: "Muhammad Agdan Wirayudha, Teknik Informatika 25, Universitas 17 Agustus 1945 Surabaya" },
  { judul: "Foto budaya", isi: "Sumber dan lisensi tertera di bawah setiap foto (Wikimedia Commons)" },
  { judul: "Peta", isi: "Citra: Esri, Maxar, Earthstar Geographics | MapLibre" },
  { judul: "Foto 360°", isi: "Google Street View" },
  { judul: "Backsound Game", isi: "Tanah Airku (Ibu Soed), rekaman: YouTube Cover by Firman Putra. Ibu Kita Kartini (W.R. Supratman), rekaman: YouTube Nusantara Music. Indonesia Pusaka (Ismail Marzuki), rekaman: YouTube Firman Putra Official." },
  { judul: "Efek suara", isi: "Dibuat langsung oleh browser (Web Audio)" },
  { judul: "Dibuat dengan", isi: "Next.js 14, TypeScript, dan Tailwind CSS, MapLibre GL" },
];

export default function Kredit() {
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    if (!buka) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [buka]);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="rounded-full border-b-4 border-green-950 bg-green-800 px-3 py-0.5 text-xs font-black text-white shadow-lg transition hover:scale-105 hover:bg-green-700 active:translate-y-0.5 active:border-b-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
      >
        Kredit &amp; Sumber
      </button>

      {buka && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-kredit"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 [text-shadow:none]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBuka(false);
          }}
        >
          <div className="muncul max-h-[85dvh] w-full max-w-md overflow-auto rounded-3xl border-8 border-amber-900 bg-gradient-to-b from-amber-600 to-amber-800 p-6 text-left text-white shadow-2xl">
            <h2 id="judul-kredit" className="mb-4 text-center text-2xl font-black uppercase text-lime-200 [text-shadow:0_3px_0_#14532d]">
              Kredit &amp; Sumber
            </h2>
            <dl className="space-y-3 text-sm">
              {SUMBER.map((s) => (
                <div key={s.judul}>
                  <dt className="font-black text-lime-200">{s.judul}</dt>
                  <dd className="font-semibold">{s.isi}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 text-center">
              <button
                type="button"
                autoFocus
                onClick={() => setBuka(false)}
                className="rounded-2xl border-b-8 border-green-950 bg-green-800 px-6 py-2 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 active:border-b-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}