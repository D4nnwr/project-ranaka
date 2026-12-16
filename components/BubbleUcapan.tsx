import type { ReactNode } from "react";

// Daun menjuntai. Batang tepat di tengah gambar, jadi menempel pas di tepi bubble
const DaunJuntai = ({ kiri }: { kiri: boolean }) => (
  <svg
    viewBox="0 0 56 64"
    aria-hidden="true"
    className={`ayun-bubble pointer-events-none absolute -top-3 h-12 w-10 sm:h-16 sm:w-14 ${
      kiri ? "-left-5 sm:-left-7" : "-right-5 sm:-right-7"
    }`}
  >
    <g transform={kiri ? "translate(56 0) scale(-1 1)" : undefined}>
      <path d="M28 0C26 14 32 26 28 42" fill="none" stroke="#1f7a3a" strokeWidth="2.5" strokeLinecap="round" />
      {/* daun kiri */}
      <path d="M28 14C12 10 4 20 6 32C20 32 28 26 28 14Z" fill="#2f9a45" />
      <path d="M27 15C18 18 12 24 8 31" fill="none" stroke="#7bd36a" strokeWidth="1.5" strokeLinecap="round" />
      {/* daun kanan */}
      <path d="M29 28C44 26 52 36 48 50C36 50 28 42 29 28Z" fill="#1f7a3a" />
      <path d="M30 29C38 33 44 40 47 49" fill="none" stroke="#4cb85a" strokeWidth="1.5" strokeLinecap="round" />
      {/* daun ujung */}
      <path d="M28 40C22 44 22 54 28 60C34 54 34 44 28 40Z" fill="#27853f" />
    </g>
  </svg>
);

export default function BubbleUcapan({
  nama,
  sisi = "kanan",
  className = "",
  children,
}: {
  nama?: string;
  sisi?: "kanan" | "kiri"; // sisi tempat daun menjuntai
  className?: string;
  children: ReactNode;
}) {
  const kiri = sisi === "kiri";
  // Ruang kosong di sisi daun, supaya daun tidak pernah menutupi teks
  const samping = kiri
    ? "pb-3 pr-3 pl-6 sm:pb-4 sm:pr-4 sm:pl-9"
    : "pb-3 pl-3 pr-6 sm:pb-4 sm:pl-4 sm:pr-9";
  const atas = nama ? "pt-6 sm:pt-7" : "pt-3 sm:pt-4";

  return (
    <div
      className={`relative max-w-[92vw] rounded-2xl bg-white text-sm leading-relaxed text-gray-900 shadow-xl sm:max-w-md sm:text-base lg:max-w-lg lg:text-lg ${atas} ${samping} ${className}`}
    >
      {nama && (
        <span className="absolute -top-3 left-3 flex max-w-[9rem] items-center gap-1.5 rounded-lg border-2 border-amber-950 bg-gradient-to-b from-amber-600 to-amber-800 px-2 py-0.5 text-xs font-black text-lime-200 shadow-md [text-shadow:0_1px_0_#14532d] sm:left-4 sm:max-w-[11rem] sm:px-2.5 sm:text-sm">
          <i aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-amber-950/70" />
          <span className="truncate">{nama}</span>
          <i aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-amber-950/70" />
        </span>
      )}

      <DaunJuntai kiri={kiri} />

      {/* Scroll hanya di sini, jadi daun dan label nama tidak ikut terpotong */}
      <div className="max-h-[36dvh] overflow-y-auto overscroll-contain sm:max-h-[50dvh]">
        {children}
      </div>

      <style>{`
        @keyframes ayunBubble { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(6deg); } }
        .ayun-bubble { animation: ayunBubble 4.5s ease-in-out infinite; transform-origin: 50% 0; }
        @media (prefers-reduced-motion: reduce) { .ayun-bubble { animation: none; } }
      `}</style>
    </div>
  );
}