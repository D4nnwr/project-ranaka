"use client";
import { useEffect, useRef, useState } from "react";

// Daftar lagu. Mau nambah? Taruh mp3 di public/musik, lalu tambah satu baris di sini
const LAGU = [
  { judul: "Tanah Airku", pencipta: "Ibu Soed", file: "/musik/tanah-airku.mp3" },
  { judul: "Ibu Kita Kartini", pencipta: "W.R. Supratman", file: "/musik/ibu-kita-kartini.mp3" },
  { judul: "Indonesia Pusaka", pencipta: "Ismail Marzuki", file: "/musik/indonesia-pusaka.mp3" },
];

const VOLUME_AWAL = 0.4;

function Saklar({ nyala, onUbah, label }: { nyala: boolean; onUbah: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={nyala}
      aria-label={label}
      onClick={onUbah}
      className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-amber-950 transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-white ${
        nyala ? "bg-lime-400" : "bg-black/40"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          nyala ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function MusikLatar() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const wadahRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef(VOLUME_AWAL);
  const efekRef = useRef(true);

  const [nomor, setNomor] = useState(0); // lagu yang sedang dipilih
  const [nyala, setNyala] = useState(false); // musik sedang bunyi
  const [volume, setVolume] = useState(VOLUME_AWAL);
  const [efek, setEfek] = useState(true); // suara klik dan ketikan
  const [buka, setBuka] = useState(false); // menu pengaturan

  // Browser memblokir suara otomatis, jadi musik baru jalan setelah klik atau tap pertama
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = volumeRef.current;
    const mulai = (e: PointerEvent) => {
      window.removeEventListener("pointerdown", mulai);
      // Kalau tap pertamanya di saklar Musik, biar saklar itu yang memutar
      if ((e.target as Element | null)?.closest('[aria-label="Musik"]')) return;
      a.play().catch((err) => console.error("Musik gagal:", err));
    };
    window.addEventListener("pointerdown", mulai);
    return () => window.removeEventListener("pointerdown", mulai);
  }, []);

  // Suara "pop" imut setiap kali tombol ditekan
  useEffect(() => {
    function pop() {
      if (!ctxRef.current) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctxRef.current = new Ctor();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const t = ctx.currentTime;
      const dasar = 560 + Math.random() * 90; // sedikit variasi nada supaya tidak membosankan

      // Dua nada pendek yang naik: "pip-pop"
      [
        { f: dasar, mulai: 0 },
        { f: dasar * 1.5, mulai: 0.07 },
      ].forEach(({ f, mulai }) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t + mulai);
        o.frequency.exponentialRampToValueAtTime(f * 1.25, t + mulai + 0.08);
        g.gain.setValueAtTime(0.0001, t + mulai);
        g.gain.exponentialRampToValueAtTime(0.18, t + mulai + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + mulai + 0.15);
        o.connect(g).connect(ctx.destination);
        o.start(t + mulai);
        o.stop(t + mulai + 0.16);
      });
    }

    function klik(e: PointerEvent) {
      const el = (e.target as Element | null)?.closest<HTMLElement>("button, [role='button']");
      if (!el || !efekRef.current) return;
      if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return;
      pop();
    }

    // capture: true supaya tetap jalan walau tombolnya menghentikan event lain
    document.addEventListener("pointerdown", klik, true);
    return () => document.removeEventListener("pointerdown", klik, true);
  }, []);

  // Tutup menu pengaturan saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!buka) return;
    const luar = (e: PointerEvent) => {
      if (!wadahRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  // Pindah lagu. Angka di luar daftar akan berputar ke ujung satunya
  function pilih(i: number) {
    const a = audioRef.current;
    if (!a) return;
    const baru = (i + LAGU.length) % LAGU.length;
    setNomor(baru);
    a.src = LAGU[baru].file;
    a.play().catch((e) => console.error("Musik gagal:", e));
  }

  function toggleMusik() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.volume = volumeRef.current;
      a.play().catch((e) => console.error("Musik gagal:", e));
    } else {
      a.pause();
    }
  }

  function ubahVolume(v: number) {
    volumeRef.current = v;
    setVolume(v);
    const a = audioRef.current;
    if (a) a.volume = v;
  }

  function toggleEfek() {
    const baru = !efek;
    efekRef.current = baru;
    setEfek(baru);
    // Dibaca oleh TeksKetik supaya suara ketikan ikut diam
    if (baru) delete document.documentElement.dataset.bisu;
    else document.documentElement.dataset.bisu = "1";
  }

  const tombolPanah =
    "shrink-0 rounded-lg px-1.5 py-1 text-2xl font-black leading-none hover:bg-white/15 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white";

  return (
    <>
      <audio
        ref={audioRef}
        src={LAGU[0].file}
        preload="auto"
        onPlay={() => setNyala(true)}
        onPause={() => setNyala(false)}
        onEnded={() => pilih(nomor + 1)}
      />

      <div ref={wadahRef} className="fixed right-3 top-3 z-[60]">
        <button
          type="button"
          onClick={() => setBuka((b) => !b)}
          aria-label="Pengaturan"
          aria-expanded={buka}
          aria-haspopup="dialog"
          className="rounded-full border-b-4 border-green-950 bg-green-800 p-2 shadow-xl transition hover:scale-105 hover:bg-green-700 active:translate-y-0.5 active:border-b-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 drop-shadow" aria-hidden="true">
            <g fill="#fde047" stroke="#ffffff" strokeWidth="1.3" strokeLinejoin="round">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
                <rect key={r} x="10" y="2.2" width="4" height="6" rx="1" transform={`rotate(${r} 12 12)`} />
              ))}
              <circle cx="12" cy="12" r="6.8" />
            </g>
            <circle cx="12" cy="12" r="2.7" fill="#14532d" />
          </svg>
        </button>

        {buka && (
          <div
            role="dialog"
            aria-label="Pengaturan suara"
            className="muncul absolute right-0 top-full mt-2 max-h-[calc(100dvh-5rem)] w-72 overflow-y-auto rounded-2xl border-4 border-amber-900 bg-gradient-to-b from-amber-600 to-amber-800 p-4 text-white shadow-2xl"
          >
            <h2 className="mb-3 text-center text-lg font-black uppercase text-lime-200 [text-shadow:0_2px_0_#14532d]">
              Pengaturan
            </h2>

            <div className="flex items-center justify-between gap-3">
              <span className="font-bold">Musik</span>
              <Saklar nyala={nyala} onUbah={toggleMusik} label="Musik" />
            </div>

            {/* kotak pemutar lagu */}
            <div className="mt-3 flex items-center gap-1 rounded-2xl bg-black/60 p-2">
              <button type="button" onClick={() => pilih(nomor - 1)} aria-label="Lagu sebelumnya" className={tombolPanah}>
                ‹
              </button>
              <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
                <path d="M9 17.5V5l11-2.5V15" fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="6" cy="17.5" r="3" fill="#fde047" />
                <circle cx="17" cy="15" r="3" fill="#fde047" />
              </svg>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black leading-tight">{LAGU[nomor].judul}</p>
                <p className="text-xs opacity-80">
                  {nyala ? `Pencipta: ${LAGU[nomor].pencipta}` : "Musik dimatikan"}
                </p>
                <div className="mt-1 flex gap-1" aria-hidden="true">
                  {LAGU.map((l, i) => (
                    <span key={l.file} className={`h-1.5 w-1.5 rounded-sm ${i === nomor ? "bg-white" : "bg-white/40"}`} />
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => pilih(nomor + 1)} aria-label="Lagu berikutnya" className={tombolPanah}>
                ›
              </button>
            </div>

            <label className="mt-3 block text-sm font-bold">
              Volume musik: {Math.round(volume * 100)}%
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => ubahVolume(Number(e.target.value) / 100)}
                className="mt-1 w-full accent-lime-400"
              />
            </label>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="font-bold leading-tight">
                Efek suara
                <small className="block font-normal opacity-80">klik dan ketikan</small>
              </span>
              <Saklar nyala={efek} onUbah={toggleEfek} label="Efek suara" />
            </div>
          </div>
        )}
      </div>
    </>
  );
}