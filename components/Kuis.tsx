"use client";
import { useState } from "react";
import Hutan, { Papan } from "./Hutan";
import type { Karakter } from "./Pion";
import { suaraBenar, suaraSalah } from "./suaraKuis";


const fokus = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-white";
const dasar = `rounded-2xl border-green-950 bg-green-800 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${fokus}`;
const tombol = `${dasar} border-b-8 px-5 py-2 active:border-b-4`;

// Ikon SVG: isi kuning, garis tepi putih, detail hijau tua
const ik = "inline-block h-6 w-6 align-middle drop-shadow";

const Segitiga = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-2`} aria-hidden="true">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Rumah = () => (
  <svg viewBox="0 0 24 24" className={`${ik} mr-2`} aria-hidden="true">
    <path d="M3.5 11.2L12 3.8l8.5 7.4a.8.8 0 0 1-.5 1.4H18v6.4a1 1 0 0 1-1 1h-3.2v-4.6h-3.6v4.6H7a1 1 0 0 1-1-1v-6.4H4a.8.8 0 0 1-.5-1.4z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Ulang = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-2`} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M16.8 10.2A5 5 0 1 0 17 13.5" fill="none" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M17.2 6.8v3.6h-3.6" fill="none" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Kursor = () => (
  <svg viewBox="0 0 24 24" className="mx-auto mb-1 block h-9 w-9 drop-shadow" aria-hidden="true">
    <path d="M6 3l12 7.5-5.2 1.6 3.2 5.4-2.4 1.4-3.2-5.4L6 17.5z" fill="#14532d" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Piala = () => (
  <svg viewBox="0 0 24 24" className="melayang mx-auto h-24 w-24 drop-shadow-xl" aria-hidden="true">
    <path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M7 5.5H4.5v1.8A3 3 0 0 0 7.5 10.3M17 5.5h2.5v1.8a3 3 0 0 1-3 3" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 14v3.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <rect x="8" y="17.2" width="8" height="3" rx="1" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
    <path d="M10 6.5v3" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

// Penanda jawaban benar dan salah
const Benar = () => (
  <svg viewBox="0 0 24 24" className="mr-2 inline-block h-6 w-6 align-middle" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#14532d" />
    <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Salah = () => (
  <svg viewBox="0 0 24 24" className="mr-2 inline-block h-6 w-6 align-middle" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#7f1d1d" />
    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/* ---------- Latar hutan malam ---------- */

const diam = "motion-reduce:animate-none";
const kotak = "[transform-box:fill-box]";

const Awan = ({ x, y, s = 1, d = 16 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g fill="#8fa8d8" opacity=".3" className={`animate-[geser_16s_ease-in-out_infinite_alternate] ${diam}`} style={{ animationDuration: `${d}s` }}>
      <circle cx="0" cy="0" r="26" />
      <circle cx="38" cy="-14" r="34" />
      <circle cx="82" cy="0" r="28" />
      <rect x="-26" y="0" width="134" height="26" rx="13" />
    </g>
  </g>
);

const PohonMalam = ({ x, y, s, gelap, terang }: { x: number; y: number; s: number; gelap: string; terang: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className={`animate-[goyang_5s_ease-in-out_infinite] ${diam} ${kotak} origin-bottom`} style={{ animationDelay: `${-((x * 7) % 9) * 0.5}s` }}>
      <rect x="-7" y="0" width="14" height="90" rx="4" fill="#2a1a0e" />
      <circle cx="0" cy="-20" r="52" fill={gelap} />
      <circle cx="-38" cy="8" r="36" fill={gelap} />
      <circle cx="38" cy="8" r="36" fill={gelap} />
      <circle cx="-8" cy="-38" r="30" fill={terang} />
      <circle cx="26" cy="-6" r="22" fill={terang} />
    </g>
  </g>
);

// Rumah panjang Dayak dalam gelap, jendelanya menyala
const RumahMalam = () => (
  <g transform="translate(60 505)">
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={26 + i * 46} y="141" width="8" height="75" fill="#24160a" />
    ))}
    <polygon points="196,141 236,205 220,205 180,141" fill="#2f1c0e" />
    <rect x="8" y="128" width="372" height="14" rx="3" fill="#33200f" />
    <rect x="22" y="68" width="344" height="62" fill="#4a2d17" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect
        key={i}
        x={46 + i * 52}
        y="80"
        width="28"
        height="36"
        rx="3"
        fill="#fbbf24"
        className={`animate-[nyala_3s_ease-in-out_infinite] ${diam}`}
        style={{ animationDelay: `${-i * 0.6}s` }}
      />
    ))}
    <rect x="22" y="112" width="344" height="6" fill="#33200f" />
    <polygon points="-14,72 52,6 328,6 394,72" fill="#33200f" stroke="#1a0f07" strokeWidth="4" strokeLinejoin="round" />
    <line x1="34" y1="48" x2="354" y2="48" stroke="#5c2410" strokeWidth="14" />
    <line x1="34" y1="48" x2="354" y2="48" stroke="#b45309" strokeWidth="6" strokeDasharray="10 8" />
    <polygon points="182,6 194,-18 206,6" fill="#b45309" stroke="#1a0f07" strokeWidth="2" />
  </g>
);

