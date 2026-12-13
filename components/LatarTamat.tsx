// Latar halaman "End Adventure": senja di hutan Kalimantan
// Letakkan di: components/LatarTamat.tsx

const Pohon = ({ x, y, s, warna }: { x: number; y: number; s: number; warna: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={warna}>
    <rect x="-7" y="0" width="14" height="90" rx="4" />
    <circle cx="0" cy="-20" r="52" />
    <circle cx="-38" cy="8" r="36" />
    <circle cx="38" cy="8" r="36" />
  </g>
);

export default function LatarTamat() {
  return (
    <>
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="senja" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1e1b4b" />
            <stop offset="0.35" stopColor="#6b21a8" />
            <stop offset="0.62" stopColor="#f97316" />
            <stop offset="0.78" stopColor="#fbbf24" />
            <stop offset="1" stopColor="#fde68a" />
          </linearGradient>
          <radialGradient id="cahayaMatahari">
            <stop offset="0" stopColor="#fff7ae" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff7ae" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#senja)" />

        {/* Bintang di langit atas */}
        {Array.from({ length: 44 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 191) % 1600}
            cy={(i * 53) % 330}
            r={1 + (i % 3) * 0.7}
            fill="#ffffff"
            className="bintang-tamat"
            style={{ animationDelay: `${-(i % 7) * 0.6}s` }}
          />
        ))}

        {/* Matahari terbenam */}
        <circle cx="800" cy="640" r="260" fill="url(#cahayaMatahari)" />
        <circle cx="800" cy="640" r="95" fill="#fff3a3" />

        {/* Enggang terbang melintas */}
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

        {/* Bukit jauh */}
        <path d="M0 640L200 560L420 620L660 540L900 630L1140 550L1380 625L1600 570V900H0Z" fill="#4a1d6e" />

        {/* Rumah panjang siluet */}
        <g transform="translate(1010 590)" fill="#1a1033">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={18 + i * 50} y="92" width="8" height="64" />
          ))}
          <rect x="6" y="82" width="290" height="12" rx="3" />
          <rect x="18" y="38" width="266" height="46" />
          <polygon points="-12,42 40,0 262,0 314,42" />
          <polygon points="140,0 151,-22 162,0" />
        </g>

        {/* Hutan tengah */}
        <path d="M0 720Q400 650 800 710T1600 690V900H0Z" fill="#2b1650" />
        {Array.from({ length: 16 }, (_, i) => (
          <Pohon key={`t${i}`} x={30 + i * 105} y={640 + (i % 3) * 14} s={0.7 + (i % 2) * 0.12} warna="#24124a" />
        ))}

        {/* Hutan depan */}
        <path d="M0 800Q500 740 1000 795T1600 770V900H0Z" fill="#12082b" />
        {Array.from({ length: 12 }, (_, i) => (
          <Pohon key={`d${i}`} x={60 + i * 140} y={750 + (i % 2) * 18} s={0.85 + (i % 3) * 0.1} warna="#0d0620" />
        ))}
        <rect x="0" y="840" width="1600" height="60" fill="#0d0620" />

        {/* Kunang-kunang */}
        {Array.from({ length: 22 }, (_, i) => (
          <circle
            key={`k${i}`}
            cx={(i * 137) % 1600}
            cy={470 + ((i * 61) % 380)}
            r="3.5"
            fill="#fef08a"
            className="kunang-tamat"
            style={{
              animationDuration: `${4 + (i % 4)}s`,
              animationDelay: `${-(i * 0.7)}s`,
              filter: "drop-shadow(0 0 6px #fde047)",
            }}
          />
        ))}
      </svg>

      <style>{`
        @keyframes kelipBintangTamat { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
        @keyframes melayangKunang {
          0%   { transform: translate(0, 0); opacity: .2 }
          25%  { opacity: 1 }
          50%  { transform: translate(18px, -26px); opacity: .5 }
          75%  { opacity: 1 }
          100% { transform: translate(0, 0); opacity: .2 }
        }
        @keyframes lintasEnggang {
          from { transform: translateX(-200px) }
          to   { transform: translateX(1800px) }
        }
        @keyframes kepakSayap {
          0%,100% { transform: scaleY(1) }
          50%     { transform: scaleY(.55) }
        }
        .bintang-tamat { animation: kelipBintangTamat 3s ease-in-out infinite }
        .kunang-tamat  { animation: melayangKunang 5s ease-in-out infinite }
        .enggang-tamat { animation: lintasEnggang 32s linear infinite }
        .sayap-tamat   { animation: kepakSayap .9s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom }
        @media (prefers-reduced-motion: reduce) {
          .bintang-tamat, .kunang-tamat, .enggang-tamat, .sayap-tamat { animation: none }
          .enggang-tamat { transform: translateX(1100px) }
        }
      `}</style>
    </>
  );
}