"use client";
import { useEffect } from "react";

// Latar alam untuk halaman depan: matahari, awan, karst, perbukitan hutan, dan pohon tropis Kalimantan.
// Bergerak halus mengikuti mouse (parallax) dan berhenti kalau pengguna memilih "kurangi gerakan".

const animasi = `
@keyframes awan-geser { from { transform: translateX(-30vw); } to { transform: translateX(130vw); } }
@keyframes pohon-ayun { from { transform: rotate(-1.8deg); } to { transform: rotate(1.8deg); } }
.awan-geser { animation: awan-geser linear infinite; }
.pohon-ayun { transform-origin: 50% 100%; animation: pohon-ayun 4.5s ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) { .awan-geser, .pohon-ayun { animation: none; } }
`;

function useParalaks() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = document.documentElement;
    const gerak = (e: MouseEvent) => {
      el.style.setProperty("--px", String(e.clientX / window.innerWidth - 0.5));
      el.style.setProperty("--py", String(e.clientY / window.innerHeight - 0.5));
    };
    window.addEventListener("mousemove", gerak);
    return () => {
      window.removeEventListener("mousemove", gerak);
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
  }, []);
}

// geser lapisan berdasarkan posisi mouse; kekuatan (kx, ky) dalam piksel
const geser = (kx: number, ky: number): React.CSSProperties => ({
  transform: `translate(calc(var(--px, 0) * ${kx}px), calc(var(--py, 0) * ${ky}px))`,
  transition: "transform 0.25s ease-out",
});

function Matahari() {
  return (
    <div className="absolute left-[12%] top-6 h-36 w-36" style={geser(14, 8)}>
      <div className="absolute -inset-4 rounded-full bg-yellow-200/70 blur-2xl motion-reduce:animate-none animate-pulse" />
      <svg viewBox="-60 -60 120 120" className="absolute inset-0 h-full w-full animate-spin [animation-duration:45s] motion-reduce:animate-none" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" y1="-40" x2="0" y2={i % 2 ? "-50" : "-56"} stroke="#fde047" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
      </svg>
      <svg viewBox="-60 -60 120 120" className="absolute inset-0 h-full w-full drop-shadow-lg" aria-hidden="true">
        <defs>
          <radialGradient id="inti-matahari" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="55%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#fb923c" />
          </radialGradient>
        </defs>
        <circle r="32" fill="url(#inti-matahari)" stroke="#ffffff" strokeWidth="3" />
      </svg>
    </div>
  );
}

function Awan({ atas, ukuran, durasi, tunda }: { atas: string; ukuran: string; durasi: string; tunda: string }) {
  return (
    <div className="awan-geser absolute left-0" style={{ top: atas, width: ukuran, animationDuration: durasi, animationDelay: tunda }}>
      <svg viewBox="0 0 120 60" className="h-auto w-full drop-shadow" aria-hidden="true">
        <path d="M24 50a18 18 0 0 1 2-36 24 24 0 0 1 45-4 20 20 0 0 1 25 20 14 14 0 0 1-2 20z" fill="#ffffff" fillOpacity="0.9" />
      </svg>
    </div>
  );
}

// garis bukit dengan tepi bergerigi bulat, seperti tajuk hutan lebat
function bukit(titik: [number, number][], tajuk: number) {
  let d = `M0 400V${titik[0][1]}`;
  for (let i = 1; i < titik.length; i++) {
    const [x0, y0] = titik[i - 1];
    const [x1, y1] = titik[i];
    const n = Math.ceil((x1 - x0) / 34);
    // lengkung halus antar titik, lalu diberi gundukan tajuk pohon
    const y = (t: number) => y0 + (y1 - y0) * (1 - Math.cos(Math.PI * t)) / 2;
    for (let j = 0; j < n; j++) {
      const xm = x0 + ((x1 - x0) * (j + 0.5)) / n;
      const xa = x0 + ((x1 - x0) * (j + 1)) / n;
      d += `Q${xm.toFixed(1)} ${(y((j + 0.5) / n) - tajuk).toFixed(1)} ${xa.toFixed(1)} ${y((j + 1) / n).toFixed(1)}`;
    }
  }
  return d + "V400Z";
}

// karst Sangkulirang-Mangkalihat: menara batu gamping yang curam, puncaknya tidak sama tinggi
const karst =
  "M0 400V270Q30 255 48 190Q60 160 76 188L98 245Q120 250 138 170Q150 120 166 112Q184 118 192 165L208 225Q222 228 234 190Q248 165 262 192L286 262" +
  "Q320 270 344 180Q354 138 372 140Q388 134 398 175Q406 105 424 92Q446 90 454 150L474 232Q500 250 522 215Q538 160 556 166Q574 162 590 225" +
  "L620 265Q650 255 668 185Q678 130 694 134Q708 120 718 160Q730 75 752 70Q774 74 782 140L800 215Q816 222 828 185Q842 150 858 180L884 258" +
  "Q920 268 946 195Q958 150 974 155Q992 145 1004 195L1022 235Q1040 215 1050 150Q1062 105 1080 108Q1100 110 1108 170L1130 250" +
  "Q1160 265 1180 200Q1194 160 1210 170Q1220 118 1240 115Q1262 120 1270 185L1290 240Q1314 245 1330 195Q1346 165 1362 190Q1380 245 1440 235V400Z";
