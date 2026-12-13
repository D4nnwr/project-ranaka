"use client";
// Letakkan di: components/FaktaKalimantan.tsx
// Kartu "Tahukah kamu?" yang berganti fakta setiap beberapa detik

import { useEffect, useState } from "react";

// Tambah atau ubah fakta di sini. Usahakan singkat, maksimal dua baris
const FAKTA = [
  "Lamin adalah rumah panjang khas Dayak yang dihuni banyak keluarga.",
  "Sape adalah alat musik petik khas suku Dayak.",
  "Kepulauan Derawan terkenal dengan penyu dan keindahan lautnya.",
  "Air Danau Labuan Cermin berlapis: tawar di atas, asin di bawah.",
  "Museum Mulawarman berada di Tenggarong, bekas pusat Kesultanan Kutai.",
  "Burung enggang dihormati dalam budaya Dayak dan sering muncul di ukiran.",
  "Ibu Kota Nusantara (IKN) dibangun di Kalimantan Timur.",
];

export default function FaktaKalimantan() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % FAKTA.length), 7000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <aside
      aria-label="Tahukah kamu"
      className="mt-2 w-72 max-w-full rounded-2xl border-4 border-amber-900 bg-amber-50/95 px-4 py-2 text-center text-sm text-gray-900 shadow-xl sm:w-80"
    >
      <b className="mb-0.5 block text-xs font-black uppercase tracking-wide text-orange-600">Tahukah kamu?</b>
      <p key={i} className="fakta-masuk flex min-h-[2.75rem] items-center justify-center leading-snug">
        {FAKTA[i]}
      </p>

      <style>{`
        @keyframes faktaMasuk { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .fakta-masuk { animation: faktaMasuk 0.5s ease-out; }
        @media (prefers-reduced-motion: reduce) { .fakta-masuk { animation: none; } }
      `}</style>
    </aside>
  );
}