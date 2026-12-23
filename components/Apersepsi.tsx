"use client";
import { useState } from "react";
import Hutan, { Papan } from "./Hutan";
import type { Karakter } from "./Pion";

const fokus = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-white";
const dasar = `rounded-2xl border-green-950 bg-green-800 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${fokus}`;
const tombol = `${dasar} border-b-8 px-5 py-2 active:border-b-4`;

// Ikon SVG: isi kuning, garis tepi putih, detail hijau tua
const ik = "inline-block h-6 w-6 align-middle drop-shadow";
const besar = "mx-auto block h-16 w-16 drop-shadow";

const Segitiga = ({ kiri = false }: { kiri?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`${ik} ${kiri ? "mr-2 -scale-x-100" : "ml-2"}`} aria-hidden="true">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Buku = ({ kelas }: { kelas: string }) => (
  <svg viewBox="0 0 24 24" className={kelas} aria-hidden="true">
    <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12 6.5c2-1.5 5-2 8.5-1.5v13c-3.5-.5-6.5 0-8.5 1.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 8.6c1.5-.2 3-.1 4.2.4M6 11.6c1.5-.2 3-.1 4.2.4M13.8 9c1.2-.5 2.7-.6 4.2-.4M13.8 12c1.2-.5 2.7-.6 4.2-.4" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Peta = () => (
  <svg viewBox="0 0 24 24" className={besar} aria-hidden="true">
    <path d="M3 6.5l6-2.5 6 2.5 6-2.5v14l-6 2.5-6-2.5-6 2.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9 4v14M15 6.5v14" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="12" cy="11.5" r="1.7" fill="#14532d" />
  </svg>
);

const Lamin = () => (
  <svg viewBox="0 0 24 24" className={besar} aria-hidden="true">
    <path d="M2 10.5l4-5.5h12l4 5.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="4" y="10.5" width="16" height="5.5" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 16v4.5M12 16v4.5M18 16v4.5" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <path d="M7.5 12.2v2M12 12.2v2M16.5 12.2v2" fill="none" stroke="#14532d" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const Musik = () => (
  <svg viewBox="0 0 24 24" className={besar} aria-hidden="true">
    <path d="M10 17V5.5l10-2V15" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 9l10-2" fill="none" stroke="#14532d" strokeWidth="2" strokeLinecap="round" />
    <circle cx="7" cy="17" r="3.2" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <circle cx="17" cy="15" r="3.2" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
  </svg>
);

const Kursor = () => (
  <svg viewBox="0 0 24 24" className="mr-1 inline-block h-5 w-5 align-middle drop-shadow" aria-hidden="true">
    <path d="M6 3l12 7.5-5.2 1.6 3.2 5.4-2.4 1.4-3.2-5.4L6 17.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

/* ---------- Latar Sungai Mahakam ---------- */

const diam = "motion-reduce:animate-none";
const kotak = "[transform-box:fill-box]";

const Awan = ({ x, y, s = 1, d = 14 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g
      fill="#ffffff"
      opacity=".92"
      className={`animate-[geser_14s_ease-in-out_infinite_alternate] ${diam}`}
      style={{ animationDuration: `${d}s` }}
    >
      <circle cx="0" cy="0" r="26" />
      <circle cx="38" cy="-14" r="34" />
      <circle cx="82" cy="0" r="28" />
      <rect x="-26" y="0" width="134" height="26" rx="13" />
    </g>
  </g>
);

const PohonBulat = ({ x, y, s, gelap, terang }: { x: number; y: number; s: number; gelap: string; terang: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g
      className={`animate-[goyang_4.5s_ease-in-out_infinite] ${diam} ${kotak} origin-bottom`}
      style={{ animationDelay: `${-((x * 7) % 9) * 0.5}s` }}
    >
      <rect x="-7" y="0" width="14" height="90" rx="4" fill="#7a4a25" />
      <circle cx="0" cy="-20" r="52" fill={gelap} />
      <circle cx="-38" cy="8" r="36" fill={gelap} />
      <circle cx="38" cy="8" r="36" fill={gelap} />
      <circle cx="-8" cy="-38" r="30" fill={terang} />
      <circle cx="26" cy="-6" r="22" fill={terang} />
    </g>
  </g>
);

// Riak air yang bergeser pelan
const Ombak = ({ x, y, d }: { x: number; y: number; d: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={`animate-[ombak_4s_ease-in-out_infinite_alternate] ${diam}`} style={{ animationDelay: `${-d}s` }}>
      <path d="M0 0q12 -7 24 0t24 0t24 0" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth="4" strokeLinecap="round" />
    </g>
  </g>
);

// Perahu ketinting khas sungai Kalimantan
const Perahu = () => (
  <g className={`animate-[ayun_2.5s_ease-in-out_infinite_alternate] ${diam}`}>
    <path d="M-70 4q-40 6 -84 0" fill="none" stroke="#ffffff" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
    <line x1="-70" y1="-14" x2="-100" y2="-36" stroke="#4b5563" strokeWidth="5" strokeLinecap="round" />
    <path d="M-70 -18L90 -18Q108 -18 120 -34L104 0Q-10 14 -60 0Q-72 -6 -70 -18Z" fill="#8a4b1c" />
    <path d="M-68 -12L98 -12" stroke="#f4c542" strokeWidth="5" />
    <rect x="-20" y="-52" width="60" height="34" rx="3" fill="#d9a05b" />
    <rect x="-8" y="-44" width="14" height="14" rx="2" fill="#5b3216" />
    <rect x="14" y="-44" width="14" height="14" rx="2" fill="#5b3216" />
    <path d="M-30 -52L50 -52L40 -68L-20 -68Z" fill="#b8402a" />
    <line x1="95" y1="-18" x2="95" y2="-52" stroke="#5b3216" strokeWidth="3" />
    <path d="M95 -52L120 -45L95 -38Z" fill="#e11d48" />
  </g>
);

// Pesut Mahakam, lumba-lumba air tawar tanpa paruh
const Pesut = () => (
  <g>
    <path d="M-34 0L-54 -14L-48 4L-56 16L-34 6Z" fill="#6f8aa1" />
    <path d="M-34 0C-30 -20 -6 -28 18 -20C30 -16 38 -6 40 4C28 9 14 13 -4 13C-18 13 -30 10 -34 0Z" fill="#7d97ad" />
    <path d="M-30 4C-10 12 20 12 38 5C30 10 14 14 -4 14C-18 14 -28 10 -30 4Z" fill="#d6e2ec" />
    <path d="M-4 -24L4 -40L14 -22Z" fill="#6f8aa1" />
    <circle cx="28" cy="-6" r="2.6" fill="#1f2937" />
    <path d="M36 2q-4 3 -9 2" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
  </g>
);

const titikOmbak: [number, number, number][] = [
  [620, 722, 0], [770, 692, 1], [900, 702, 2], [1010, 742, 3],
  [520, 792, 1.5], [700, 782, 0.5], [860, 772, 2.5], [1100, 802, 3.5],
  [450, 852, 2], [640, 842, 3], [820, 862, 1], [980, 852, 0], [1180, 862, 2.2], [560, 886, 1.2],
];

const Pemandangan = () => (
  <svg
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="langitMahakam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6f7b8" />
        <stop offset="0.6" stopColor="#c6ec8c" />
        <stop offset="1" stopColor="#a8df6e" />
      </linearGradient>
      <linearGradient id="airMahakam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7fd0ee" />
        <stop offset="1" stopColor="#2b8fcb" />
      </linearGradient>
    </defs>

    <rect width="1600" height="900" fill="url(#langitMahakam)" />

    {/* Matahari */}
    <g transform="translate(300 270)">
      <g className={`animate-[putar_40s_linear_infinite] ${diam} ${kotak} origin-center`}>
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="-78" x2="0" y2="-100" stroke="#fbbf24" strokeWidth="8" strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <g className={`animate-[denyut_3s_ease-in-out_infinite] ${diam} ${kotak} origin-center`}>
        <circle r="62" fill="#fcc419" />
        <circle r="62" fill="none" stroke="#fde68a" strokeWidth="6" />
      </g>
    </g>

    <Awan x={700} y={250} s={0.9} d={12} />
    <Awan x={1250} y={330} s={1.1} d={16} />
    <Awan x={90} y={420} s={0.8} d={14} />

    {/* Pegunungan */}
    <path d="M0 520L170 400L330 480L520 340L720 500L910 390L1110 500L1300 370L1470 480L1600 420V900H0Z" fill="#7bc9a8" />
    <path d="M0 570L220 470L420 560L640 460L860 570L1080 480L1300 570L1480 500L1600 540V900H0Z" fill="#52ab87" />

    {/* Hutan jauh di tepi sungai */}
    {Array.from({ length: 6 }, (_, i) => (
      <PohonBulat key={`kj${i}`} x={30 + i * 115} y={500 + (i % 2) * 14} s={0.6} gelap="#3d9150" terang="#58ae5b" />
    ))}
    {Array.from({ length: 6 }, (_, i) => (
      <PohonBulat key={`kk${i}`} x={960 + i * 115} y={500 + (i % 2) * 14} s={0.6} gelap="#3d9150" terang="#58ae5b" />
    ))}

    {/* Daratan */}
    <path d="M0 560Q400 520 800 555Q1200 520 1600 560V900H0Z" fill="#6cc23d" />
    <path d="M0 640Q300 600 640 660L0 780Z" fill="#58b335" />
    <path d="M1600 640Q1300 600 960 660L1600 780Z" fill="#58b335" />

    {/* Sungai Mahakam */}
    <path d="M770 560C740 640 520 720 150 900L1500 900C1150 720 880 640 830 560Z" fill="url(#airMahakam)" />
    <path d="M770 560C740 640 520 720 150 900" fill="none" stroke="#d9c48a" strokeWidth="10" strokeLinecap="round" />
    <path d="M830 560C880 640 1150 720 1500 900" fill="none" stroke="#d9c48a" strokeWidth="10" strokeLinecap="round" />

    {titikOmbak.map(([x, y, d]) => (
      <Ombak key={`${x}-${y}`} x={x} y={y} d={d} />
    ))}

    {/* Perahu kecil di kejauhan, melaju ke kiri */}
    <g transform="translate(930 660) scale(-0.4 0.4)">
      <g className={`animate-[berlayarJauh_26s_linear_infinite] ${diam}`}>
        <Perahu />
      </g>
    </g>

    {/* Perahu utama, melaju ke kanan */}
    <g transform="translate(450 835)">
      <g className={`animate-[berlayar_24s_linear_infinite] ${diam}`}>
        <Perahu />
      </g>
    </g>

    {/* Dua pesut yang melompat bergantian */}
    <g transform="translate(700 775)">
      <g className={`animate-[lompat_9s_ease-in-out_infinite] ${diam}`}>
        <Pesut />
      </g>
    </g>
    <g transform="translate(520 830)">
      <g className={`animate-[lompat_11s_ease-in-out_infinite] ${diam}`} style={{ animationDelay: "-5s" }}>
        <Pesut />
      </g>
    </g>

    {/* Pohon di tepi kiri dan kanan */}
    <PohonBulat x={110} y={610} s={1} gelap="#3a9a45" terang="#62b95a" />
    <PohonBulat x={260} y={630} s={1.1} gelap="#49a64a" terang="#76c45b" />
    <PohonBulat x={430} y={640} s={0.95} gelap="#3a9a45" terang="#62b95a" />
    <PohonBulat x={560} y={645} s={0.8} gelap="#49a64a" terang="#76c45b" />
    <PohonBulat x={170} y={700} s={1.25} gelap="#2f8a40" terang="#55ad52" />
    <PohonBulat x={320} y={705} s={1.05} gelap="#3a9a45" terang="#62b95a" />

    <PohonBulat x={1190} y={640} s={1} gelap="#3a9a45" terang="#62b95a" />
    <PohonBulat x={1330} y={630} s={1.1} gelap="#49a64a" terang="#76c45b" />
    <PohonBulat x={1470} y={620} s={1} gelap="#3a9a45" terang="#62b95a" />
    <PohonBulat x={1060} y={645} s={0.8} gelap="#49a64a" terang="#76c45b" />
    <PohonBulat x={1440} y={705} s={1.25} gelap="#2f8a40" terang="#55ad52" />
    <PohonBulat x={1290} y={708} s={1.05} gelap="#3a9a45" terang="#62b95a" />
  </svg>
);

const tanya = [
  { ikon: <Peta />, q: "Pernah dengar Ibu Kota Nusantara? Ada di pulau mana?", a: "Di Pulau Kalimantan, tepatnya di Kalimantan Timur." },
  { ikon: <Lamin />, q: "Tahu nama rumah panjang adat di Kalimantan Timur?", a: "Namanya Rumah Lamin." },
  { ikon: <Musik />, q: "Alat musik petik khas Dayak namanya apa?", a: "Namanya Sape." },
];

export default function Apersepsi({ nama, jenis, onMenu, onMateri }: { nama: string; jenis: Karakter; onMenu: () => void; onMateri: () => void }) {
  const [i, setI] = useState(0);
  const [buka, setBuka] = useState(false);
  const t = tanya[i];
  const pindah = (n: number) => { setI(n); setBuka(false); };
  return (
    <Hutan jenis={jenis} nama={nama} ucapan={buka ? "Nah, sekarang sudah tahu!" : "Tebak dulu, lalu klik kartunya."}>
      <Pemandangan />

      <div className="relative z-10 flex w-full flex-col items-center gap-5">
        <Papan>Apersepsi</Papan>
        <button key={`${i}-${buka}`} onClick={() => setBuka(!buka)} className="muncul min-h-52 w-full max-w-md rounded-3xl border-8 border-amber-950 bg-amber-700 p-5 shadow-2xl hover:bg-amber-600">
          <span className="mb-1 block">{t.ikon}</span>
          <b className="text-xl">{buka ? t.a : t.q}</b>
          <small className="mt-3 block">{buka ? "Klik untuk lihat pertanyaan" : <><Kursor />Klik untuk lihat jawaban</>}</small>
        </button>
        <p className="font-bold text-green-950">{i + 1} dari {tanya.length}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button className={tombol} onClick={() => (i > 0 ? pindah(i - 1) : onMenu())}>
            <Segitiga kiri />
            Kembali
          </button>
          <button className={tombol} onClick={() => (i < tanya.length - 1 ? pindah(i + 1) : onMateri())}>
            {i < tanya.length - 1 ? "Lanjut" : "Ke Materi"}
            {i < tanya.length - 1 ? <Segitiga /> : <Buku kelas={`${ik} ml-2`} />}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes goyang {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        @keyframes putar {
          to { transform: rotate(360deg); }
        }
        @keyframes denyut {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes geser {
          from { transform: translateX(-30px); }
          to { transform: translateX(40px); }
        }
        @keyframes ombak {
          from { transform: translateX(-14px); }
          to { transform: translateX(14px); }
        }
        @keyframes ayun {
          from { transform: translateY(0) rotate(-1.5deg); }
          to { transform: translateY(-4px) rotate(1.5deg); }
        }
        @keyframes berlayar {
          0% { transform: translateX(0); opacity: 0; }
          6% { opacity: 1; }
          94% { opacity: 1; }
          100% { transform: translateX(800px); opacity: 0; }
        }
        @keyframes berlayarJauh {
          0% { transform: translateX(0); opacity: 0; }
          8% { opacity: 1; }
          92% { opacity: 1; }
          100% { transform: translateX(-650px); opacity: 0; }
        }
        @keyframes lompat {
          0% { transform: translate(0, 40px) rotate(-70deg); opacity: 0; }
          4% { opacity: 1; }
          12% { transform: translate(40px, -30px) rotate(-40deg); }
          22% { transform: translate(110px, -60px) rotate(0deg); }
          32% { transform: translate(180px, -30px) rotate(40deg); }
          40% { transform: translate(230px, 40px) rotate(70deg); opacity: 1; }
          42% { opacity: 0; }
          100% { transform: translate(230px, 40px) rotate(70deg); opacity: 0; }
        }
      `}</style>
    </Hutan>
  );
}