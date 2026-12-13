export default function Lamin({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 170" className={className} role="img" aria-label="Ilustrasi Rumah Lamin">
      {/* tiang */}
      {[34, 70, 106, 142, 178, 206].map((x) => <rect key={x} x={x} y="120" width="9" height="45" fill="#451a03" />)}
      {/* dinding dan lantai */}
      <rect x="25" y="72" width="198" height="52" fill="#92400e" />
      <rect x="18" y="120" width="212" height="9" fill="#451a03" />
      {/* atap */}
      <path d="M4 78 L42 28 L200 28 L236 78 Z" fill="#3f2a1d" />
      {/* hiasan ujung atap */}
      <path d="M42 28 q-22 -2 -20 -20 q4 12 16 8 M200 28 q22 -2 20 -20 q-4 12 -16 8 M121 28 v-18 m-14 8 q14 12 28 0" stroke="#fde68a" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* pintu dan jendela */}
      <rect x="107" y="86" width="30" height="36" fill="#1c0a00" />
      {[40, 70, 156, 188].map((x) => <rect key={x} x={x} y="82" width="18" height="18" fill="#fde047" />)}
      {/* ukiran motif */}
      <path d="M28 112 q8 -10 16 0 t16 0 t16 0 t16 0 t14 0 M140 112 q8 -10 16 0 t16 0 t16 0 t16 0 t14 0" stroke="#fff" strokeWidth="2.5" fill="none" />
      <rect x="25" y="72" width="198" height="6" fill="#dc2626" />
      {/* tangga */}
      <path d="M110 129 L100 165 M134 129 L144 165 M107 140 h30 M104 152 h36" stroke="#fbbf24" strokeWidth="3" />
    </svg>
  );
}