const tahap = [
  { ikon: "👤", nama: "Karakter" },
  { ikon: "💡", nama: "Apersepsi" },
  { ikon: "📖", nama: "Materi" },
  { ikon: "🎯", nama: "Kuis" },
];

export default function Jejak({ aktif = 0 }: { aktif?: number }) {
  return (
    <ol aria-label="Tahapan petualangan" className="muncul absolute left-1/2 top-8 hidden w-[36rem] max-w-[80%] -translate-x-1/2 justify-between sm:flex">
      <li aria-hidden="true" className="absolute left-10 right-10 top-8 border-t-4 border-dashed border-amber-800" />
      {tahap.map((t, i) => (
        <li key={t.nama} aria-current={i === aktif ? "step" : undefined} className="relative flex w-24 flex-col items-center gap-2">
          <span className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-3xl shadow-xl ${i === aktif ? "melayang border-yellow-300 bg-orange-500" : "border-amber-900 bg-amber-100"}`}>
            {t.ikon}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-black text-white ${i === aktif ? "bg-orange-600" : "bg-green-900"}`}>
            {t.nama}
          </span>
        </li>
      ))}
    </ol>
  );
}