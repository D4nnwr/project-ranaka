import Pion, { type Karakter } from "./Pion";
import Pemandu from "./Pemandu";
import TeksKetik from "./TeksKetik";
import BubbleUcapan from "./BubbleUcapan";

const daun = ["left-[-2rem] top-[-1rem] rotate-45", "right-[-2rem] top-[-1rem] -rotate-45", "left-[-3rem] top-1/3 rotate-90", "right-[-3rem] top-1/3 -rotate-90"];

export const tombolHijau = "rounded-2xl border-b-8 border-green-800 bg-lime-500 font-black text-white shadow-xl transition hover:scale-105 active:translate-y-1 active:border-b-4 ...";
export const tombolHijauTua = "rounded-2xl border-b-8 border-green-950 bg-green-800 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 active:border-b-4";

export function Papan({ children }: { children: React.ReactNode }) {
  return <h1 className="muncul relative rounded-3xl border-8 border-amber-900 bg-amber-100 px-8 py-3 text-center text-3xl font-black uppercase text-orange-600 shadow-2xl sm:text-5xl">{children}</h1>;
}

// Secara bawaan yang tampil di kanan bawah adalah karakter pemain (Pion).
// Kirim `pemandu` untuk halaman yang dipandu Pemandu, misalnya <Hutan pemandu ...>.
// Kirim `nama` (nama pemain) supaya balon ucapan karakter pemain punya label nama.
export default function Hutan({ jenis, nama, ucapan, pemandu = false, children }: { jenis: Karakter; nama?: string; ucapan?: string; pemandu?: boolean; children: React.ReactNode }) {
  return (
    <main className="relative h-dvh overflow-hidden bg-gradient-to-b from-lime-100 via-lime-400 to-green-800">
      <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
        {daun.map((p) => <span key={p} className={`absolute ${p}`}><span className="goyang block text-[9rem]">🌿</span></span>)}
        <div className="absolute inset-x-0 top-2 flex justify-around">
          {Array.from({ length: 14 }, (_, i) => <span key={i} className="kelip h-3 w-3 rounded-full bg-yellow-200 shadow-[0_0_14px_6px_#fde047]" style={{ animationDelay: `${i * 0.2}s`, marginTop: `${(i % 3) * 8}px` }} />)}
        </div>
        <span className="terbang absolute left-0 top-24 text-4xl">🦋</span>
        <span className="terbang absolute left-0 top-1/2 text-3xl" style={{ animationDelay: "-7s" }}>🦋</span>
        <div className="absolute -bottom-32 -left-1/4 h-64 w-[150%] rounded-[50%] bg-green-600" />
      </div>
      <div className="relative flex h-full flex-col items-center gap-6 overflow-auto px-4 pb-24 pt-12 sm:px-56">{children}</div>
      <div className="pointer-events-none absolute bottom-3 right-3 hidden flex-col items-center sm:flex">
        {ucapan && (
          <BubbleUcapan key={ucapan} nama={pemandu ? "Pemandu" : nama} sisi="kiri" className="muncul mb-2 max-w-[15rem] text-sm">
            <TeksKetik teks={ucapan} />
          </BubbleUcapan>
        )}
        {pemandu ? (
          <Pemandu className="melayang h-64 w-44 drop-shadow-2xl" />
        ) : (
          <Pion jenis={jenis} className="melayang h-64 w-44 drop-shadow-2xl" />
        )}
      </div>
    </main>
  );
}