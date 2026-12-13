export type Karakter = "cewek" | "cowok";

// Karakter kartun buatan sendiri, busananya terinspirasi pakaian adat Dayak (disederhanakan).
export default function Pion({ jenis, className = "" }: { jenis: Karakter; className?: string }) {
  const cewek = jenis === "cewek";
  return (
    <svg viewBox="0 0 120 180" className={className} role="img" aria-label={`Pemandu ${jenis}`}>
      {/* bulu hiasan kepala */}
      {[-30, 0, 30].map((s) => (
        <g key={s} transform={`rotate(${s} 60 52)`}>
          <ellipse cx="60" cy="14" rx="5" ry="15" fill="#fff" />
          <ellipse cx="60" cy="8" rx="5" ry="5" fill="#1f2937" />
        </g>
      ))}
      {cewek && <path d="M32 50 Q30 100 42 104 L78 104 Q90 100 88 50 Z" fill="#231815" />}
      <circle cx="60" cy="54" r="27" fill="#e8b48a" />
      <path d="M33 50 Q40 22 60 26 Q80 22 87 50 Z" fill="#231815" />
      <rect x="32" y="38" width="56" height="10" rx="4" fill="#facc15" />
      {[40, 50, 60, 70, 80].map((x) => <circle key={x} cx={x} cy="43" r="2.5" fill="#dc2626" />)}
      <circle cx="50" cy="57" r="3" fill="#231815" />
      <circle cx="70" cy="57" r="3" fill="#231815" />
      <path d="M50 68 Q60 76 70 68" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* lengan dan kaki */}
      <path d="M40 90 L20 122 M80 90 L100 70" stroke="#e8b48a" strokeWidth="10" strokeLinecap="round" />
      <path d="M50 140 L48 170 M70 140 L72 170" stroke="#e8b48a" strokeWidth="11" strokeLinecap="round" />
      {/* baju */}
      <path d="M40 82 L80 82 L84 122 L36 122 Z" fill="#111827" />
      <path d={cewek ? "M38 118 L82 118 L94 156 L26 156 Z" : "M38 118 L82 118 L78 148 L62 148 L60 134 L58 148 L42 148 Z"} fill="#111827" />
      <path d="M44 84 Q60 112 76 84" stroke="#facc15" strokeWidth="5" fill="none" />
      <path d="M60 96 q-9 8 0 16 q9 -8 0 -16" fill="#dc2626" stroke="#fff" strokeWidth="2" />
      <rect x="36" y="116" width="48" height="7" fill="#dc2626" />
      <path d={cewek ? "M31 144 q8 -9 15 0 t15 0 t15 0 t13 0" : "M43 138 q4 -7 9 0 M68 138 q4 -7 9 0"} stroke="#facc15" strokeWidth="3" fill="none" />
    </svg>
  );
}
