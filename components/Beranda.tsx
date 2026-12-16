"use client";
import { useState } from "react";
import Pion, { type Karakter } from "./Pion";
import { LatarBelakang, LatarDepan } from "./LatarAlam";
import BubbleUcapan from "./BubbleUcapan";
import TeksKetik from "./TeksKetik";
import Enggang from "./Enggang";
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
    <main
      className={`relative flex h-dvh flex-col items-center justify-start overflow-hidden bg-gradient-to-b from-lime-100 via-lime-400 to-green-800 p-4 sm:justify-center sm:pt-4 ${
        layar === "pilih" ? "pt-14" : "pt-20"
      }`}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        <LatarBelakang />
        {/* Burung enggang terbang melintas (menghadap kiri, jadi terbang dari kanan ke kiri) */}
        <div className="enggang-lintas absolute left-0 top-[16%]">
          <Enggang className="enggang-bob h-16 w-28 drop-shadow-lg sm:h-24 sm:w-40" />
        </div>
        {daun.map((p) => <span key={p} className={`absolute ${p}`}><span className="goyang block text-[5rem] sm:text-[9rem]">🌿</span></span>)}
        <div className="absolute -bottom-32 -left-1/4 h-64 w-[150%] rounded-[50%] bg-green-600" />
        <LatarDepan />
      </div>

      {/* Rumah Lamin di sisi kiri: kecil di HP, besar di PC */}
      <div className="pointer-events-none absolute bottom-14 left-2 w-96 origin-bottom-left scale-[0.42] sm:scale-[0.6] lg:bottom-10 lg:left-6 lg:scale-100">
        <Lamin className="muncul w-96 drop-shadow-2xl" />
      </div>

      {/* Pemandu di sisi kanan: kecil di HP dan tablet, penuh di PC */}
      <div className="pointer-events-none absolute bottom-12 right-1 h-80 w-56 origin-bottom-right scale-50 sm:bottom-6 sm:right-4 sm:scale-[0.6] lg:scale-100">
        <Pemandu className="melayang h-80 w-56" />
      </div>

      {/* Bubble sapaan pemandu. Di HP hanya tampil di menu awal dan layar yang cukup tinggi */}
      <div
        className={`pointer-events-none absolute bottom-[13rem] right-2 w-44 sm:hidden lg:bottom-[22.5rem] lg:right-4 lg:block lg:w-56 ${
          layar === "menu" ? "[@media(min-height:700px)]:block" : ""
        } hidden`}
      >
        <BubbleUcapan key={sapaan} nama="Pemandu" sisi="kiri" className="muncul text-xs lg:text-sm">
          <TeksKetik teks={sapaan} />
        </BubbleUcapan>
      </div>

      {layar === "menu" && (
      <div className="muncul relative rounded-3xl border-8 border-amber-900 bg-gradient-to-b from-amber-600 to-amber-800 px-8 py-4 text-center shadow-2xl sm:py-5">
        <PitaDayak id="pitaAtas" kelas="mb-3 hidden sm:block" />
        <h1 className="text-4xl font-black uppercase leading-none text-lime-200 [text-shadow:0_5px_0_#14532d] sm:text-6xl">RANAKA</h1>
        <p className="mt-3 text-sm font-semibold">Jelajah Wisata dan Mengenal Budaya Kalimantan Timur</p>
        <PitaDayak id="pitaBawah" kelas="mt-4 hidden rotate-180 sm:block" />
      </div>
      )}

      {layar === "menu" ? (
        <div className="relative mt-5 flex flex-col items-center gap-3 sm:mt-8 sm:gap-4">
          <button className={`${hijau} px-16 py-3 text-3xl sm:py-4`} onClick={() => setLayar("pilih")}>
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
          className="muncul relative flex w-full max-w-sm flex-col items-center gap-2 rounded-3xl border-4 border-amber-950 bg-amber-900/95 p-3 shadow-2xl sm:max-w-lg sm:gap-4 sm:rounded-[2rem] sm:border-8 sm:p-6"
          onSubmit={(e) => { e.preventDefault(); if (nama.trim()) onMulai(); }}
        >
          <h2 className="text-xl font-black uppercase text-lime-200 [text-shadow:0_3px_0_#14532d] sm:text-3xl">Pilih Karaktermu</h2>
          <div className="flex gap-3 sm:gap-5">
            {(["cewek", "cowok"] as const).map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={jenis === k}
                onClick={() => setJenis(k)}
                className={`rounded-3xl border-4 bg-white/20 px-3 py-2 text-base font-bold capitalize transition hover:scale-105 sm:px-6 sm:py-3 sm:text-lg ${fokus} ${jenis === k ? "border-yellow-300" : "border-transparent"}`}
              >
                <Pion jenis={k} className="h-[14dvh] w-20 sm:h-[22dvh] sm:w-28" />
                {jenis === k ? "✔ " : ""}{k}
              </button>
            ))}
          </div>
          <label className="flex w-full flex-col items-center gap-1 text-sm font-bold sm:text-base">
            Tulis nama
            {/* text-base (16px) mencegah zoom otomatis di iOS saat input difokus */}
            <input
              autoFocus
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              maxLength={20}
              placeholder="Contoh: Agdan"
              className="w-80 max-w-full rounded-full px-5 py-2 text-center text-base font-normal text-gray-900 sm:py-3 sm:text-lg"
            />
          </label>
          <p className="text-xs" aria-live="polite">{nama.trim() ? "Siap berangkat!" : "Isi nama dulu supaya bisa mulai."}</p>
          <div className="flex gap-3">
            <button
              type="button"
              className={`${hijau} !border-b-4 px-4 py-1.5 text-sm sm:!border-b-8 sm:py-2 sm:text-base`}
              onClick={() => setLayar("menu")}
            >
              <svg viewBox="0 0 24 24" className="mr-2 -scale-x-100 inline-block h-5 w-5 align-middle drop-shadow sm:h-6 sm:w-6" aria-hidden="true">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              Kembali
            </button>
            <button
              type="submit"
              disabled={!nama.trim()}
              className={`${hijau} !border-b-4 px-6 py-1.5 text-sm sm:!border-b-8 sm:py-2 sm:text-base`}
            >
              Mulai
              <svg viewBox="0 0 24 24" className="ml-2 inline-block h-5 w-5 align-middle drop-shadow sm:h-6 sm:w-6" aria-hidden="true">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </form>
      )}

      {/* Pembuat dan tombol kredit. Di layar HP disembunyikan saat form karakter tampil supaya tidak menimpa form */}
      <footer
        className={`absolute inset-x-0 bottom-3 flex-col items-center gap-1 px-4 text-center text-xs font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] sm:px-60 sm:text-sm ${
          layar === "pilih" ? "hidden" : "flex"
        }`}
      >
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
          0%, 12% { transform: translateX(110vw); }
          100%    { transform: translateX(-30vw); }
        }
        @keyframes bobEnggang {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50%      { transform: translateY(-12px) rotate(3deg); }
        }
        .enggang-lintas { animation: lintasEnggang 40s linear infinite; }
        .enggang-bob { animation: bobEnggang 3.5s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .enggang-bob { animation: none; }
          .enggang-lintas { animation: none; transform: translateX(70vw); }
        }
      `}</style>
    </main>
  );
}