// Obor yang apinya bergoyang
const Obor = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cy="-30" r="70" fill="#fbbf24" className={`animate-[denyut_1.6s_ease-in-out_infinite] ${diam} ${kotak} origin-center`} opacity=".16" />
    <rect x="-6" y="0" width="12" height="270" rx="4" fill="#5b3216" />
    <path d="M-16 -4h32l-6 20h-20z" fill="#3b2412" />
    <g className={`animate-[api_0.7s_ease-in-out_infinite_alternate] ${diam} ${kotak} origin-bottom`}>
      <path d="M0 -4C-18 -18 -16 -44 0 -66C16 -44 18 -18 0 -4Z" fill="#f97316" />
      <path d="M0 -6C-9 -16 -8 -32 0 -44C8 -32 9 -16 0 -6Z" fill="#fde047" />
    </g>
  </g>
);

const bintang = Array.from({ length: 70 }, (_, i): [number, number, number, number] => [
  (i * 263 + 37) % 1600,
  (i * 149 + 53) % 430,
  1.2 + (i % 3) * 0.6,
  (i % 7) * 0.6,
]);

const kunang = Array.from({ length: 20 }, (_, i): [number, number, number] => [
  ((i * 211 + 80) % 1500) + 50,
  450 + ((i * 97) % 380),
  i,
]);

const Pemandangan = () => (
  <svg
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="langitMalam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a1840" />
        <stop offset="0.55" stopColor="#123a6b" />
        <stop offset="1" stopColor="#0e4d3f" />
      </linearGradient>
    </defs>

    <rect width="1600" height="900" fill="url(#langitMalam)" />

    {/* Bintang berkedip */}
    {bintang.map(([x, y, r, d], i) => (
      <circle
        key={i}
        cx={x}
        cy={y}
        r={r}
        fill="#fef9c3"
        className={`animate-[kelipBintang_3s_ease-in-out_infinite] ${diam}`}
        style={{ animationDelay: `${-d}s` }}
      />
    ))}

    {/* Bulan */}
    <g transform="translate(1290 215)">
      <circle r="115" fill="#fde68a" opacity=".14" className={`animate-[denyut_5s_ease-in-out_infinite] ${diam} ${kotak} origin-center`} />
      <circle r="72" fill="#fef3c7" />
      <circle cx="-22" cy="-14" r="12" fill="#fde68a" opacity=".6" />
      <circle cx="24" cy="18" r="16" fill="#fde68a" opacity=".6" />
      <circle cx="14" cy="-30" r="7" fill="#fde68a" opacity=".6" />
    </g>

    <Awan x={300} y={190} s={1} d={18} />
    <Awan x={820} y={300} s={0.8} d={14} />

    {/* Pegunungan */}
    <path d="M0 520L170 400L330 480L520 340L720 500L910 390L1110 500L1300 370L1470 480L1600 420V900H0Z" fill="#17407a" />
    <path d="M0 570L220 470L420 560L640 460L860 570L1080 480L1300 570L1480 500L1600 540V900H0Z" fill="#102f5c" />

    {/* Hutan jauh */}
    {Array.from({ length: 15 }, (_, i) => (
      <PohonMalam key={`j${i}`} x={20 + i * 115} y={548 + (i % 3) * 14} s={0.75 + (i % 2) * 0.12} gelap="#0b3a38" terang="#0f4d44" />
    ))}

    <RumahMalam />

    {/* Hutan tengah, tidak menutupi rumah panjang */}
    {Array.from({ length: 11 }, (_, i) => 480 + i * 105).map((x, i) => (
      <PohonMalam key={`t${i}`} x={x} y={600 + (i % 2) * 12} s={0.95} gelap="#0d4a3a" terang="#136b4c" />
    ))}
    <PohonMalam x={1340} y={470} s={1.7} gelap="#0b4636" terang="#12604a" />
    <PohonMalam x={1530} y={520} s={1.35} gelap="#0a3f31" terang="#105641" />

    {/* Bukit rumput gelap */}
    <path d="M0 700Q300 610 650 685T1250 665T1600 640V900H0Z" fill="#0f5a33" />
    <path d="M0 780Q400 690 800 765T1600 725V900H0Z" fill="#0b4a2a" />
    <path d="M0 850Q500 790 1000 842T1600 812V900H0Z" fill="#083b21" />

    {/* Obor di kiri dan kanan kartu soal */}
    <Obor x={470} y={520} />
    <Obor x={1130} y={520} />

    {/* Kunang-kunang */}
    {kunang.map(([x, y, i]) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <g
          className={`animate-[kunang_6s_ease-in-out_infinite] ${diam}`}
          style={{ animationDelay: `${-(i % 6)}s`, animationDuration: `${5 + (i % 5)}s` }}
        >
          <circle r="10" fill="#fde047" opacity=".22" />
          <circle r="3.2" fill="#fef08a" />
        </g>
      </g>
    ))}
  </svg>
);

