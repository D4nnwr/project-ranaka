"use client";
import { useEffect, useState } from "react";

let ctx: AudioContext | null = null;

function blip(huruf: string) {
  // Ikut diam kalau pemain mematikan suara lewat tombol speaker
  if (document.documentElement.dataset.bisu === "1") return;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") ctx.resume();

    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    // Nada sedikit berbeda untuk tiap huruf, jadi terdengar seperti "ngomong"
    o.frequency.setValueAtTime(480 + (huruf.charCodeAt(0) % 7) * 55, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.07);
  } catch {
    // Kalau audio tidak tersedia, teks tetap tampil tanpa suara
  }
}

export default function TeksKetik({ teks, kecepatan = 38 }: { teks: string; kecepatan?: number }) {
  const [jumlah, setJumlah] = useState(0);

  useEffect(() => {
    if (!teks) return;
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const id = window.setInterval(() => {
      i = kurangiGerak ? teks.length : i + 1;
      setJumlah(i);
      if (!kurangiGerak && teks[i - 1] !== " ") blip(teks[i - 1]);
      if (i >= teks.length) window.clearInterval(id);
    }, kecepatan);
    return () => window.clearInterval(id);
  }, [teks, kecepatan]);

  return (
    <>
      {/* Versi lengkap untuk pembaca layar */}
      <span className="sr-only">{teks}</span>
      {/* Versi animasi. Sisa teks disembunyikan tapi tetap memakan tempat, jadi bubble tidak melompat-lompat */}
      <span aria-hidden="true">
        {teks.slice(0, jumlah)}
        <span className="invisible">{teks.slice(jumlah)}</span>
      </span>
    </>
  );
}