// Letakkan di: components/Enggang.tsx
// Burung enggang khas Kalimantan (sama dengan yang di halaman Menu), dibuat bisa dipakai di mana saja

export default function Enggang({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 115" className={className} aria-hidden="true">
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
}