// Konfeti yang jatuh sebentar saat jawaban benar atau kuis selesai
const warnaKonfeti = ["#fde047", "#f97316", "#84cc16", "#38bdf8", "#f472b6"];
const Konfeti = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
    {Array.from({ length: 30 }, (_, n) => (
      <span
        key={n}
        className={`absolute top-0 block animate-[jatuh_1.9s_ease-in_both] ${diam} motion-reduce:hidden`}
        style={{
          left: `${(n * 37) % 100}%`,
          width: 8 + (n % 3) * 4,
          height: 12 + (n % 2) * 6,
          background: warnaKonfeti[n % 5],
          animationDelay: `${(n % 7) * 0.08}s`,
          borderRadius: n % 3 === 0 ? "9999px" : "2px",
        }}
      />
    ))}
  </div>
);

const soal = [
  { q: "Hudoq adalah tradisi masyarakat Dayak apa?", opsi: ["Dayak Kenyah", "Dayak Ga'ay", "Dayak Iban"], benar: 1 },
  { q: "Kostum penari Hudoq terbuat dari apa?", opsi: ["Kain songket", "Daun pisang dan topeng kayu", "Kulit kayu dan bulu enggang"], benar: 1 },
  { q: "Gerakan tari Hudoq disebut bermakna apa?", opsi: ["Mengusir hama dan wabah", "Memanggil hujan", "Menyambut tamu"], benar: 0 },
  { q: "Danau dengan lapisan air tawar di atas air asin adalah?", opsi: ["Danau Toba", "Labuan Cermin", "Danau Sentani"], benar: 1 },
  { q: "Destinasi bahari yang terkenal dengan penyu?", opsi: ["Bukit Bangkirai", "Kepulauan Derawan", "Desa Pampang"], benar: 1 },
];

