"use client";

import Hutan, { Papan } from "./Hutan";
import type { Karakter } from "./Pion";

const svgIkon = "block h-10 w-10 md:h-14 md:w-14 drop-shadow";

const Lampu = () => (
  <svg viewBox="0 0 24 24" className={svgIkon} aria-hidden="true">
    <path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.6v.6h6v-.6c0-.6.3-1.2.8-1.6A6.5 6.5 0 0 0 12 2.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <rect x="9.5" y="18" width="5" height="2.6" rx="1.2" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M10.3 9.3l1.7 2.2 1.7-2.2" fill="none" stroke="#14532d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Buku = () => (
  <svg viewBox="0 0 24 24" className={svgIkon} aria-hidden="true">
    <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12 6.5c2-1.5 5-2 8.5-1.5v13c-3.5-.5-6.5 0-8.5 1.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 8.6c1.5-.2 3-.1 4.2.4M6 11.6c1.5-.2 3-.1 4.2.4M13.8 9c1.2-.5 2.7-.6 4.2-.4M13.8 12c1.2-.5 2.7-.6 4.2-.4" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Target = () => (
  <svg viewBox="0 0 24 24" className={svgIkon} aria-hidden="true">
    <circle cx="11" cy="13" r="9" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <circle cx="11" cy="13" r="5.5" fill="none" stroke="#14532d" strokeWidth="1.8" />
    <circle cx="11" cy="13" r="2" fill="#14532d" />
    <path d="M11 13L20 4M16.5 3.8h3.7v3.7" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Bagian pemandangan (semua digambar di dalam satu SVG) */

// Pohon bulat berlapis, dipakai untuk barisan hutan
const PohonBulat = ({
  x,
  y,
  s,
  gelap,
  terang,
}: {
  x: number;
  y: number;
  s: number;
  gelap: string;
  terang: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g
      className="animate-[goyang_4.5s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-bottom"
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

// Rumah panjang khas Dayak, berdiri di atas tiang
const RumahPanjang = () => (
  <g transform="translate(60 505)">
    <g className="animate-[napas_5s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-bottom">
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={26 + i * 46} y="141" width="8" height="75" fill="#7a4a1c" />
    ))}
    <polygon points="196,141 236,205 220,205 180,141" fill="#9a6428" />
    <rect x="8" y="128" width="372" height="14" rx="3" fill="#8a5a1c" />
    <rect x="22" y="68" width="344" height="62" fill="#c18444" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={46 + i * 52} y="80" width="28" height="36" rx="3" fill="#5b3216" />
    ))}
    <rect x="22" y="112" width="344" height="6" fill="#8a5a1c" />
    <polygon points="-14,72 52,6 328,6 394,72" fill="#d19a43" />
    <polygon points="-14,72 52,6 328,6 394,72" fill="none" stroke="#8a5a1c" strokeWidth="4" strokeLinejoin="round" />
    <line x1="34" y1="48" x2="354" y2="48" stroke="#8c4a1b" strokeWidth="14" />
    <line x1="34" y1="48" x2="354" y2="48" stroke="#f4c542" strokeWidth="6" strokeDasharray="10 8" />
    <polygon points="182,6 194,-18 206,6" fill="#f4c542" stroke="#8a5a1c" strokeWidth="2" />
    </g>
  </g>
);

// Sehelai daun besar untuk tanaman di depan
const Daun = ({ warna, tulang }: { warna: string; tulang: string }) => (
  <g className="animate-[goyangDaun_5s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-bottom-left">
    <path d="M0 0C30 -90 110 -140 175 -130C155 -50 85 0 0 0Z" fill={warna} />
    <path d="M6 -4C50 -50 100 -90 165 -123" fill="none" stroke={tulang} strokeWidth="3" strokeLinecap="round" />
  </g>
);

const Bunga = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g
      className="animate-[goyang_3s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-bottom"
      style={{ animationDelay: `${-(x % 5) * 0.6}s` }}
    >
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse key={r} cx="0" cy="-9" rx="6.5" ry="9" fill="#ffffff" transform={`rotate(${r})`} />
    ))}
    <circle r="5" fill="#fbbf24" />
    </g>
  </g>
);

