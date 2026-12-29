"use client";
import Derawan3D from "./Derawan3D";
import LabuanCermin3D from "./LabuanCermin3D";
import Karst3D from "./Karst3D";
import Kutai3D from "./Kutai3D";
import Pampang3D from "./Pampang3D";
import Museum3D from "./Museum3D";
import Bangkirai3D from "./Bangkirai3D";
import { useEffect, useMemo, useState } from "react";
import Pion, { type Karakter } from "./Pion";
import Pemandu from "./Pemandu";
import Peta, { type Titik } from "./Peta";
import { destinasi } from "../data/destinasi";
import { budaya } from "../data/budaya";
import Beranda from "./Beranda";
import Menu from "./Menu";
import Apersepsi from "./Apersepsi";
import Kuis from "./Kuis";
import FotoBudaya from "./FotoBudaya";
import LatarDayak from "./LatarDayak";
import LatarTamat from "./LatarTamat";
import TeksKetik from "./TeksKetik";
import BubbleUcapan from "./BubbleUcapan";

type Babak = "awal" | "menu" | "apersepsi" | "kuis" | "pulau" | "kaltim" | "budaya" | "wisata" | "tamat";

const fokus = "focus-visible:outline focus-visible:outline-4 focus-visible:outline-white";
const dasar = `rounded-2xl border-green-950 bg-green-800 font-black text-white shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${fokus}`;
// Responsif: kecil di HP, besar di layar >= sm (640px)
const tombol = `${dasar} border-b-4 px-3 py-1.5 text-sm active:border-b-2 sm:border-b-8 sm:px-6 sm:py-3 sm:text-base sm:active:border-b-4`;
const tombolKecil = `${dasar} border-b-4 px-3 py-1 text-xs active:border-b-2 sm:text-sm`;

// Ikon SVG: isi kuning, garis tepi putih, detail hijau tua
const ik = "inline-block h-4 w-4 align-middle drop-shadow sm:h-6 sm:w-6";