// bidang tebing batu di sisi beberapa menara
const tebing = [
  "M166 120Q182 126 188 168L198 222Q176 200 172 168Z",
  "M424 100Q445 100 450 150L464 222Q436 190 434 150Z",
  "M752 78Q771 84 776 140L792 212Q762 180 762 135Z",
  "M1080 116Q1097 122 1102 170L1116 232Q1088 205 1088 165Z",
  "M1240 123Q1258 130 1262 182L1276 232Q1248 205 1248 168Z",
];
const bukitDekat = bukit([[0, 300], [240, 240], [520, 305], [780, 235], [1040, 300], [1270, 230], [1440, 275]], 22);

function Perbukitan() {
  return (
    <>
      <div className="absolute bottom-20 -left-8 h-[54%] w-[calc(100%+4rem)]" style={geser(-10, -4)}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path d={karst} fill="#5fa878" />
          {tebing.map((d) => (
            <path key={d} d={d} fill="#d9d5bd" fillOpacity="0.8" />
          ))}
        </svg>
      </div>
      <div className="absolute bottom-20 -left-8 h-[36%] w-[calc(100%+4rem)]" style={geser(-22, -8)}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path d={bukitDekat} fill="#2f8f5b" />
        </svg>
      </div>
    </>
  );
}

export function LatarBelakang() {
  useParalaks();
  return (
    <>
      <style>{animasi}</style>
      <Matahari />
      <Awan atas="9%" ukuran="9rem" durasi="70s" tunda="-20s" />
      <Awan atas="22%" ukuran="6rem" durasi="95s" tunda="-60s" />
      <Awan atas="15%" ukuran="7.5rem" durasi="80s" tunda="-5s" />
      <Perbukitan />
    </>
  );
}

// ulin: batang lurus dan tinggi, tajuk rimbun di atas
function Ulin() {
  return (
    <svg viewBox="0 0 80 130" className="h-auto w-full drop-shadow-md" aria-hidden="true">
      <path d="M35 130L37 50H43L45 130Z" fill="#7c2d12" stroke="#431407" strokeWidth="1.5" />
      <path d="M38 80L24 62M42 70L56 54" stroke="#7c2d12" strokeWidth="4" strokeLinecap="round" />
      <g fill="#166534" stroke="#14532d" strokeWidth="2">
        <ellipse cx="21" cy="50" rx="18" ry="14" />
        <ellipse cx="59" cy="43" rx="18" ry="14" />
        <ellipse cx="40" cy="28" rx="27" ry="21" />
      </g>
      <ellipse cx="32" cy="21" rx="11" ry="7" fill="#4ade80" fillOpacity="0.5" />
    </svg>
  );
}

function Palem() {
  const pelepah = [
    "M40 38Q18 14 2 40Q22 30 40 38Z",
    "M40 38Q62 14 78 40Q58 30 40 38Z",
    "M40 38Q16 34 10 66Q24 44 40 38Z",
    "M40 38Q64 34 70 66Q56 44 40 38Z",
    "M40 38Q24 4 10 12Q32 18 40 38Z",
    "M40 38Q56 4 70 12Q48 18 40 38Z",
    "M40 38Q32 12 42 2Q50 18 40 38Z",
  ];
  return (
    <svg viewBox="0 0 80 120" className="h-auto w-full drop-shadow-md" aria-hidden="true">
      <path d="M36 120Q34 75 38 38H43Q42 76 45 120Z" fill="#92400e" stroke="#431407" strokeWidth="1.5" />
      <path d="M36 102H44M36 86H43M37 70H42M37 55H42" stroke="#431407" strokeWidth="1.5" />
      {pelepah.map((d, i) => (
        <path key={d} d={d} fill={i % 2 ? "#15803d" : "#22a34a"} stroke="#14532d" strokeWidth="1.5" strokeLinejoin="round" />
      ))}
      <circle cx="36" cy="41" r="4" fill="#f59e0b" />
      <circle cx="44" cy="42" r="4" fill="#d97706" />
    </svg>
  );
}

// pakis pohon: daun panjang melengkung dengan anak daun
function Pakis() {
  return (
    <svg viewBox="0 0 90 90" className="h-auto w-full drop-shadow-md" aria-hidden="true">
      {[-75, -45, -15, 15, 45, 75].map((sudut, i) => (
        <g key={sudut} transform={`rotate(${sudut} 45 88)`}>
          <path d="M45 88Q32 50 45 14Q58 50 45 88Z" fill={i % 2 ? "#15803d" : "#22a34a"} stroke="#14532d" strokeWidth="1.5" />
          <path d="M45 88V20M45 70L38 62M45 70L52 62M45 54L37 45M45 54L53 45M45 38L39 30M45 38L51 30" fill="none" stroke="#14532d" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

const jenisPohon = { ulin: Ulin, palem: Palem, pakis: Pakis };

const pohon = [
  { x: "20%", w: "5rem", jenis: "palem", tunda: "0s" },
  { x: "24.5%", w: "6rem", jenis: "ulin", tunda: "-1.2s" },
  { x: "29.5%", w: "4.5rem", jenis: "pakis", tunda: "-2.4s" },
  { x: "67%", w: "5.5rem", jenis: "ulin", tunda: "-0.6s" },
  { x: "71.5%", w: "5rem", jenis: "palem", tunda: "-1.8s" },
  { x: "76%", w: "4.2rem", jenis: "pakis", tunda: "-3s" },
] as const;

export function LatarDepan() {
  return (
    <div className="absolute inset-0" style={geser(28, 10)}>
      {pohon.map((p) => {
        const Pohon = jenisPohon[p.jenis];
        return (
          <div key={p.x} className="pohon-ayun absolute" style={{ left: p.x, bottom: "6.4rem", width: p.w, animationDelay: p.tunda }}>
            <Pohon />
          </div>
        );
      })}
    </div>
  );
}