"use client";
import { useState } from "react";
import Pion, { type Karakter } from "./Pion";
import { LatarBelakang, LatarDepan } from "./LatarAlam";
import BubbleUcapan from "./BubbleUcapan";
import TeksKetik from "./TeksKetik";
import FaktaKalimantan from "./FaktaKalimantan";
import Kredit from "./Kredit";
import Pemandu from "./Pemandu";
import Lamin from "./Lamin";

type Props = {
  nama: string; setNama: (v: string) => void;
  jenis: Karakter; setJenis: (v: Karakter) => void;
  onMulai: () => void;
};

const fokus = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-white";
const hijau = `rounded-2xl border-b-8 border-green-950 bg-green-800 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 active:border-b-4 disabled:cursor-not-allowed disabled:opacity-50 ${fokus}`;
const daun = ["left-[-2rem] top-[-1rem] rotate-45", "right-[-2rem] top-[-1rem] -rotate-45", "left-[18%] top-[-3rem] rotate-180", "right-[22%] top-[-3rem] rotate-180", "left-[-3rem] top-1/3 rotate-90", "right-[-3rem] top-1/3 -rotate-90"];

// Pita motif segitiga khas Dayak (merah, kuning, hitam) untuk papan judul
const PitaDayak = ({ id, kelas = "" }: { id: string; kelas?: string }) => (
  <svg aria-hidden="true" className={`h-3 w-full ${kelas}`}>
    <defs>
      <pattern id={id} width="24" height="12" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill="#1a0f07" />
        <polygon points="0,12 12,0 24,12" fill="#dc2626" />
        <polygon points="6,12 12,5 18,12" fill="#fde047" />
      </pattern>
    </defs>
    <rect width="100%" height="12" fill={`url(#${id})`} />
  </svg>
);

