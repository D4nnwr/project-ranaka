"use client";
import { useEffect } from "react";

// Latar alam untuk halaman depan: matahari, awan, gunung, dan pohon.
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

function Gunung() {
  return (
    <>
      {/* gunung jauh */}
      <div className="absolute bottom-20 -left-8 h-[48%] w-[calc(100%+4rem)]" style={geser(-10, -4)}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path d="M0 400V260L120 190 220 250 360 140 500 240 620 170 760 250 900 120 1040 240 1160 180 1300 250 1440 200V400Z" fill="#5fb88a" />
          <path d="M330 168L360 140 392 172 372 164 360 176 346 164Z" fill="#ffffff" fillOpacity="0.9" />
          <path d="M868 150L900 120 934 154 914 146 900 160 884 146Z" fill="#ffffff" fillOpacity="0.9" />
        </svg>
      </div>
      {/* gunung dekat */}
      <div className="absolute bottom-20 -left-8 h-[36%] w-[calc(100%+4rem)]" style={geser(-22, -8)}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path d="M0 400V300L160 230 300 290 460 200 620 290 780 230 940 300 1100 210 1260 290 1440 240V400Z" fill="#2f8f5b" />
          <path d="M440 218L460 200 482 222 468 216 460 226 450 216Z" fill="#ffffff" fillOpacity="0.85" />
          <path d="M1082 228L1100 210 1120 232 1108 226 1100 236 1090 226Z" fill="#ffffff" fillOpacity="0.85" />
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
      <Gunung />
    </>
  );
}

function Bulat() {
  return (
    <svg viewBox="0 0 60 90" className="h-auto w-full drop-shadow-md" aria-hidden="true">
      <rect x="26" y="52" width="8" height="38" rx="2" fill="#7c2d12" stroke="#431407" strokeWidth="1.5" />
      <circle cx="18" cy="45" r="15" fill="#15803d" stroke="#14532d" strokeWidth="2" />
      <circle cx="42" cy="45" r="15" fill="#15803d" stroke="#14532d" strokeWidth="2" />
      <circle cx="30" cy="32" r="22" fill="#166534" stroke="#14532d" strokeWidth="2" />
      <circle cx="23" cy="26" r="8" fill="#4ade80" fillOpacity="0.55" />
    </svg>
  );
}

function Pinus() {
  return (
    <svg viewBox="0 0 60 100" className="h-auto w-full drop-shadow-md" aria-hidden="true">
      <rect x="27" y="80" width="6" height="20" rx="2" fill="#7c2d12" stroke="#431407" strokeWidth="1.5" />
      <path d="M30 45L56 84H4Z" fill="#15803d" stroke="#14532d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 25L52 62H8Z" fill="#166534" stroke="#14532d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 5L48 38H12Z" fill="#14532d" stroke="#052e16" strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 9L38 24 26 24Z" fill="#4ade80" fillOpacity="0.45" />
    </svg>
  );
}

const pohon = [
  { x: "20%", w: "4.5rem", jenis: "pinus", tunda: "0s" },
  { x: "24.5%", w: "6rem", jenis: "bulat", tunda: "-1.2s" },
  { x: "29.5%", w: "3.5rem", jenis: "pinus", tunda: "-2.4s" },
  { x: "67%", w: "5.5rem", jenis: "bulat", tunda: "-0.6s" },
  { x: "71.5%", w: "4.5rem", jenis: "pinus", tunda: "-1.8s" },
  { x: "76%", w: "3.8rem", jenis: "bulat", tunda: "-3s" },
] as const;

export function LatarDepan() {
  return (
    <div className="absolute inset-0" style={geser(28, 10)}>
      {pohon.map((p) => (
        <div key={p.x} className="pohon-ayun absolute" style={{ left: p.x, bottom: "6.4rem", width: p.w, animationDelay: p.tunda }}>
          {p.jenis === "bulat" ? <Bulat /> : <Pinus />}
        </div>
      ))}
    </div>
  );
}