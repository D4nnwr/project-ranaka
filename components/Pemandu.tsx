export default function Pemandu({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 180" className={className} role="img" aria-label="Pemandu wisata">
      {/* kaki dan sepatu */}
      <path d="M50 135 L48 168 M70 135 L72 168" stroke="#57534e" strokeWidth="13" strokeLinecap="round" />
      <path d="M40 172 h13 M68 172 h13" stroke="#292524" strokeWidth="9" strokeLinecap="round" />
      {/* lengan */}
      <path d="M42 90 L24 118 M78 90 L101 68" stroke="#d6a77a" strokeWidth="10" strokeLinecap="round" />
      {/* kemeja dan rompi */}
      <rect x="38" y="80" width="44" height="60" rx="10" fill="#fef3c7" />
      <path d="M38 88 Q40 80 52 80 L56 140 L38 140 Z M82 88 Q80 80 68 80 L64 140 L82 140 Z" fill="#166534" />
      <path d="M52 80 L60 98 L68 80 Z" fill="#dc2626" />
      <rect x="42" y="112" width="11" height="10" rx="2" fill="#facc15" />
      {/* peta */}
      <path d="M8 110 l11 -4 11 4 11 -4 v24 l-11 4 -11 -4 -11 4 Z" fill="#fde68a" stroke="#92400e" strokeWidth="2" />
      {/* kepala */}
      <circle cx="60" cy="52" r="27" fill="#d6a77a" />
      <circle cx="50" cy="55" r="3" fill="#1c1917" />
      <circle cx="70" cy="55" r="3" fill="#1c1917" />
      <path d="M49 66 Q60 76 71 66" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* topi lapangan */}
      <path d="M36 38 Q40 8 60 10 Q80 8 84 38 Z" fill="#a16207" />
      <ellipse cx="60" cy="38" rx="42" ry="7" fill="#854d0e" />
      <rect x="37" y="28" width="46" height="6" fill="#facc15" />
    </svg>
  );
}