export default function Kuis({ nama, jenis, onMenu }: { nama: string; jenis: Karakter; onMenu: () => void }) {
  const [i, setI] = useState(-1);
  const [jawab, setJawab] = useState<number | null>(null);
  const [skor, setSkor] = useState(0);
  const s = soal[i];
  const selesai = i >= soal.length;
  // Konfeti: saat jawaban benar, atau saat kuis selesai dengan skor minimal 3
  const rayakan = (selesai && skor >= 3) || (i >= 0 && !selesai && jawab !== null && jawab === s.benar);

  function pilih(n: number) {
    setJawab(n);
    if (n === s.benar) {
      setSkor(skor + 1);
      suaraBenar();
    } else {
      suaraSalah();
    }
  }

  // Ucapan akhir menyesuaikan skor
  const ucapanAkhir =
    skor === soal.length
      ? "Sempurna! Kamu hebat!"
      : skor >= 3
        ? "Kerja bagus!"
        : skor > 0
          ? "Lumayan! Coba lagi, pasti bisa lebih baik."
          : "Belum ada yang tepat. Yuk baca materinya lagi, lalu ulangi kuisnya!";

  const ucapan =
    i < 0
      ? "Siap diuji? Klik tombol kuningnya!"
      : selesai
        ? ucapanAkhir
        : jawab === null
          ? "Pilih satu jawaban."
          : jawab === s.benar
            ? "Betul! Hebat!"
            : "Belum tepat, lihat yang hijau.";

  return (
    <Hutan jenis={jenis} ucapan={ucapan} pemandu>
      <Pemandangan />
      {rayakan && <Konfeti key={`konfeti-${i}`} />}

      <div className="relative z-10 flex w-full flex-col items-center gap-6">
        <Papan>Kuis Interaktif</Papan>
        <div key={i} className="muncul w-full max-w-md rounded-3xl border-8 border-amber-950 bg-amber-800 p-5 text-center shadow-2xl">
          {i < 0 ? (
            <button onClick={() => setI(0)} className={`melayang my-4 h-36 w-36 rounded-full border-8 border-white bg-yellow-400 text-xl font-black text-gray-900 shadow-2xl hover:bg-yellow-300 ${fokus}`}>
              <Kursor />
              KLIK DI SINI
            </button>
          ) : selesai ? (
            <>
              <Piala />
              <h2 className="text-2xl font-black">Skor {nama}: {skor}/{soal.length}</h2>
              <button className={`${tombol} mt-4`} onClick={() => { setI(0); setSkor(0); setJawab(null); }}>
                Ulangi
                <Ulang />
              </button>
            </>
          ) : (
            <>
              <small>Soal {i + 1} dari {soal.length} · Skor {skor}</small>
              <h2 className="my-3 text-xl font-bold">{s.q}</h2>
              <div className="flex flex-col gap-2">
                {s.opsi.map((o, n) => {
                  const warna = jawab === null ? "bg-amber-100 hover:scale-105" : n === s.benar ? "bg-lime-400" : n === jawab ? "bg-red-400" : "bg-amber-100 opacity-60";
                  return (
                    <button key={o} disabled={jawab !== null} onClick={() => pilih(n)} className={`rounded-2xl border-b-4 border-black/25 px-4 py-3 font-bold text-gray-900 transition ${fokus} ${warna}`}>
                      {jawab !== null && n === s.benar ? <Benar /> : jawab === n ? <Salah /> : null}
                      {o}
                    </button>
                  );
                })}
              </div>
              {jawab !== null && (
                <button className={`${tombol} mt-4`} onClick={() => { setI(i + 1); setJawab(null); }}>
                  Next
                  <Segitiga />
                </button>
              )}
            </>
          )}
        </div>
        <button className={tombol} onClick={onMenu}>
          <Rumah />
          Menu
        </button>
      </div>

      <style jsx>{`
        @keyframes goyang {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        @keyframes denyut {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }
        @keyframes geser {
          from { transform: translateX(-30px); }
          to { transform: translateX(40px); }
        }
        @keyframes kelipBintang {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 1; }
        }
        @keyframes nyala {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes api {
          from { transform: scale(1, 0.9) rotate(-3deg); }
          to { transform: scale(1.1, 1.1) rotate(3deg); }
        }
        @keyframes kunang {
          0%, 100% { transform: translate(0, 0); opacity: 0.2; }
          25% { transform: translate(20px, -18px); opacity: 1; }
          50% { transform: translate(-10px, -30px); opacity: 0.4; }
          75% { transform: translate(15px, -12px); opacity: 1; }
        }
        @keyframes jatuh {
          from { transform: translateY(-30px) rotate(0deg); opacity: 1; }
          to { transform: translateY(110vh) rotate(720deg); opacity: 0.8; }
        }
      `}</style>
    </Hutan>
  );
}