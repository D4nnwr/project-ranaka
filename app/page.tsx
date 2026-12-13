"use client";
import dynamic from "next/dynamic";

const Petualangan = dynamic(() => import("../components/Petualangan"), {
  ssr: false,
  loading: () => <p className="p-6">Memuat petualangan...</p>,
});

export default function Home() {
  return <Petualangan />;
}