const Batu = ({ x, y, s = 1, warna = "#8e918c" }: { x: number; y: number; s?: number; warna?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60 0Q-52 -42 -5 -46Q48 -44 62 0Z" fill={warna} />
    <path d="M-30 -20Q-10 -38 20 -34" fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
  </g>
);

const Awan = ({ x, y, s = 1, d = 14 }: { x: number; y: number; s?: number; d?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g
      fill="#ffffff"
      opacity=".92"
      className="animate-[geser_14s_ease-in-out_infinite_alternate] motion-reduce:animate-none"
      style={{ animationDuration: `${d}s` }}
    >
    <circle cx="0" cy="0" r="26" />
    <circle cx="38" cy="-14" r="34" />
    <circle cx="82" cy="0" r="28" />
    <rect x="-26" y="0" width="134" height="26" rx="13" />
    </g>
  </g>
);

const Pemandangan = () => (
  <svg
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="langit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6f7b8" />
        <stop offset="0.6" stopColor="#c6ec8c" />
        <stop offset="1" stopColor="#a8df6e" />
      </linearGradient>
    </defs>

    <rect width="1600" height="900" fill="url(#langit)" />

    {/* Matahari */}
    <g transform="translate(330 300)">
      <g className="animate-[putar_40s_linear_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-center">
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="0"
          y1="-78"
          x2="0"
          y2="-100"
          stroke="#fbbf24"
          strokeWidth="8"
          strokeLinecap="round"
          transform={`rotate(${i * 30})`}
        />
      ))}
      </g>
      <g className="animate-[denyut_3s_ease-in-out_infinite] motion-reduce:animate-none [transform-box:fill-box] origin-center">
        <circle r="62" fill="#fcc419" />
        <circle r="62" fill="none" stroke="#fde68a" strokeWidth="6" />
      </g>
    </g>

    <Awan x={640} y={230} s={0.9} d={12} />
    <Awan x={1240} y={300} s={1.1} d={16} />
    <Awan x={110} y={400} s={0.8} d={14} />

    {/* Pegunungan */}
    <path d="M0 520L170 400L330 480L520 340L720 500L910 390L1110 500L1300 370L1470 480L1600 420V900H0Z" fill="#7bc9a8" />
    <path d="M0 570L220 460L420 560L640 450L860 570L1080 470L1300 570L1480 490L1600 540V900H0Z" fill="#52ab87" />

    {/* Barisan pohon belakang */}
    {Array.from({ length: 15 }, (_, i) => (
      <PohonBulat
        key={`b${i}`}
        x={20 + i * 115}
        y={548 + (i % 3) * 14}
        s={0.75 + (i % 2) * 0.12}
        gelap="#3d9150"
        terang="#58ae5b"
      />
    ))}

    <RumahPanjang />

    {/* Barisan pohon tengah (tidak menutupi rumah panjang) */}
    {Array.from({ length: 11 }, (_, i) => 480 + i * 105).map((x, i) => (
      <PohonBulat
        key={`m${i}`}
        x={x}
        y={600 + (i % 2) * 12}
        s={0.95}
        gelap="#49a64a"
        terang="#76c45b"
      />
    ))}

    {/* Pohon besar di sisi kanan */}
    <PohonBulat x={1340} y={470} s={1.7} gelap="#3a9a45" terang="#62b95a" />
    <PohonBulat x={1530} y={520} s={1.35} gelap="#2f8a40" terang="#55ad52" />

    {/* Bukit rumput */}
    <path d="M0 700Q300 610 650 685T1250 665T1600 640V900H0Z" fill="#6cc23d" />
    <path d="M0 780Q400 690 800 765T1600 725V900H0Z" fill="#52b335" />
    <path d="M0 850Q500 790 1000 842T1600 812V900H0Z" fill="#3d9c2e" />

    {/* Batang kayu di kiri bawah */}
    <g transform="translate(0 845)">
      <rect x="-20" y="-28" width="300" height="62" rx="30" fill="#8a5a2b" />
      <rect x="-20" y="-28" width="300" height="14" rx="7" fill="#a8723a" />
      <ellipse cx="278" cy="3" rx="16" ry="31" fill="#c49060" />
      <ellipse cx="278" cy="3" rx="8" ry="16" fill="none" stroke="#8a5a2b" strokeWidth="3" />
    </g>

    {/* Batu dan bunga */}
    <Batu x={500} y={850} s={0.9} />
    <Batu x={1440} y={870} s={1.5} warna="#85888a" />
    <Bunga x={330} y={842} s={1.1} />
    <Bunga x={365} y={858} s={0.8} />
    <Bunga x={800} y={880} s={0.9} />
    <Bunga x={1160} y={845} s={1} />
    <Bunga x={1330} y={820} s={0.9} />

    {/* Tanaman di depan, kiri */}
    <g transform="translate(40 910) rotate(-18)">
      <Daun warna="#1f7a3a" tulang="#2f9a45" />
    </g>
    <g transform="translate(110 910) rotate(-52)">
      <Daun warna="#2f9a45" tulang="#1f7a3a" />
    </g>
    <g transform="translate(200 915) rotate(-8)">
      <Daun warna="#27853f" tulang="#4cb85a" />
    </g>

    {/* Tanaman di depan, kanan */}
    <g transform="translate(1560 910) scale(-1 1) rotate(-18)">
      <Daun warna="#1f7a3a" tulang="#2f9a45" />
    </g>
    <g transform="translate(1490 910) scale(-1 1) rotate(-52)">
      <Daun warna="#2f9a45" tulang="#1f7a3a" />
    </g>
    <g transform="translate(1390 915) scale(-1 1) rotate(-8)">
      <Daun warna="#27853f" tulang="#4cb85a" />
    </g>

    {/* Kanopi di pojok atas */}
    <g transform="translate(0 150)">
    <g fill="#3f9d4a">
      <circle cx="0" cy="0" r="150" />
      <circle cx="120" cy="-20" r="90" />
      <circle cx="40" cy="130" r="80" />
    </g>
    <g fill="#5db95a">
      <circle cx="20" cy="40" r="60" />
      <circle cx="150" cy="30" r="40" />
    </g>
    <g fill="#3f9d4a">
      <circle cx="1600" cy="0" r="150" />
      <circle cx="1480" cy="-20" r="90" />
      <circle cx="1560" cy="130" r="80" />
    </g>
    <g fill="#5db95a">
      <circle cx="1580" cy="40" r="60" />
      <circle cx="1450" cy="30" r="40" />
    </g>
    </g>
  </svg>
);

