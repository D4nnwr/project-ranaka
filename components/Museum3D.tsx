"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";
import { buatManusia } from "./manusia";

const TUR = [
  { nama: "Depan museum", kamera: [0, 13, 38], lihat: [0, 6, -6], teks: "Museum Mulawarman di Tenggarong dulunya istana Kesultanan Kutai Kartanegara, dibangun 1936–1937." },
  { nama: "Tangga & pilar", kamera: [13, 7, 11], lihat: [0, 5, -6], teks: "Tangga lebar menuju serambi berpilar putih." },
  { nama: "Ruang koleksi", kamera: [0, 6.4, -10], lihat: [0, 4, -20], teks: "Koleksinya antara lain singgasana, replika prasasti Yupa, gamelan, dan keramik kuno." },
  { nama: "Gerbang", kamera: [0, 8, 78], lihat: [0, 5.5, 57], teks: "Gerbang masuk Museum Mulawarman." },
  { nama: "Taman", kamera: [18, 11, 62], lihat: [0, 3, 34], teks: "Taman di depan museum dengan patung berwarna emas." },
];

// nama, teks, posisi benda, posisi kamera, radius penghalang
const DATA: [string, string, number[], number[], number][] = [
  ["Singgasana", "Singgasana Sultan dan permaisuri, dipakai pada upacara resmi kesultanan.", [0, -22], [3.5, -16], 0],
  ["Prasasti Yupa", "Tiruan tugu batu berhuruf Pallawa dan berbahasa Sanskerta dari abad ke-4, menyebut Raja Mulawarman. Aslinya di Museum Nasional.", [-10, -17], [-6, -13], 1.3],
  ["Lembuswana", "Makhluk mitologi yang menjadi lambang Kesultanan Kutai Kartanegara.", [-5.5, -13], [-2, -10], 1.5],
  ["Ketopong & Uncal", "Ketopong adalah mahkota Sultan. Kalung Uncal dipakai saat penobatan.", [5.5, -13], [2.5, -10], 1.3],
  ["Minirama", "Miniatur yang menceritakan sejarah Kerajaan Kutai.", [0, -16.5], [0, -11.5], 1.8],
  ["Meriam VOC", "Meriam peninggalan VOC Belanda.", [-6, -18.5], [-2.5, -15], 1.5],
  ["Senjata", "Mandau, tombak, dan keris, senjata tradisional koleksi museum.", [-13.3, -11.8], [-8.5, -11], 0],
  ["Wayang kulit", "Wayang kulit, salah satu koleksi kesenian museum.", [-13.3, -15.8], [-8.5, -15.5], 0],
  ["Arca", "Arca bercorak Hindu, jejak pengaruh Hindu di Kutai.", [-12.3, -19.8], [-8, -18], 1],
  ["Keramik", "Keramik kuno dari Tiongkok dan negara Asia lain, tanda hubungan dagang.", [-9, -22.6], [-7, -17.5], 0],
  ["Gamelan", "Seperangkat gamelan dari Keraton Yogyakarta.", [10.5, -15.5], [5, -15], 0],
  ["Pakaian kebesaran", "Busana kebesaran yang dikenakan keluarga kesultanan.", [11, -22.4], [8, -18], 1],
  ["Ulap doyo", "Kain tenun serat daun doyo, kerajinan Suku Dayak Benuaq.", [13.4, -20], [8.5, -20], 0],
  ["Mata uang", "Koleksi numismatika: uang logam dan alat tukar lama.", [5, -18.5], [2, -14.5], 1.3],
];
const TARGET = 5; // jumlah koleksi untuk menyelesaikan misi
const AWAL = TUR.length;
const SEMUA = [...TUR, ...DATA.map(([nama, teks, [x, z], [cx, cz]]) => ({ nama, teks, kamera: [cx, 5.8, cz], lihat: [x, 4, z] }))];