export default function Beranda({ nama, setNama, jenis, setJenis, onMulai }: Props) {
  const [layar, setLayar] = useState<"menu" | "pilih">("menu");
  const [bantuan, setBantuan] = useState(false);
  const sapaan =
    layar === "menu"
      ? "Selamat datang di Game RANAKA! Yuk, tekan PLAY."
      : "Pilih karaktermu dan tulis namamu, ya!";

  return (
    <main className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-lime-100 via-lime-400 to-green-800 p-4">
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        <LatarBelakang />
        {/* Enggang terbang melintas, sama dengan halaman finish */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
          <g className="enggang-tamat">
            <g transform="translate(0 300) scale(0.9)" fill="#2a1240">
              <ellipse cx="0" cy="0" rx="34" ry="12" />
              <path d="M-6 -4C-20 -40 -48 -52 -70 -44C-48 -30 -30 -12 -14 4Z" className="sayap-tamat" />
              <path d="M10 -4C26 -38 52 -46 74 -36C52 -26 34 -10 20 4Z" className="sayap-tamat" />
              <path d="M30 -4L74 4L34 10Z" fill="#f59e0b" />
              <circle cx="30" cy="-6" r="9" />
              <path d="M-34 0L-70 14L-30 8Z" />
            </g>
          </g>
        </svg>
        {daun.map((p) => <span key={p} className={`absolute ${p}`}><span className="goyang block text-[9rem]">🌿</span></span>)}
        <div className="absolute -bottom-32 -left-1/4 h-64 w-[150%] rounded-[50%] bg-green-600" />
        <LatarDepan />
      </div>

      {/* Rumah Lamin di sisi kiri */}
      <Lamin className="muncul pointer-events-none absolute bottom-10 left-6 w-96 drop-shadow-2xl" />

      {/* Pemandu di sisi kanan */}
      <Pemandu className="melayang pointer-events-none absolute bottom-6 right-4 h-80 w-56" />

      {/* Bubble sapaan pemandu, di atas karakter kanan */}
      <div className="pointer-events-none absolute bottom-[22.5rem] right-4 w-56">
        <BubbleUcapan key={sapaan} nama="Pemandu" sisi="kiri" className="muncul text-sm">
          <TeksKetik teks={sapaan} />
        </BubbleUcapan>
      </div>

      {layar === "menu" && (
      <div className="muncul relative rounded-3xl border-8 border-amber-900 bg-gradient-to-b from-amber-600 to-amber-800 px-8 py-5 text-center shadow-2xl">
        <PitaDayak id="pitaAtas" kelas="mb-3" />
        <h1 className="text-6xl font-black uppercase leading-none text-lime-200 [text-shadow:0_5px_0_#14532d]">RANAKA</h1>
        <p className="mt-3 text-sm font-semibold">Jelajah Wisata dan Mengenal Budaya Kalimantan Timur</p>
        <PitaDayak id="pitaBawah" kelas="mt-4 rotate-180" />
      </div>
      )}

      {layar === "menu" ? (
        <div className="relative mt-8 flex flex-col items-center gap-4">
          <button className={`${hijau} px-16 py-4 text-3xl`} onClick={() => setLayar("pilih")}>
            PLAY
            <svg viewBox="0 0 24 24" className="ml-2 inline-block h-9 w-9 align-middle drop-shadow" aria-hidden="true">
              <path
                d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"
                fill="#fde047"
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button className={`${hijau} px-6 py-2`} onClick={() => setBantuan(true)}>
            <svg viewBox="0 0 24 24" className="mr-2 inline-block h-6 w-6 align-middle drop-shadow" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
              <path
                d="M9.2 9.3a2.8 2.8 0 1 1 4.4 2.3c-.9.6-1.6 1.1-1.6 2.2"
                fill="none"
                stroke="#14532d"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="17.2" r="1.3" fill="#14532d" />
            </svg>
            Cara Main
          </button>
          <FaktaKalimantan />
        </div>
      ) : (
        <form
          className="muncul relative flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] border-8 border-amber-950 bg-amber-900/95 p-6 shadow-2xl"
          onSubmit={(e) => { e.preventDefault(); if (nama.trim()) onMulai(); }}
        >
          <h2 className="text-3xl font-black uppercase text-lime-200 [text-shadow:0_3px_0_#14532d]">Pilih Karaktermu</h2>
          <div className="flex gap-5">
            {(["cewek", "cowok"] as const).map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={jenis === k}
                onClick={() => setJenis(k)}
                className={`rounded-3xl border-4 bg-white/20 px-6 py-3 text-lg font-bold capitalize transition hover:scale-105 ${fokus} ${jenis === k ? "border-yellow-300" : "border-transparent"}`}
              >
                <Pion jenis={k} className="h-[22dvh] w-28" />
                {jenis === k ? "✔ " : ""}{k}
              </button>
            ))}
          </div>
          <label className="flex w-full flex-col items-center gap-1 font-bold">
            Tulis nama
            <input
              autoFocus
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              maxLength={20}
              placeholder="Contoh: Agdan"
              className="w-80 max-w-full rounded-full px-5 py-3 text-center text-lg font-normal text-gray-900"
            />
          </label>
          <p className="text-xs" aria-live="polite">{nama.trim() ? "Siap berangkat!" : "Isi nama dulu supaya bisa mulai."}</p>
          <div className="flex gap-3">
            <button type="button" className={`${hijau} px-4 py-2`} onClick={() => setLayar("menu")}>
              <svg viewBox="0 0 24 24" className="mr-2 -scale-x-100 inline-block h-6 w-6 align-middle drop-shadow" aria-hidden="true">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              Kembali
            </button>
            <button type="submit" disabled={!nama.trim()} className={`${hijau} px-6 py-2`}>
              Mulai
              <svg viewBox="0 0 24 24" className="ml-2 inline-block h-6 w-6 align-middle drop-shadow" aria-hidden="true">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </form>
      )}

      {/* Pembuat dan tombol kredit */}
      <footer className="absolute inset-x-0 bottom-3 flex flex-col items-center gap-1 px-60 text-center text-sm font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
        <Kredit />
      </footer>

      {bantuan && (
        <div role="dialog" aria-modal="true" aria-label="Cara main" className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-4">
          <div className="max-w-sm rounded-3xl bg-white p-6 text-gray-900">
            <h2 className="mb-2 text-2xl font-black">Cara Main</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Tekan PLAY, pilih karakter, lalu tulis nama.</li>
              <li>Pilih Apersepsi, Materi, atau Kuis.</li>
              <li>Di Materi, klik Pulau Kalimantan, lalu pilih Kalimantan Timur.</li>
              <li>Tekan Next untuk mengenal budaya dan wisata.</li>
              <li>Pakai tombol Kembali atau Beranda kapan saja.</li>
            </ol>
            <button autoFocus className={`${hijau} mt-4 px-6 py-2`} onClick={() => setBantuan(false)}>
              Mengerti
              <svg viewBox="0 0 24 24" className="ml-2 inline-block h-6 w-6 align-middle drop-shadow" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
                <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes lintasEnggang {
          from { transform: translateX(-200px) }
          to   { transform: translateX(1800px) }
        }
        @keyframes kepakSayap {
          0%, 100% { transform: scaleY(1) }
          50%      { transform: scaleY(.55) }
        }
        .enggang-tamat { animation: lintasEnggang 32s linear infinite }
        .sayap-tamat   { animation: kepakSayap .9s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom }
        @media (prefers-reduced-motion: reduce) {
          .enggang-tamat, .sayap-tamat { animation: none }
          .enggang-tamat { transform: translateX(1100px) }
        }
      `}</style>
    </main>
  );
}