// Daun yang membingkai papan judul
const DaunJudul = ({ kanan = false }: { kanan?: boolean }) => (
  <svg
    viewBox="0 0 90 90"
    aria-hidden="true"
    className={`pointer-events-none absolute top-1/2 h-20 w-20 -translate-y-1/2 md:h-24 md:w-24 ${
      kanan ? "-right-9 scale-x-[-1] md:-right-11" : "-left-9 md:-left-11"
    }`}
  >
    <path d="M85 45C60 5 15 5 4 30C25 50 60 62 85 45Z" fill="#2f9a45" />
    <path d="M80 50C60 85 20 85 8 62C30 45 60 38 80 50Z" fill="#1f7a3a" />
    <path d="M82 46C55 38 30 32 8 31" fill="none" stroke="#7bd36a" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// Burung enggang khas Kalimantan
const Enggang = () => (
  <svg viewBox="0 0 180 115" className="h-24 w-40 drop-shadow-lg md:h-32 md:w-52 animate-[terbang_4s_ease-in-out_infinite] motion-reduce:animate-none" aria-label="Burung enggang">
    <path d="M72 65C42 40 45 9 65 8C82 9 91 35 96 48C111 25 131 7 141 18C153 31 127 60 108 70Z" fill="#202a30" stroke="#111827" strokeWidth="3" />
    <path d="M73 64C59 40 60 21 67 17C79 23 87 48 96 58Z" fill="#39434a" />
    <path d="M91 57C115 37 143 43 151 63C156 79 130 91 105 82L79 75Z" fill="#171d22" />
    <path d="M104 76C121 83 140 78 151 67L157 77C143 94 122 96 106 85Z" fill="#ffffff" />
    <path d="M48 60C25 49 10 54 5 66C17 78 34 81 58 72Z" fill="#f5a623" stroke="#9a4b0c" strokeWidth="3" />
    <path d="M9 64C29 56 39 62 51 65L43 75C27 77 15 72 9 64Z" fill="#f9cf37" />
    <path d="M51 57C57 42 80 42 91 55C99 67 86 83 66 83C52 81 44 69 51 57Z" fill="#111827" />
    <circle cx="64" cy="57" r="4" fill="white" />
    <circle cx="65" cy="57" r="2" fill="#111827" />
    <path d="M48 47C55 30 76 29 86 44L75 47L68 42L61 50Z" fill="#f4b62e" />
    <path d="M48 47C58 36 76 35 87 46L81 54L63 50Z" fill="#e44727" />
    <path d="M76 82L71 97M99 82L95 97" stroke="#e5a12b" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export type Pilihan = "apersepsi" | "materi" | "kuis";

const menu: {
  id: Pilihan;
  ikon: React.ReactNode;
  judul: string;
  info: string;
}[] = [
  { id: "apersepsi", ikon: <Lampu />, judul: "Apersepsi", info: "Pemanasan sebelum berangkat" },
  { id: "materi", ikon: <Buku />, judul: "Materi", info: "Jelajah peta, budaya, wisata" },
  { id: "kuis", ikon: <Target />, judul: "Kuis", info: "Uji ingatanmu" },
];

// Serat kayu halus untuk papan menu
const seratKayu =
  "repeating-linear-gradient(0deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 2px, transparent 2px, transparent 11px), linear-gradient(to bottom, #cf6a1d, #a9500f)";

export default function Menu({
  nama,
  jenis,
  onPilih,
  onBeranda,
}: {
  nama: string;
  jenis: Karakter;
  onPilih: (p: Pilihan) => void;
  onBeranda: () => void;
}) {
    return (
    <Hutan jenis={jenis} nama={nama} ucapan="Wah, banyak pilihan! Aku mau mulai dari mana, ya?">
      <div className="relative isolate flex h-dvh w-full flex-col items-center overflow-y-auto overflow-x-hidden px-4 pb-32 pt-24 md:py-8">
        <Pemandangan />

        {/* Burung enggang */}
        <div className="pointer-events-none absolute right-2 top-2 z-[3] origin-top-right scale-[0.6] md:right-[8%] md:top-[6%] md:scale-100">
          <Enggang />
        </div>

        {/* Konten menu */}
        <div className="relative z-10 my-auto flex w-full flex-col items-center gap-5 md:gap-8">
          <div className="muncul relative">
            <DaunJudul />
            <DaunJudul kanan />
            <Papan>Pilihan Menu</Papan>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-3 md:max-w-none md:flex-row md:flex-wrap md:justify-center md:gap-6">
            {menu.map((m, i) => (
              <div key={m.id} className="muncul w-full md:w-auto" style={{ animationDelay: `${i * 0.15}s` }}>
                <button
                  onClick={() => onPilih(m.id)}
                  className="group flex w-full flex-col items-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-white md:w-auto"
                >
                  <span
                    className="relative flex h-24 w-full items-center gap-4 rounded-2xl border-[6px] border-[#7a3b12] bg-[#b95a14] px-5 text-white shadow-[0_10px_20px_rgba(60,30,5,0.35)] transition group-hover:-translate-y-2 group-hover:rotate-2 group-hover:brightness-110 md:h-44 md:w-40 md:flex-col md:justify-center md:gap-0 md:p-2"
                    style={{ backgroundImage: seratKayu }}
                  >
                    {/* Paku di empat sudut */}
                    <i aria-hidden className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#5a2a0c]/70" />
                    <i aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#5a2a0c]/70" />
                    <i aria-hidden className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-[#5a2a0c]/70" />
                    <i aria-hidden className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#5a2a0c]/70" />

                    <span className="transition group-hover:scale-110">{m.ikon}</span>
                    <span className="flex flex-col text-left md:items-center md:text-center">
                      <b className="text-lg uppercase md:text-xl">{m.judul}</b>
                      <small>{m.info}</small>
                    </span>
                  </span>
                  {/* Tiang kayu, hanya di layar besar */}
                  <span aria-hidden className="hidden h-14 w-5 bg-gradient-to-r from-[#6b3a1a] to-[#4f2a12] md:block" />
                </button>
              </div>
            ))}
          </div>

          <button
            className="rounded-2xl border-b-8 border-green-950 bg-green-800 px-6 py-2 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 active:border-b-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
            onClick={onBeranda}
          >
            <svg viewBox="0 0 24 24" className="mr-2 inline-block h-6 w-6 align-middle drop-shadow" aria-hidden="true">
              <path d="M3.5 11.2L12 3.8l8.5 7.4a.8.8 0 0 1-.5 1.4H18v6.4a1 1 0 0 1-1 1h-3.2v-4.6h-3.6v4.6H7a1 1 0 0 1-1-1v-6.4H4a.8.8 0 0 1-.5-1.4z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            Beranda
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes terbang {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-12px) rotate(3deg); }
        }
        @keyframes goyang {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        @keyframes goyangDaun {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        @keyframes napas {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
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
        @keyframes melayang {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </Hutan>
  );
}