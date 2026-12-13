// Latar bermotif ukiran Dayak: spiral sulur, tumpal (segitiga), dan hiasan sudut.
// Cara pakai: tambahkan kelas "isolate" ke elemen paling luar halaman,
// lalu taruh <LatarDayak /> sebagai anak pertamanya.

const kuning = "#f4c542";
const merah = "#c1272d";
const gelap = "#1a0b05";

// Spiral dari setengah lingkaran yang makin besar
const Spiral = () => (
  <path d="M62 58a6 6 0 0 1 12 0a14 14 0 0 1 -28 0a22 22 0 0 1 44 0a30 30 0 0 1 -60 0" fill="none" stroke={kuning} strokeWidth="4" strokeLinecap="round" />
);

// Hiasan sudut: dua spiral yang disambung sulur
const HiasanSudut = ({ kelas }: { kelas: string }) => (
  <svg viewBox="0 0 200 120" aria-hidden className={`absolute h-[7.2rem] w-48 opacity-30 ${kelas}`}>
    <g transform="translate(-10 -6)">
      <Spiral />
    </g>
    <g transform="translate(210 126) rotate(180)">
      <Spiral />
    </g>
    <path d="M80 52C100 52 100 74 120 74" fill="none" stroke={kuning} strokeWidth="4" strokeLinecap="round" />
    <path d="M100 14l8 8-8 8-8-8z" fill="none" stroke={kuning} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 90l8 8-8 8-8-8z" fill="none" stroke={kuning} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

// Pita tumpal di tepi atas dan bawah layar
const Tepi = ({ id, kelas }: { id: string; kelas: string }) => (
  <svg aria-hidden className={`absolute inset-x-0 h-8 w-full ${kelas}`}>
    <defs>
      <pattern id={`tumpal-${id}`} width="32" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 22L16 2L32 22Z" fill={merah} />
        <path d="M8 22L16 9L24 22Z" fill={kuning} />
        <path d="M13 22L16 16L19 22Z" fill={gelap} />
      </pattern>
    </defs>
    <rect width="100%" height="32" fill={gelap} />
    <g transform="translate(0 4)">
      <rect width="100%" height="22" fill={`url(#tumpal-${id})`} />
    </g>
    <rect y="27" width="100%" height="5" fill={kuning} />
  </svg>
);

export default function LatarDayak() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden">
      {/* Pola sulur berulang, samar di seluruh latar */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="dayak-sulur" width="180" height="180" patternUnits="userSpaceOnUse">
            <g opacity=".14" stroke={kuning} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <g transform="translate(0 20) scale(.9)">
                <Spiral />
              </g>
              <g transform="translate(180 160) rotate(180) scale(.9)">
                <Spiral />
              </g>
              <path d="M135 28l12 12-12 12-12-12z" strokeWidth="3" />
              <path d="M45 128l12 12-12 12-12-12z" strokeWidth="3" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dayak-sulur)" />
      </svg>

      <Tepi id="atas" kelas="top-0 rotate-180" />
      <Tepi id="bawah" kelas="bottom-0" />

      <HiasanSudut kelas="left-2 top-10" />
      <HiasanSudut kelas="right-2 top-10 -scale-x-100" />
      <HiasanSudut kelas="bottom-10 left-2 -scale-y-100" />
      <HiasanSudut kelas="bottom-10 right-2 rotate-180" />
    </div>
  );
}