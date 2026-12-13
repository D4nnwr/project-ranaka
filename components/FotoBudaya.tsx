"use client";
import { useState } from "react";
import type { budaya } from "../data/budaya";

// Pita zigzag merah-kuning bergaya tumpal Dayak untuk bingkai foto
const pita = {
  backgroundColor: "#1a0b05",
  backgroundImage:
    "linear-gradient(135deg, #f4c542 25%, transparent 25%), linear-gradient(225deg, #f4c542 25%, transparent 25%), linear-gradient(315deg, #c1272d 25%, transparent 25%), linear-gradient(45deg, #c1272d 25%, transparent 25%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "-8px 0, -8px 0, 0 0, 0 0",
} as const;

// Urutan: foto sendiri (public/foto/<id>.jpg), lalu Wikimedia Commons, lalu emoji.
export default function FotoBudaya({ b }: { b: (typeof budaya)[number] }) {
  const commons = b.file ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(b.file)}?width=1000` : "";
  const daftar = [`/foto/${b.id}.jpg`, commons].filter(Boolean);
  const [i, setI] = useState(0);
  return (
    <figure className="muncul my-3 w-full max-w-xl">
      <div className="mx-auto w-fit overflow-hidden rounded-2xl bg-[#1a0b05] p-2 shadow-2xl ring-4 ring-[#c1272d]">
        <div className="h-4 rounded-t-lg" style={pita} />
        <div className="flex min-h-56 min-w-72 items-center justify-center overflow-hidden border-4 border-[#f4c542] bg-white/15 text-8xl">
          {i < daftar.length ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={daftar[i]} alt={b.judul} onError={() => setI(i + 1)} className="max-h-[28dvh] w-auto max-w-full" />
          ) : (
            b.ikon
          )}
        </div>
        <div className="h-4 rounded-b-lg" style={pita} />
      </div>
      {i < daftar.length && daftar[i] === commons && (
        <figcaption className="mt-1 text-xs">
          <a className="underline" target="_blank" rel="noreferrer" href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(b.file.replace(/ /g, "_"))}`}>
            Foto: {b.kredit || "lihat pembuat dan lisensi"}
          </a>
        </figcaption>
      )}
    </figure>
  );
}