export default function Museum3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const jalanJalan = useRef<() => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki
  const [dekat, setDekat] = useState(-1); // koleksi di dekat karakter
  const [dibuka, setDibuka] = useState(-1); // koleksi yang penjelasannya sedang tampil
  const [temuan, setTemuan] = useState<number[]>([]); // koleksi yang sudah dilihat
  const bisaLihat = aktif < 0 && dekat >= 0 && dibuka !== dekat;
  const lihat = () => {
    setDibuka(dekat);
    setTemuan((l) => (l.includes(dekat) ? l : [...l, dekat]));
  };
  useEffect(() => setDibuka(-1), [dekat, aktif]);
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => { if (e.code !== "KeyE" || e.repeat) return;
      if (aktif < 0 && dibuka >= 0) setDibuka(-1);
      else if (bisaLihat) lihat();
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  });

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 110, 420);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.3, 600);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 4;
    kontrol.maxDistance = 170;
    kontrol.maxPolarAngle = Math.PI / 2.05;

    scene.add(createRealisticSky({ coverage: 0.45 }));
    scene.add(new THREE.HemisphereLight("#eaf4ff", "#8d7f66", 1.6));
    const matahari = new THREE.DirectionalLight("#fff0cc", 2.1);
    matahari.position.set(60, 80, 70);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(4096, 4096);
    matahari.shadow.bias = -0.0004;
    Object.assign(matahari.shadow.camera, { left: -125, right: 125, top: 125, bottom: -125, far: 300 });
    scene.add(matahari);
    for (const x of [-7, 7]) {
      const lampu = new THREE.PointLight("#ffe2b0", 40, 22);
      lampu.position.set(x, 7.6, -17);
      scene.add(lampu);
    }

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const peta: THREE.Texture[] = [];
    function lukis(l: number, t: number, gambar: (g: CanvasRenderingContext2D) => void, ulangX = 1, ulangY = 1) {
      const k = document.createElement("canvas");
      k.width = l;
      k.height = t;
      gambar(k.getContext("2d")!);
      const tx = new THREE.CanvasTexture(k);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(ulangX, ulangY);
      tx.anisotropy = 8;
      peta.push(tx);
      return tx;
    }
    const bintik = (dasar: string, warna: string[], ux: number, uy: number) =>
      lukis(256, 256, (g) => {
        g.fillStyle = dasar;
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 4000; i++) {
          g.fillStyle = warna[i % warna.length];
          g.fillRect(acak(i + 1) * 256, acak(i + 2) * 256, 1 + acak(i + 3) * 4, 1 + acak(i + 4) * 4);
        }
      }, ux, uy);
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, map?: THREE.Texture, logam = 0) {
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
        color: warna, map: map ?? null, roughness: logam ? 0.35 : 0.85, metalness: logam, emissive: logam ? "#3a2500" : "#000000",
      }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, w: string, x: number, y: number, z: number, map?: THREE.Texture, logam = 0) =>
      benda(new THREE.BoxGeometry(l, t, p), w, x, y, z, map, logam);
    const tabung = (a: number, b: number, t: number, w: string, x: number, y: number, z: number, logam = 0) =>
      benda(new THREE.CylinderGeometry(a, b, t, 20), w, x, y, z, undefined, logam);
    const emas = "#e3ad2f", putih = "#f4f1e8", hijau = "#8fa08a";

    // tanah: rumput, jalan aspal, taman
    const rumput = bintik("#6a9330", ["#84ab3e", "#557c25", "#98b04c"], 40, 40);
    benda(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), "#ffffff", 0, -0.05, 0, rumput);
    const aspal = bintik("#6f6b64", ["#88837a", "#57534d", "#98918a"], 12, 4);
    balok(90, 0.06, 11.5, "#ffffff", 0, 0, 9.7, aspal);
    for (const x of [-27, 27]) balok(10, 0.05, 48, "#ffffff", x, -0.005, 37, aspal);
    balok(64, 0.04, 8, "#ffffff", 0, -0.01, 60, aspal);

    // tangga batu 14 anak
    const batu = bintik("#c9b9a6", ["#b3a08c", "#ddd0bf", "#a89580"], 8, 1);
    for (let i = 0; i < 14; i++) {
      const tinggiAnak = (i + 1) * 0.2;
      balok(30, tinggiAnak, 0.58, "#ffffff", 0, tinggiAnak / 2, 3.72 - i * 0.57, batu);
    }
    balok(30, 2.8, 20, "#d8cdbc", 0, 1.4, -14, batu); // lantai serambi dan ruang

    // pilar putih serambi
    for (const x of [-12.6, -7.6, -2.6, 2.6, 7.6, 12.6]) {
      balok(1.7, 0.35, 1.7, putih, x, 2.98, -5);
      balok(1.05, 4.4, 1.05, putih, x, 5.3, -5);
      for (let j = 0; j < 3; j++) balok(1.3 + j * 0.45, 0.24, 1.3 + j * 0.45, putih, x, 7.55 + j * 0.24, -5);
    }
    balok(32, 0.55, 7, putih, 0, 8.45, -6); // kanopi
    balok(32.6, 0.18, 7.4, "#dcd8cc", 0, 8.8, -6);
    // lantai atas berkisi
    balok(28, 5.4, 16, putih, 0, 11.6, -15.5);
    for (let baris = 0; baris < 3; baris++)
      for (let k = -2; k <= 2; k++) {
        balok(4.5, 0.32, 0.7, putih, k * 4.9, 10.1 + baris * 1.15, -7.25);
        for (let i = -5; i <= 5; i++) balok(0.16, 0.42, 0.12, "#8b887f", k * 4.9 + i * 0.36, 10.52 + baris * 1.15, -7.45);
      }
    balok(31, 0.7, 18, putih, 0, 14.6, -15.5);
    // lambang dan nama
    tabung(0.75, 0.75, 0.15, emas, 0, 13.7, -7.4, 0.8).rotation.x = Math.PI / 2;
    const nama = lukis(1024, 96, (g) => {
      g.fillStyle = "#f4f1e8";
      g.fillRect(0, 0, 1024, 96);
      g.fillStyle = "#4a3a22";
      g.font = "bold 58px serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("MUSEUM MULAWARMAN", 512, 50);
    });
    balok(10, 0.8, 0.1, "#ffffff", 0, 8.45, -2.45, nama);

    // dinding depan berpintu dan dinding ruang koleksi
    const plester = bintik("#ece8dd", ["#e0dbce", "#f7f4ec"], 3, 2);
    for (const [x, l] of [[-10.1, 7.8], [-2.55, 2.4], [2.55, 2.4], [10.1, 7.8]])
      balok(l, 6, 0.6, "#ffffff", x, 5.8, -9, plester);
    balok(28, 1.2, 0.6, putih, 0, 8.3, -9);
    for (const x of [-4.95, 0, 4.95]) // daun pintu kayu terbuka
      for (const s of [-1, 1]) balok(0.14, 4.4, 1.2, "#5a2f18", x + s * 1.3, 5, -8.35);
    balok(28, 6.2, 0.5, "#ffffff", 0, 5.9, -24, plester);
    for (const s of [-1, 1]) balok(0.5, 6.2, 15, "#ffffff", s * 14, 5.9, -16.5, plester);

    // sayap kiri-kanan dengan ornamen jingga dan macan emas
    const lumut = bintik("#9aa892", ["#7f8f78", "#b3bfae", "#6e7f66"], 2, 2);
    for (const s of [-1, 1]) {
      balok(9, 11, 5, "#ffffff", s * 20.5, 5.5, -5, lumut);
      balok(9.4, 2.8, 8, hijau, s * 20.5, 1.4, 0);
      for (let i = 0; i < 9; i++) balok(0.55, 8.5 - i * 0.75, 0.5, i % 2 ? "#d97b25" : "#ee9a3a", s * (17.2 + i * 0.6), 2.8 + (8.5 - i * 0.75) / 2, -2.3);
      for (let i = 0; i < 6; i++) balok(0.28, 5.5, 0.35, putih, s * (21.8 + i * 0.5), 8, -2.4);
      balok(2.6, 1.6, 0.15, emas, s * 22.5, 5, -2.35, undefined, 0.8);
      balok(2.1, 1.15, 0.2, "#2c2a26", s * 22.5, 5, -2.33);
      // macan emas berbaring
      const x = s * 18.3;
      benda(new THREE.CapsuleGeometry(0.55, 1.5, 6, 12).rotateZ(Math.PI / 2), emas, x, 3.45, 2.6, undefined, 0.75);
      benda(new THREE.SphereGeometry(0.55, 18, 14), emas, x - s * 1.45, 4, 2.6, undefined, 0.75);
      for (const dz of [-0.3, 0.3]) {
        benda(new THREE.ConeGeometry(0.16, 0.35, 8), emas, x - s * 1.45, 4.6, 2.6 + dz, undefined, 0.75);
        benda(new THREE.CapsuleGeometry(0.18, 0.8, 4, 8).rotateZ(Math.PI / 2), emas, x - s * 1.6, 3, 2.6 + dz, undefined, 0.75);
      }
      // tiang bendera
      tabung(0.08, 0.13, 16, "#e8e8e8", s * 26, 8, -2);
    }

    // koleksi: singgasana
    balok(7, 0.5, 3.4, "#7a1f1c", 0, 3.05, -22);
    for (const x of [-1.3, 1.3]) {
      balok(1.5, 0.35, 1.2, "#8f1d22", x, 3.9, -22);
      balok(1.5, 2.2, 0.25, "#8f1d22", x, 5, -22.6);
      balok(1.7, 0.18, 0.35, emas, x, 6.2, -22.6, undefined, 0.8);
      benda(new THREE.TorusGeometry(0.45, 0.1, 8, 24), emas, x, 6.55, -22.6, undefined, 0.8);
      for (const dx of [-0.7, 0.7]) {
        balok(0.18, 0.7, 0.18, emas, x + dx, 3.6, -21.5, undefined, 0.8);
        balok(0.22, 0.18, 1.2, emas, x + dx, 4.4, -22, undefined, 0.8);
        balok(0.18, 2.4, 0.3, emas, x + dx, 5, -22.55, undefined, 0.8);
      }
    }
    // replika Yupa
    const aksara = lukis(256, 512, (g) => {
      g.fillStyle = "#8b8478";
      g.fillRect(0, 0, 256, 512);
      g.strokeStyle = "#4d463c";
      g.lineWidth = 3;
      for (let y = 60; y < 440; y += 34)
        for (let x = 30; x < 225; x += 26) {
          g.beginPath();
          g.arc(x + acak(x + y) * 8, y, 7 + acak(x * y) * 5, acak(x) * 3, 3 + acak(y + x) * 3);
          g.lineTo(x + 8, y + 12);
          g.stroke();
        }
    });
    balok(1.8, 0.7, 1.8, "#5c5348", -10, 3.15, -17);
    benda(new THREE.CylinderGeometry(0.42, 0.55, 2.6, 8), "#ffffff", -10, 4.8, -17, aksara);
    // gamelan: gong dan bonang
    for (let i = 0; i < 3; i++) {
      const z = -13 - i * 2.4;
      for (const dz of [-0.85, 0.85]) balok(0.2, 2.6, 0.2, "#7a2a18", 11.5, 4.1, z + dz);
      balok(0.3, 0.2, 2, "#7a2a18", 11.5, 5.45, z);
      tabung(0.75, 0.75, 0.18, "#a9812f", 11.5, 4.3, z, 0.8).rotation.z = Math.PI / 2;
      for (let j = 0; j < 3; j++) benda(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#a9812f", 9 + j * 0.01, 3.55, z - 0.7 + j * 0.7, undefined, 0.8);
      balok(0.9, 0.7, 2.3, "#7a2a18", 9, 3.15, z);
    }
    // keramik dalam lemari kaca
    for (const x of [-11, -7, 7]) {
      balok(3, 1.1, 1.3, "#5a3520", x, 3.35, -22.6);
      for (let i = 0; i < 3; i++) {
        const titik = [[0.01, 0], [0.22, 0], [0.38, 0.35], [0.2, 0.7], [0.12, 0.85], [0.22, 1]].map(([r, y]) => new THREE.Vector2(r, y));
        benda(new THREE.LatheGeometry(titik, 20), ["#e9eef2", "#4a78a8", "#b9d0c0"][i], x - 0.9 + i * 0.9, 3.9, -22.6);
      }
      const kaca = balok(3, 1.5, 1.3, "#bfe3f0", x, 4.65, -22.6);
      Object.assign(kaca.material as THREE.MeshStandardMaterial, { transparent: true, opacity: 0.18, depthWrite: false });
      kaca.castShadow = false;
    }

    // koleksi tambahan
    const kayu = "#5a3520", merah = "#8f1d22";
    const alas = (x: number, z: number, l = 2) => balok(l, 0.9, l * 0.75, kayu, x, 3.25, z);
    const kotakKaca = (x: number, y: number, z: number, l: number, t: number, p: number) => {
      const m = balok(l, t, p, "#bfe3f0", x, y, z);
      Object.assign(m.material as THREE.MeshStandardMaterial, { transparent: true, opacity: 0.16, depthWrite: false });
      m.castShadow = false;
    };
    const bola = (r: number, w: string, x: number, y: number, z: number, logam = 0) =>
      benda(new THREE.SphereGeometry(r, 16, 12), w, x, y, z, undefined, logam);
    // Lembuswana
    alas(-5.5, -13, 2.4);
    benda(new THREE.CapsuleGeometry(0.42, 0.8, 6, 12).rotateZ(Math.PI / 2), emas, -5.5, 4.45, -13, undefined, 0.75);
    for (const x of [-6, -5]) for (const z of [-13.25, -12.75]) tabung(0.1, 0.12, 0.7, emas, x, 4, z, 0.75);
    bola(0.38, emas, -4.7, 5.05, -13, 0.75);
    benda(new THREE.TorusGeometry(0.35, 0.09, 8, 20, Math.PI * 1.3), emas, -4.3, 4.75, -13, undefined, 0.75).rotation.z = 3.4;
    for (const s of [-1, 1]) {
      balok(0.9, 0.5, 0.06, emas, -5.6, 5, -13 + s * 0.45, undefined, 0.75).rotation.z = 0.5;
      benda(new THREE.ConeGeometry(0.09, 0.4, 8), emas, -4.7, 5.5, -13 + s * 0.2, undefined, 0.75);
    }
    // ketopong dan kalung uncal
    alas(5.5, -13);
    tabung(0.3, 0.42, 0.45, emas, 5, 3.95, -13, 0.85);
    benda(new THREE.ConeGeometry(0.3, 0.7, 16), emas, 5, 4.5, -13, undefined, 0.85);
    bola(0.09, merah, 5, 4.9, -13);
    benda(new THREE.TorusGeometry(0.34, 0.05, 8, 28), emas, 6, 3.78, -13, undefined, 0.85).rotation.x = -Math.PI / 2;
    bola(0.13, emas, 6, 3.82, -12.66, 0.85);
    kotakKaca(5.5, 4.5, -13, 2, 1.6, 1.5);
    // minirama istana di tepi sungai
    alas(0, -16.5, 3);
    balok(2.8, 0.08, 2.1, "#6a9330", 0, 3.75, -16.5);
    balok(2.8, 0.1, 0.5, "#8a6a45", 0, 3.76, -15.75);
    for (const [x, z, l] of [[0, -17, 1], [-0.9, -16.4, 0.45], [0.9, -16.6, 0.45]]) {
      balok(l, 0.35, l * 0.6, putih, x, 3.97, z);
      benda(new THREE.ConeGeometry(l * 0.65, 0.3, 4).rotateY(Math.PI / 4), "#8d2f2a", x, 4.3, z);
    }
    for (let i = 0; i < 14; i++) bola(0.11, "#3f6f24", (acak(i + 90) - 0.5) * 2.5, 3.9, -16.5 + (acak(i + 91) - 0.5) * 1.8);
    // meriam
    benda(new THREE.CylinderGeometry(0.2, 0.34, 2.2, 16).rotateZ(Math.PI / 2 - 0.08), "#2f3133", -6, 3.75, -18.5, undefined, 0.7);
    for (const z of [-18.95, -18.05]) benda(new THREE.TorusGeometry(0.42, 0.11, 8, 20), kayu, -6.4, 3.33, z);
    // rak senjata: mandau, tombak, keris
    balok(0.15, 2.6, 3.4, "#7a5a38", -13.6, 4.9, -11.8);
    for (let i = 0; i < 5; i++) {
      const z = -13.1 + i * 0.65;
      balok(0.08, i % 2 ? 2.2 : 1.3, i % 2 ? 0.07 : 0.14, "#b9bec4", -13.45, i % 2 ? 5 : 5.1, z, undefined, 0.8);
      balok(0.1, i % 2 ? 0.5 : 0.4, 0.16, kayu, -13.45, i % 2 ? 3.7 : 4.25, z);
      if (i % 2) benda(new THREE.ConeGeometry(0.1, 0.4, 6), "#b9bec4", -13.45, 6.3, z, undefined, 0.8);
    }
    // wayang kulit pada layar
    const layar = lukis(512, 320, (g) => {
      g.fillStyle = "#efe4c4";
      g.fillRect(0, 0, 512, 320);
      g.fillStyle = g.strokeStyle = "#4a2414";
      g.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        const x = 70 + i * 125;
        g.beginPath();
        g.arc(x, 80, 24, 0, 6.29);
        g.moveTo(x - 30, 110);
        g.lineTo(x + 30, 110);
        g.lineTo(x + 45, 240);
        g.lineTo(x - 45, 240);
        g.fill();
        g.beginPath();
        g.moveTo(x - 24, 125);
        g.lineTo(x - 58, 175);
        g.lineTo(x - 40, 225);
        g.moveTo(x, 240);
        g.lineTo(x, 310);
        g.stroke();
      }
    });
    balok(0.12, 2.2, 3, "#ffffff", -13.6, 4.9, -15.8, layar);
    // arca
    alas(-12.3, -19.8, 1.6);
    bola(0.55, "#6f695f", -12.3, 4, -19.8).scale.y = 0.5;
    tabung(0.22, 0.34, 0.9, "#6f695f", -12.3, 4.6, -19.8);
    bola(0.27, "#6f695f", -12.3, 5.3, -19.8);
    benda(new THREE.ConeGeometry(0.2, 0.4, 10), "#6f695f", -12.3, 5.7, -19.8);
    // pakaian kebesaran
    alas(11, -22.4, 1.6);
    const busana = buatManusia(true);
    busana.grup.position.set(11, 3.7, -22.4);
    scene.add(busana.grup);
    // tenun ulap doyo
    const tenun = lukis(256, 256, (g) => {
      for (let y = 0; y < 256; y += 16) {
        g.fillStyle = ["#d9c49a", "#7a2a1e", "#d9c49a", "#2c241c"][(y / 16) % 4];
        g.fillRect(0, y, 256, 16);
        g.fillStyle = "#b8862f";
        for (let x = (y % 32) / 2; x < 256; x += 32) g.fillRect(x, y + 4, 10, 8);
      }
    });
    balok(0.1, 2.8, 2.2, "#ffffff", 13.65, 4.9, -20, tenun);
    balok(0.2, 0.14, 2.6, kayu, 13.55, 6.4, -20);
    // mata uang
    alas(5, -18.5);
    for (let i = 0; i < 24; i++)
      tabung(0.11, 0.11, 0.04, i % 3 ? "#b08d4a" : "#c9ccd1", 4.3 + (i % 6) * 0.28, 3.74, -18.95 + Math.floor(i / 6) * 0.3, 0.85);
    kotakKaca(5, 4.05, -18.5, 2, 0.7, 1.5);
    // papan nama setiap koleksi
    DATA.forEach(([judul, , [x, z]]) => {
      const papan = lukis(512, 96, (g) => {
        g.fillStyle = "#3b2a18";
        g.fillRect(0, 0, 512, 96);
        g.fillStyle = "#ffe9b0";
        g.font = "bold 44px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(judul, 256, 50);
      });
      const diDinding = Math.abs(x) > 13;
      const m = balok(1.9, 0.36, 0.05, "#ffffff", diDinding ? x - Math.sign(x) * 0.15 : x, diDinding ? 6.75 : 6.3, z, papan);
      if (diDinding) m.rotation.y = -Math.sign(x) * Math.PI / 2;
      m.castShadow = false;
    });

    // taman lonjong berpagar putih, patung emas, batu besar
    const diTaman = (x: number, z: number) => Math.hypot(x / 20, (z - 36) / 19);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2, b = ((i + 1) / 72) * Math.PI * 2;
      const x = Math.sin(a) * 20, z = 36 - Math.cos(a) * 19, x2 = Math.sin(b) * 20, z2 = 36 - Math.cos(b) * 19;
      if (z < 19 && Math.abs(x) < 2.6) continue;
      const panjang = Math.hypot(x2 - x, z2 - z), putar = Math.atan2(x2 - x, z2 - z);
      const bagian = [[0.4, 0.5, 0.25, putih], [0.14, 0.14, 0.85, "#1e2430"], [0.14, 0.14, 1.15, "#1e2430"]] as const;
      for (const [l, t, y, w] of bagian) balok(l, t, panjang, w, (x + x2) / 2, y, (z + z2) / 2).rotation.y = putar;
      if (i % 3 === 0) {
        balok(0.6, 1.5, 0.6, putih, x, 0.75, z);
        if (i % 6 === 0) balok(0.35, 0.4, 0.35, "#2a2a28", x, 1.72, z);
      }
    }
    const paving = bintik("#9b968c", ["#807a70", "#b5afa3"], 2, 8);
    balok(4, 0.08, 24, "#ffffff", 0, 0.03, 29, paving);
    benda(new THREE.CylinderGeometry(6, 6, 0.12, 40), "#ffffff", 0, 0.05, 40, paving);
    benda(new THREE.DodecahedronGeometry(1.8, 1), "#4f443c", 0, 1.1, 27).scale.set(1.35, 0.85, 0.8);
    balok(4, 0.8, 4, putih, 0, 0.4, 40);
    balok(2.2, 2.6, 2.2, putih, 0, 2.1, 40);
    balok(1.5, 1.2, 0.1, "#8d8a80", 0, 2.2, 38.85);
    const patung = buatManusia(false);
    patung.grup.position.set(0, 3.4, 40);
    patung.grup.scale.setScalar(2.4);
    patung.grup.rotation.y = Math.PI;
    patung.bahu.forEach((b, i) => { b.rotation.z = i ? 2.5 : -2.5; });
    patung.grup.traverse((m) => {
      if (m instanceof THREE.Mesh) Object.assign(m.material, { map: null, color: new THREE.Color(emas), metalness: 0.8, roughness: 0.35, emissive: new THREE.Color("#3a2500") });
    });
    scene.add(patung.grup);
    for (const [x, z] of [[-9, 28], [9, 28], [-11, 44], [11, 44]]) {
      tabung(0.07, 0.1, 3, "#232320", x, 1.5, z);
      benda(new THREE.SphereGeometry(0.28, 12, 10), "#ffe9ae", x, 3.15, z);
    }

    // ---------- lingkungan sekitar museum ----------
    const dinding = lukis(256, 256, (g) => {
      g.fillStyle = "#f3efe2";
      g.fillRect(0, 0, 256, 256);
      for (let x = 14; x < 256; x += 48)
        for (const y of [40, 150]) {
          g.fillStyle = "#c9a23a";
          g.fillRect(x - 3, y - 3, 32, 70);
          g.fillStyle = "#35505e";
          g.fillRect(x, y, 26, 64);
        }
    }, 2, 1);
    // atap limas
    const atap = (x: number, y: number, z: number, l: number, t: number, p: number, w: string) =>
      benda(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).scale(l * 0.707, t, p * 0.707), w, x, y + t / 2, z);

    // Kedaton Kutai Kartanegara (istana baru)
    balok(30, 1.2, 20, "#d8cdbc", -68, 0.6, 0);
    balok(24, 8, 14, "#ffffff", -68, 5.2, -1, dinding);
    atap(-68, 9.2, -1, 28, 5, 18, "#d9a520");
    balok(10, 7, 6, "#ffffff", -68, 4.7, 8, dinding);
    atap(-68, 8.2, 8, 13, 5, 9, "#d9a520");
    for (let i = 0; i < 6; i++) tabung(0.3, 0.3, 6, putih, -73 + i * 2, 4.2, 11.6);
    for (const s of [-1, 1]) atap(-68 + s * 13, 9, -1, 8, 6, 8, "#b8860b");

    // parit dan jembatan kecil
    balok(5, 0.06, 70, "#3f7f8c", -87, 0.02, 0);
    balok(7, 0.3, 6, "#8a6440", -87, 0.1, 19);

    // Masjid Jami' Aji Amir Hasanuddin, atap tumpang tiga
    balok(20, 6, 20, "#ffffff", -104, 3, 0, dinding);
    atap(-104, 6, 0, 26, 4, 26, "#2f6b45");
    balok(11, 2.5, 11, "#e8d27a", -104, 9, 0);
    atap(-104, 10, 0, 16, 3.5, 16, "#2f6b45");
    balok(5, 2, 5, "#e8d27a", -104, 13, 0);
    atap(-104, 14, 0, 8, 3.5, 8, "#2f6b45");
    tabung(1.3, 1.6, 17, "#f3efe2", -96, 8.5, 14);
    atap(-96, 17, 14, 4, 3, 4, "#2f6b45");

    // makam keluarga kesultanan di belakang museum
    for (let i = 0; i < 18; i++) {
      const x = -10 + (i % 6) * 4, z = -34 - Math.floor(i / 6) * 3.5;
      balok(1.4, 0.4, 2.4, "#cfcabd", x, 0.2, z);
      balok(0.35, 1.1, 0.25, "#8d8878", x, 0.9, z - 0.9);
    }
    atap(16, 4, -37, 9, 3, 9, "#d9a520");
    for (const x of [12.5, 19.5]) for (const z of [-40.5, -33.5]) tabung(0.2, 0.2, 4, putih, x, 2, z);

    // Sungai Mahakam, dermaga, dan perahu
    balok(320, 0.08, 60, "#8a7748", 0, 0.01, 108);
    for (const [x, l] of [[-55.5, 209], [107.5, 105]]) balok(l, 0.7, 1, "#b7b0a2", x, 0.35, 77.5);
    balok(6, 0.3, 18, "#8a6440", 52, 0.8, 84);
    for (const z of [78, 84, 92]) for (const x of [49.5, 54.5]) tabung(0.25, 0.25, 2, "#5a3520", x, 0.5, z);
    for (const x of [-40, 20, 60]) {
      balok(9, 1, 3, "#a8452a", x, 0.6, 100 + (x % 3) * 3);
      balok(4, 1.6, 2.4, "#f3efe2", x, 1.8, 100 + (x % 3) * 3);
    }

    // pepohonan jauh
    const hutan = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#4c7a2a", flatShading: true }), 1400);
    const bantu = new THREE.Object3D();
    for (let i = 0; i < 1400; i++) {
      const x = (acak(i + 700) - 0.5) * 310, z = -150 + acak(i + 701) * 220;
      const s = x > -125 && x < 75 && z > -55 ? 0 : 2 + acak(i + 702) * 2.5;
      bantu.position.set(x, s, z);
      bantu.scale.set(s, s * 1.4, s);
      bantu.updateMatrix();
      hutan.setMatrixAt(i, bantu.matrix);
    }
    scene.add(hutan);
    // area yang tidak bisa ditembus: [x1, x2, z1, z2]
    const halang = [[-83, -53, -10, 12], [-114, -94, -10, 16], [-89.5, -84.5, -35, 16], [-89.5, -84.5, 22, 35], [-11, 21, -43, -32]];

    // pohon rindang, palem, dan tanaman hias
    const gambarDaun = lukis(256, 256, (g) => {
      for (let i = 0; i < 260; i++) {
        const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 108;
        g.fillStyle = ["#ffffff", "#d8e8c8", "#b4c8a0", "#eef6d8"][i % 4];
        g.beginPath();
        g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 16, 8, acak(i + 7) * 3.14, 0, 6.29);
        g.fill();
      }
    });
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(3.6, 3.6).rotateX(-0.45).rotateY((i * Math.PI) / 3)));
    const atas = kartu.attributes.normal;
    for (let i = 0; i < atas.count; i++) atas.setXYZ(i, 0, 1, 0);
    const daun = new THREE.InstancedMesh(kartu, new THREE.MeshLambertMaterial({ map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide }), 60 * 22);
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < 60; i++) {
      const s = i % 2 ? 1 : -1;
      const x = i < 36 ? s * (36 + acak(i + 1) * 12) : -55 + acak(i + 1) * 110;
      const z = i < 36 ? -5 + acak(i + 2) * 75 : i < 48 ? 67 + acak(i + 2) * 7 : -48 - acak(i + 2) * 10;
      const t = (x < -48 && z < 32) || (Math.abs(x) < 18 && z > 55) ? 0 : // depan gerbang dibiarkan terbuka
        4.5 + acak(i + 3) * 3;
      if (t) tabung(0.22, 0.45, t, "#6b5a45", x, t / 2, z);
      for (let j = 0; j < 22; j++) {
        const n = i * 22 + j;
        o.position.set(x + (acak(n + 1) - 0.5) * 8, t + (acak(n + 2) - 0.3) * 2.6, z + (acak(n + 3) - 0.5) * 8);
        o.rotation.set(0, acak(n) * 6.28, 0);
        o.scale.setScalar(t ? 0.7 + acak(n + 4) * 0.5 : 0);
        o.updateMatrix();
        daun.setMatrixAt(n, o.matrix);
        daun.setColorAt(n, c.set(["#41691f", "#5b8a2b", "#78a036", "#8fb042"][n % 4]));
      }
    }
    daun.castShadow = true;
    scene.add(daun);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2, x = Math.sin(a) * 15, z = 36 - Math.cos(a) * 14;
      if (Math.abs(x) < 3) continue;
      for (let j = 0; j < 14; j++) {
        const helai = benda(new THREE.ConeGeometry(0.14, 1.8, 4).translate(0, 0.9, 0), j % 2 ? "#a9b84a" : "#7f9a35", x, 0, z);
        helai.rotation.set((acak(i * 20 + j) - 0.5) * 1.9, 0, (acak(i * 20 + j + 1) - 0.5) * 1.9);
      }
    }

    // gerbang masuk dan papan nama
    const tulisan = lukis(1024, 160, (g) => {
      g.fillStyle = "#1f4d32";
      g.fillRect(0, 0, 1024, 160);
      g.strokeStyle = "#e3ad2f";
      g.lineWidth = 10;
      g.strokeRect(10, 10, 1004, 140);
      g.fillStyle = "#ffe9b0";
      g.font = "bold 72px serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("MUSEUM MULAWARMAN", 512, 84);
    });
    for (const s of [-1, 1]) {
      balok(2, 0.6, 2, "#d8cdbc", s * 8, 0.3, 57);
      balok(1.4, 7, 1.4, putih, s * 8, 3.8, 57);
      benda(new THREE.ConeGeometry(1.3, 1.4, 4).rotateY(Math.PI / 4), emas, s * 8, 9.6, 57, undefined, 0.75);
    }
    balok(17.4, 2.6, 0.8, "#1f4d32", 0, 7.6, 57);
    balok(18, 0.3, 1.2, emas, 0, 9, 57, undefined, 0.75);
    for (const s of [-1, 1]) // tulisan di sisi depan dan belakang
      benda(new THREE.PlaneGeometry(14.4, 2.25), "#ffffff", 0, 7.6, 57 + s * 0.42, tulisan).rotation.y = s > 0 ? 0 : Math.PI;
    // papan nama di halaman depan tangga
    balok(9, 0.5, 1, "#8d8878", -14, 0.25, 16.6);
    balok(8.4, 1.6, 0.4, "#1f4d32", -14, 1.3, 16.6);
    benda(new THREE.PlaneGeometry(8.2, 1.28), "#ffffff", -14, 1.3, 16.82, tulisan);

    // pengunjung
    const warnaBaju = ["#c0392b", "#2980b9", "#8e44ad", "#27ae60", "#f08a24", "#e9e2d0"];
    const warnaCelana = ["#2b2f3a", "#8a6a42", "#34445c", "#4b5a3a"];
    function pengunjung(i: number, x: number, y: number, z: number, hadap: number) {
      const m = buatManusia(i % 2 === 1, false, {
        baju: warnaBaju[i % 6], celana: warnaCelana[i % 4], gaya: i % 2 === 0 ? "jambul" : i % 4 === 1 ? "bob" : "poni",
      });
      m.grup.position.set(x, y, z);
      m.grup.rotation.y = hadap;
      scene.add(m.grup);
      return m;
    }
    // berdiri: [x, y, z, arah hadap]. y di tangga = tinggi anak tangga
    const diam = [[-7, 0.8, 2, Math.PI], [-5.9, 0.8, 2, Math.PI - 0.4], [8, 1.6, -0.3, 0.3], [-10, 2.8, -6.8, 0.2], [-12, 0, 18.6, Math.PI], [4.5, 0, 24, -2.4]];
    diam.forEach(([x, y, z, h], i) => pengunjung(i, x, y, z, h));
    // berjalan bolak-balik: [titik tengah x, z, jarak]
    const jalur = [[-9, 7.5, 8], [10, 12, 9], [0, 61, 12]];
    const pejalan = jalur.map(([x, z], i) => pengunjung(i + diam.length, x, 0, z, 0));

    // karakter: halaman, sekitar museum, tangga, serambi, dan ruang koleksi
    const lantai = (x: number, z: number) => {
      if (x >= 49 && x <= 55 && z > 74 && z < 92) return 0.95; // dermaga
      if (diam.some(([px, py, pz]) => Math.abs(py - (z > 4 ? 0 : 1.4)) < 1.5 && Math.hypot(x - px, z - pz) < 0.6)) return null;
      if (Math.abs(Math.abs(x) - 8) < 1.1 && Math.abs(z - 57) < 1.1) return null; // pilar gerbang
      if (Math.abs(x + 14) < 4.6 && Math.abs(z - 16.6) < 0.7) return null; // papan nama
      if (halang.some(([a, b, d, e]) => x > a && x < b && z > d && z < e)) return null;
      if (z <= 4 && (Math.abs(x) > 27 || z < -27)) return x > -118 && x < 70 && z > -46 ? 0 : null;
      if (z > 4) {
        const e = diTaman(x, z);
        const celah = Math.abs(x) < 2.3 && z < 20;
        if (x < -118 || x > 70 || z > 74 || (e > 0.95 && e < 1.05 && !celah)) return null;
        if (Math.hypot(x, z - 27) < 2.6 || Math.hypot(x, z - 40) < 3) return null;
        return 0;
      }
      if (Math.abs(x) > 13.4 || z < -23) return null;
      if (z > -4) return Math.min(2.8, ((4 - z) / 8) * 2.8);
      if ([-12.6, -7.6, -2.6, 2.6, 7.6, 12.6].some((px) => Math.hypot(x - px, z + 5) < 0.85)) return null;
      if (z < -8.4 && z > -9.6 && ![-4.95, 0, 4.95].some((d) => Math.abs(x - d) < 0.9)) return null;
      if ((z < -20 && Math.abs(x) < 3.9) || (z < -21.5 && Math.abs(x) > 5) || Math.hypot(x + 10, z + 17) < 1.3) return null;
      if (x > 8.2 && z < -11.5 && z > -19.5) return null; // gamelan
      if (DATA.some(([, , [px, pz], , r]) => r > 0 && Math.hypot(x - px, z - pz) < r)) return null;
      return 2.8;
    };
    const karakter = buatPemain(scene, camera, kontrol, lantai, [0, 0, 11], jenis);
    pemain.current = karakter;

    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    const tujuan = new THREE.Vector3(), pandang = new THREE.Vector3();
    let bergerak = false, sebelum = 0, jalanKaki = false, terakhir = -1;
    const posisi = new THREE.Vector3();
    terbang.current = (i) => {
      tujuan.fromArray(SEMUA[i].kamera);
      pandang.fromArray(SEMUA[i].lihat);
      bergerak = true;
      jalanKaki = false;
      karakter.berhenti();
      setAktif(i);
    };
    jalanJalan.current = () => {
      bergerak = false;
      karakter.mulai();
      jalanKaki = true;
      setAktif(-1);
    };
    kontrol.addEventListener("start", () => { bergerak = false; });

    renderer.setAnimationLoop((ms) => {
      karakter.update(Math.min((ms - sebelum) / 1000, 0.05));
      sebelum = ms;
      pejalan.forEach((m, i) => {
        const [x, z, r] = jalur[i], a = ms / 1000 * (1.3 / r) + i * 2;
        const maju = Math.cos(a) >= 0 ? 1 : -1;
        const ayun = Math.sin(ms / 1000 * 5 + i) * 0.4 * Math.min(Math.abs(Math.cos(a)) * 4, 1);
        m.grup.position.set(x + Math.sin(a) * r, 0, z);
        m.grup.rotation.y = (maju * Math.PI) / 2;
        for (let k = 0; k < 2; k++) {
          const s = k ? -1 : 1;
          m.paha[k].rotation.x = ayun * s;
          m.lutut[k].rotation.x = Math.max(0, -ayun * s);
          m.bahu[k].rotation.x = -ayun * s * 0.7;
        }
      });
      // tampilkan penjelasan koleksi terdekat (kontrol.target mengikuti karakter)
      posisi.copy(kontrol.target);
      let cocok = -1, jarakMin = 3.4;
      if (jalanKaki && posisi.y > 4)
        DATA.forEach(([, , [x, z]], i) => {
          const j = Math.hypot(posisi.x - x, posisi.z - z);
          if (j < jarakMin) { jarakMin = j; cocok = i; }
        });
      if (cocok !== terakhir) { terakhir = cocok; setDekat(cocok); }
      if (bergerak) {
        camera.position.lerp(tujuan, 0.05);
        kontrol.target.lerp(pandang, 0.05);
        if (camera.position.distanceTo(tujuan) < 0.1) bergerak = false;
      }
      kontrol.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      karakter.lepasKontrol();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      peta.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute left-2 top-2 rounded-xl bg-amber-900/90 px-3 py-2 text-xs font-bold text-white sm:text-sm">
        <p>Misi: temukan {TARGET} koleksi ({Math.min(temuan.length, TARGET)}/{TARGET})</p>
        {temuan.length >= TARGET && <p className="text-lime-300">Misi selesai!</p>}
      </div>
      {bisaLihat && (
        <button onClick={lihat} className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-xl bg-lime-600 px-5 py-2 text-base font-bold text-white shadow-lg">
          Lihat (E)
        </button>
      )}
      {aktif < 0 && dibuka >= 0 && (
        <div className="absolute left-1/2 top-16 w-[min(90%,26rem)] -translate-x-1/2 rounded-2xl bg-stone-900/95 p-4 text-center text-white shadow-xl">
          <h3 className="text-lg font-bold text-amber-300">{DATA[dibuka][0]}</h3>
          <p className="mt-1 text-sm">{DATA[dibuka][1]}</p>
          <button onClick={() => setDibuka(-1)} className="mt-3 rounded-lg bg-green-800 px-4 py-1.5 text-sm font-bold">Tutup (E)</button>
        </div>
      )}
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0
            ? dekat >= 0 ? `${DATA[dekat][0]} ada di dekatmu.` : "Jalan: WASD atau panah. Lari: Shift. Masuk dan dekati koleksi."
            : SEMUA[aktif].teks}
        </p>
        {aktif < 0 && (
          <div className="flex gap-1">
            {[["KeyA", "◀"], ["KeyW", "▲"], ["KeyS", "▼"], ["KeyD", "▶"]].map(([kode, ikon]) => (
              <button key={kode} aria-label={kode} className="h-10 w-10 touch-none select-none rounded-lg bg-black/60 text-white"
                onPointerDown={() => pemain.current?.tekan(kode, true)}
                onPointerUp={() => pemain.current?.tekan(kode, false)}
                onPointerLeave={() => pemain.current?.tekan(kode, false)}
                onPointerCancel={() => pemain.current?.tekan(kode, false)}>
                {ikon}
              </button>
            ))}
          </div>
        )}
        {/* penjelajah koleksi */}
        <div className="flex items-center gap-1.5">
          <button aria-label="Koleksi sebelumnya" className="rounded-xl bg-amber-900 px-3 py-1.5 text-sm font-bold text-white"
            onClick={() => terbang.current(aktif > AWAL ? aktif - 1 : SEMUA.length - 1)}>◀</button>
          <button className="min-w-48 rounded-xl bg-amber-900 px-3 py-1.5 text-sm font-bold text-white"
            onClick={() => terbang.current(aktif >= AWAL ? aktif : AWAL)}>
            {aktif >= AWAL ? `${SEMUA[aktif].nama} (${aktif - AWAL + 1}/${DATA.length})` : `Lihat ${DATA.length} koleksi`}
          </button>
          <button aria-label="Koleksi berikutnya" className="rounded-xl bg-amber-900 px-3 py-1.5 text-sm font-bold text-white"
            onClick={() => terbang.current(aktif >= AWAL && aktif < SEMUA.length - 1 ? aktif + 1 : AWAL)}>▶</button>
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          <button onClick={() => jalanJalan.current()}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${aktif < 0 ? "bg-lime-600" : "bg-amber-700"}`}>
            Jalan-jalan
          </button>
          {TUR.map((t, i) => (
            <button key={t.nama} onClick={() => terbang.current(i)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${i === aktif ? "bg-lime-600" : "bg-green-800"}`}>
              {t.nama}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}