const Segitiga = ({ kiri = false }: { kiri?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`${ik} ${kiri ? "mr-1.5 -scale-x-100 sm:mr-2" : "ml-1.5 sm:ml-2"}`} aria-hidden="true">
    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Rumah = ({ kelas = ik }: { kelas?: string }) => (
  <svg viewBox="0 0 24 24" className={`${kelas} mr-1.5 sm:mr-2`} aria-hidden="true">
    <path d="M3.5 11.2L12 3.8l8.5 7.4a.8.8 0 0 1-.5 1.4H18v6.4a1 1 0 0 1-1 1h-3.2v-4.6h-3.6v4.6H7a1 1 0 0 1-1-1v-6.4H4a.8.8 0 0 1-.5-1.4z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Bendera = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-1.5 sm:ml-2`} aria-hidden="true">
    <path d="M6 3.5v17" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M6.8 4.5h11.2l-2.6 4 2.6 4H6.8z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const Target = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-1.5 sm:ml-2`} aria-hidden="true">
    <circle cx="11" cy="13" r="9" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <circle cx="11" cy="13" r="5.5" fill="none" stroke="#14532d" strokeWidth="1.8" />
    <circle cx="11" cy="13" r="2" fill="#14532d" />
    <path d="M11 13L20 4M16.5 3.8h3.7v3.7" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Globe = () => (
  <svg viewBox="0 0 24 24" className={`${ik} mr-1.5 sm:mr-2`} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <ellipse cx="12" cy="12" rx="4.2" ry="10" fill="none" stroke="#14532d" strokeWidth="1.6" />
    <path d="M2.5 12h19M4 7.5h16M4 16.5h16" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Silang = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-1.5 sm:ml-2`} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const Centang = () => (
  <svg viewBox="0 0 24 24" className={`${ik} ml-1.5 sm:ml-2`} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Piala = () => (
  <svg viewBox="0 0 24 24" className="h-16 w-16 animate-bounce drop-shadow-xl sm:h-24 sm:w-24" aria-hidden="true">
    <path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M7 5.5H4.5v1.8A3 3 0 0 0 7.5 10.3M17 5.5h2.5v1.8a3 3 0 0 1-3 3" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 14v3.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <rect x="8" y="17.2" width="8" height="3" rx="1" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
    <path d="M10 6.5v3" fill="none" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

// Titik label perkiraan
const provinsi: Titik[] = [
  { id: "kalbar", nama: "Kalimantan Barat", koordinat: [110.8, 0] },
  { id: "kalteng", nama: "Kalimantan Tengah", koordinat: [113.4, -1.6] },
  { id: "kalsel", nama: "Kalimantan Selatan", koordinat: [115.3, -3] },
  { id: "kaltim", nama: "Kalimantan Timur", koordinat: [116.5, 0.4] },
  { id: "kaltara", nama: "Kalimantan Utara", koordinat: [116.2, 3] },
];
const PULAU: Titik[] = [{ id: "pulau", nama: "Klik Pulau Kalimantan", koordinat: [114, 0] }];
const PUSAT_PULAU: [number, number] = [114, 0.3];
const PUSAT_KALTIM: [number, number] = [116.7, 0.6];

export default function Petualangan() {
  const [babak, setBabak] = useState<Babak>("awal");
  const [nama, setNama] = useState("");
  const [jenis, setJenis] = useState<Karakter>("cewek");
  const [pulauDipilih, setPulauDipilih] = useState(false);
  const [prov, setProv] = useState("");
  const [kartu, setKartu] = useState(0);
  const [stop, setStop] = useState(0);
  const [buka360, setBuka360] = useState(false);
  const [buka3D, setBuka3D] = useState(false);   //nyoba ajah
  const [konfirmasi, setKonfirmasi] = useState(false);

  const d = destinasi[stop];
  const titik = useMemo<Titik[]>(() => {
    if (babak === "pulau") return pulauDipilih ? provinsi : PULAU;
    if (babak === "wisata") return [destinasi[stop]];
    if (babak === "kaltim") return destinasi;
    return [];
  }, [babak, pulauDipilih, stop]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("ganti-lagu", { detail: babak === "awal" ? "judul" : "utama" })
    );
  }, [babak]);

  function pilihTitik(id: string) {
    if (id === "pulau") setPulauDipilih(true);
    else if (babak === "pulau") setProv(id);
  }

  const ucapan: Record<Babak, string> = {
    awal: "",
    menu: "",
    apersepsi: "",
    kuis: "",
    pulau: !pulauDipilih
      ? "Wah, itu Pulau Kalimantan! Klik penandanya, yuk."
      : prov === "kaltim"
        ? "Yeay, itu Kalimantan Timur! Tekan Lanjut."
        : prov
          ? "Hmm, itu provinsi lain. Hari ini kita ke Kalimantan Timur, ya!"
          : "Ada lima provinsi. Yang mana ya Kalimantan Timur?",
    kaltim: "Akhirnya sampai di Kalimantan Timur! Banyak tempat seru yang akan kita datangi.",
    budaya: budaya[kartu].teks,
    wisata: d.deskripsi,
    tamat: `Petualangan selesai! Terima kasih sudah jalan-jalan bareng ${nama}.`,
  };

  if (babak === "awal") {
    return <Beranda nama={nama} setNama={setNama} jenis={jenis} setJenis={setJenis} onMulai={() => setBabak("menu")} />;
  }

  function keMateri() {
    setPulauDipilih(false); setProv(""); setKartu(0); setStop(0); setBabak("pulau");
  }
  if (babak === "menu") {
    return <Menu nama={nama} jenis={jenis} onBeranda={() => setBabak("awal")} onPilih={(p) => (p === "materi" ? keMateri() : setBabak(p))} />;
  }
  if (babak === "apersepsi") return <Apersepsi nama={nama} jenis={jenis} onMenu={() => setBabak("menu")} onMateri={keMateri} />;
  if (babak === "kuis") return <Kuis nama={nama} jenis={jenis} onMenu={() => setBabak("menu")} />;

  function kembali() {
    if (babak === "pulau") setBabak("menu");
    else if (babak === "kaltim") setBabak("pulau");
    else if (babak === "budaya") kartu > 0 ? setKartu(kartu - 1) : setBabak("kaltim");
    else if (babak === "wisata") stop > 0 ? setStop(stop - 1) : setBabak("budaya");
    else setBabak("wisata");
  }

  const urutan: Babak[] = ["pulau", "kaltim", "budaya", "wisata", "tamat"];
  const judul = ["Pilih Pulau", "Kalimantan Timur", "Budaya", "Wisata", "Selesai"];
  const langkah = urutan.indexOf(babak);

  const pakaiPeta = babak !== "budaya" && babak !== "tamat";

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/* Peta tetap terpasang agar kamera terbang mulus */}
      <div className={pakaiPeta ? "absolute inset-0" : "invisible absolute inset-0"}>
        <Peta
          pusat={babak === "wisata" ? d.koordinat : babak === "pulau" ? PUSAT_PULAU : PUSAT_KALTIM}
          zoom={babak === "wisata" ? 14 : babak === "pulau" ? 4.8 : 6.2}
          miring={babak === "wisata" ? 65 : babak === "kaltim" ? 40 : 0}
          titik={titik}
          onPilih={pilihTitik}
        />
      </div>

      {babak === "budaya" && (
        <section className="absolute inset-0 isolate flex flex-col items-center overflow-auto bg-gradient-to-b from-amber-700 to-emerald-950 p-4 pb-64 pt-24 text-center sm:p-6 sm:pb-56 sm:pt-6">
          <LatarDayak />
          <p className="text-xs sm:text-sm">Budaya {kartu + 1} dari {budaya.length}</p>
          <h2 className="text-xl font-black sm:text-3xl">{budaya[kartu].judul}</h2>
          <FotoBudaya key={budaya[kartu].id} b={budaya[kartu]} />
        </section>
      )}

      {babak === "tamat" && (
        <section className="absolute inset-0 isolate flex flex-col items-center justify-center gap-3 overflow-hidden p-4 pb-56 text-center sm:gap-4 sm:p-6 sm:pb-6">
          <LatarTamat />
          <Piala />
          <h2 className="text-3xl font-black [text-shadow:0_3px_0_#3b0764] sm:text-4xl">Petualangan Selesai!</h2>
          <p className="font-semibold [text-shadow:0_2px_0_#3b0764]">Sampai Jumpa, Penjelajah!</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:gap-3">
            <button className={tombol} onClick={kembali}>
              <Segitiga kiri />
              Kembali
            </button>
            <button className={tombol} onClick={() => setBabak("kuis")}>
              Lanjut Kuis
              <Target />
            </button>
          </div>
        </section>
      )}

      {babak === "wisata" && (
        <div className="absolute right-3 top-28 max-w-[70vw] rounded-2xl bg-amber-900/90 p-3 sm:top-16 sm:max-w-xs sm:p-4">
          <small>Wisata {stop + 1} dari {destinasi.length} · {d.daerah}</small>
          <h2 className="my-1 text-base font-bold sm:text-xl">{d.nama}</h2>
          <button className={`${tombol} mt-2 w-full`} onClick={() => setBuka360(true)}>
            <Globe />
            Lihat foto 360°
          </button>
              {(["derawan", "labuan-cermin", "karst"].includes(d.id) || ["Taman Nasional Kutai", "Desa Budaya Pampang", "Museum Mulawarman", "Bukit Bangkirai"].includes(d.nama)) && (
            <button className={`${tombol} mt-2 w-full`} onClick={() => setBuka3D(true)}>
              Jelajah 3D
            </button>
          )}
        </div>
      )}

      {/* IMK: status posisi dan jalan pulang selalu terlihat */}
      <nav aria-label="Progres petualangan" className="absolute left-2 top-2 z-10 w-44 rounded-2xl bg-amber-900/90 p-2.5 sm:left-3 sm:top-3 sm:w-56 sm:p-3">
        <p className="text-xs font-bold sm:text-sm">Tahap {langkah + 1}/5: {judul[langkah]}</p>
        <div className="my-2 h-2 rounded-full bg-white/20">
          <div className="h-2 rounded-full bg-lime-400 transition-all" style={{ width: `${((langkah + 1) / 5) * 100}%` }} />
        </div>
        <button className={tombolKecil} onClick={() => setKonfirmasi(true)}>
          <Rumah kelas="inline-block h-4 w-4 align-middle drop-shadow sm:h-5 sm:w-5" />
          Menu
        </button>
      </nav>

      {/* Pemandu dan tombol navigasi (karakter pemain) */}
      {babak !== "tamat" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-end gap-1 px-2 sm:bottom-8 sm:gap-2 sm:px-3">
          <Pion jenis={jenis} className="melayang h-24 w-16 shrink-0 drop-shadow-xl sm:h-48 sm:w-32" />
          <BubbleUcapan nama={nama} className="pointer-events-auto mb-3 mr-5 min-w-0 flex-1 rounded-bl-none sm:mb-6 sm:mr-7 sm:flex-none">
            <p className="text-sm sm:text-base"><TeksKetik key={ucapan[babak]} teks={ucapan[babak]} /></p>
            <div className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
              <button className={tombol} onClick={kembali}>
                <Segitiga kiri />
                Kembali
              </button>
              {babak === "pulau" && (
                <button className={tombol} disabled={prov !== "kaltim"} onClick={() => setBabak("kaltim")}>
                  Lanjut
                  <Segitiga />
                </button>
              )}
              {babak === "kaltim" && (
                <button className={tombol} onClick={() => setBabak("budaya")}>
                  Kenalan sama budayanya
                  <Segitiga />
                </button>
              )}
              {babak === "budaya" && (
                <button className={tombol} onClick={() => (kartu < budaya.length - 1 ? setKartu(kartu + 1) : setBabak("wisata"))}>
                  {kartu < budaya.length - 1 ? "Lanjut" : "Jalan-jalan"}
                  <Segitiga />
                </button>
              )}
              {babak === "wisata" && (
                <button className={tombol} onClick={() => (stop < destinasi.length - 1 ? setStop(stop + 1) : setBabak("tamat"))}>
                  {stop < destinasi.length - 1 ? "Lanjut" : "Selesai"}
                  {stop < destinasi.length - 1 ? <Segitiga /> : <Bendera />}
                </button>
              )}
            </div>
          </BubbleUcapan>
        </div>
      )}

      {/* Layar akhir: pemandu di kiri bawah, posisi sama seperti layar lainnya */}
      {babak === "tamat" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-end gap-1 px-2 sm:bottom-8 sm:gap-2 sm:px-3">
          <Pemandu className="melayang h-24 w-16 shrink-0 drop-shadow-xl sm:h-48 sm:w-32" />
          <BubbleUcapan nama="Pemandu" className="pointer-events-auto mb-3 mr-5 min-w-0 flex-1 rounded-bl-none sm:mb-6 sm:mr-7 sm:flex-none">
            <p className="text-sm sm:text-base"><TeksKetik key={ucapan.tamat} teks={ucapan.tamat} /></p>
          </BubbleUcapan>
        </div>
      )}

      {konfirmasi && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-konfirmasi"
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onKeyDown={(e) => { if (e.key === "Escape") setKonfirmasi(false); }}
        >
          <div className="muncul w-full max-w-sm rounded-3xl border-4 border-amber-900 bg-gradient-to-b from-amber-600 to-amber-800 p-4 text-center shadow-2xl sm:border-8 sm:p-6">
            <Rumah kelas="mx-auto mb-2 !mr-0 block h-10 w-10 drop-shadow sm:h-14 sm:w-14" />
            <h2 id="judul-konfirmasi" className="text-xl font-black uppercase text-lime-200 [text-shadow:0_3px_0_#14532d] sm:text-2xl">Kembali ke menu?</h2>
            <p className="mt-2 text-sm font-semibold">Progres materi akan diulang dari awal.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:mt-5 sm:gap-3">
              <button autoFocus className={tombol} onClick={() => setKonfirmasi(false)}>
                Batal
                <Silang />
              </button>
              <button className={tombol} onClick={() => { setKonfirmasi(false); setBabak("menu"); }}>
                Ya, ke Menu
                <Centang />
              </button>
            </div>
          </div>
        </div>
      )}
            {buka3D && (
  <div className="absolute inset-0 z-50 flex flex-col gap-2 bg-black p-2 sm:p-3">
    <button className={`${tombol} mr-14 self-end sm:mr-16`} onClick={() => setBuka3D(false)}>
      Tutup
      <Silang />
    </button>
    {d.nama === "Taman Nasional Kutai" ? (
      <Kutai3D jenis={jenis} />
    ) : d.nama === "Desa Budaya Pampang" ? (
      <Pampang3D jenis={jenis} />
    ) : d.nama === "Museum Mulawarman" ? (
      <Museum3D jenis={jenis} />
    ) : d.nama === "Bukit Bangkirai" ? (
      <Bangkirai3D jenis={jenis} />
    ) : d.id === "derawan" ? (
      <Derawan3D jenis={jenis} />
    ) : d.id === "karst" ? (
      <Karst3D jenis={jenis} />
    ) : (
      <LabuanCermin3D jenis={jenis} />
    )}
  </div>
)}
      {buka360 && (
        <div className="absolute inset-0 z-50 flex flex-col gap-2 bg-black p-2 sm:p-3">
          <button className={`${tombol} mr-14 self-end sm:mr-16`} onClick={() => setBuka360(false)}>
            Tutup
            <Silang />
          </button>
          <iframe src={d.embed360} title={d.nama} allowFullScreen className="w-full flex-1 rounded-xl border-0" />
        </div>
      )}
    </main>
  );
}