"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";

const TUR = [
  { nama: "Halaman", kamera: [6, 14, 42], lihat: [0, 4, -8], teks: "Desa budaya masyarakat Dayak Kenyah di Samarinda." },
  { nama: "Rumah Lamin", kamera: [0, 7, 12], lihat: [0, 5, -18], teks: "Lamin adalah rumah panjang adat untuk berkumpul dan menggelar acara." },
  { nama: "Ukiran", kamera: [-11, 4, -3], lihat: [-11, 3, -14], teks: "Ukiran melengkung khas Dayak menghiasi dinding dan atap." },
  { nama: "Tarian", kamera: [1, 3.5, 5], lihat: [0, 2.1, -4], teks: "Penari putri dan putra dengan hiasan bulu enggang." },
  { nama: "Tiang enggang", kamera: [8, 11, 15], lihat: [0, 11, 16], teks: "Burung enggang adalah lambang penting bagi masyarakat Dayak." },
  { nama: "Kios kerajinan", kamera: [-17, 4, 14], lihat: [-30, 2.3, 14], teks: "Kios kerajinan: manik-manik, anjat rotan, dan topi." },
  { nama: "Rumah kios", kamera: [-13, 7, 1], lihat: [-30, 3.5, -1], teks: "Cendera mata juga dijajakan di rumah beratap susun." },
  { nama: "Gerbang", kamera: [15, 6, 7], lihat: [15, 3.5, 29], teks: "Gerbang beratap dan pos jaga di dekat jalan masuk." },
];

export default function Pampang3D() {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 90, 240);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 600);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 5;
    kontrol.maxDistance = 70;
    kontrol.maxPolarAngle = Math.PI / 2.05;

    scene.add(createRealisticSky({ coverage: 0.75 }));
    scene.add(new THREE.HemisphereLight("#e8f2ff", "#5a5040", 1.6));
    const matahari = new THREE.DirectionalLight("#fff1d0", 1.8);
    matahari.position.set(25, 45, 30);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50 });
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const tekstur: THREE.Texture[] = [];
    function lukis(l: number, t: number, gambar: (g: CanvasRenderingContext2D) => void) {
      const kanvas = document.createElement("canvas");
      kanvas.width = l;
      kanvas.height = t;
      gambar(kanvas.getContext("2d")!);
      const tx = new THREE.CanvasTexture(kanvas);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.anisotropy = 8;
      tekstur.push(tx);
      return tx;
    }
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, peta?: THREE.Texture) {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna, map: peta ?? null, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, warna: string, x: number, y: number, z: number, peta?: THREE.Texture) =>
      benda(new THREE.BoxGeometry(l, t, p), warna, x, y, z, peta);

    // halaman paving dengan garis merah muda
    const paving = lukis(256, 256, (g) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = ["#9b978f", "#a8a49b", "#8c8981"][Math.floor(acak(x * 17 + y) * 3)];
          g.fillRect(x * 32 + (y % 2) * 16 - 16, y * 16, 30, 14);
        }
    });
    paving.repeat.set(14, 14);
    benda(new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), "#ffffff", 0, 0, 0, paving);
    for (const x of [-1.2, 1.2]) balok(0.7, 0.04, 40, "#b9857f", x, 0.03, 6);
    for (const z of [-4, 8, 20]) balok(52, 0.03, 0.7, "#b9857f", 0, 0.025, z);
    // kanstin biru putih
    for (let x = -26; x <= 26; x += 1.5) {
      if (Math.abs(x) < 3) continue;
      for (const z of [-11.5, 27]) balok(1.5, 0.35, 0.4, Math.round(x / 1.5) % 2 ? "#2d5da8" : "#eeeeea", x, 0.18, z);
    }

    // ukiran Dayak: sulur melengkung kuning-putih di atas hitam
    const ukiran = lukis(512, 128, (g) => {
      g.fillStyle = "#17130f";
      g.fillRect(0, 0, 512, 128);
      g.lineCap = "round";
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          g.strokeStyle = s < 0 ? "#f1ead8" : "#e2b23c";
          g.lineWidth = 9;
          g.beginPath();
          for (let a = 0; a < 11; a += 0.2) {
            const r = 40 - a * 3.3;
            const px = 64 + i * 128 + s * (28 - Math.cos(a) * r * 0.7);
            const py = 64 + s * Math.sin(a) * r;
            if (a === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.stroke();
        }
      g.fillStyle = "#a3291f";
      g.fillRect(0, 0, 512, 8);
      g.fillRect(0, 120, 512, 8);
    });
    const sirap = lukis(256, 256, (g) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 17; x++) {
          g.fillStyle = ["#4a3f36", "#3a322b", "#564a3f"][Math.floor(acak(x * 31 + y * 7) * 3)];
          g.fillRect(x * 16 - (y % 2) * 8, y * 16, 15, 15);
        }
    });
    sirap.repeat.set(0.25, 0.25);

    // atap pelana dengan sirap kayu
    function atap(lebar: number, dalam: number, tinggi: number, x: number, y: number, z: number) {
      const bentuk = new THREE.Shape()
        .moveTo(-dalam / 2, 0).lineTo(0, tinggi).lineTo(dalam / 2, 0).lineTo(-dalam / 2, 0);
      const g = new THREE.ExtrudeGeometry(bentuk, { depth: lebar, bevelEnabled: false });
      g.translate(0, 0, -lebar / 2);
      g.rotateY(Math.PI / 2);
      benda(g, "#ffffff", x, y, z, sirap);
    }
    // hiasan sulur di bubungan atap
    function sulur(x: number, y: number, z: number, ukuran: number) {
      for (const s of [-1, 1]) {
        const titik = Array.from({ length: 30 }, (_, i) => {
          const a = i * 0.3, r = 1 - i / 36;
          return new THREE.Vector3(s * (1.1 - Math.cos(a) * r), Math.sin(a) * r + 0.7, 0).multiplyScalar(ukuran);
        });
        benda(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 40, 0.12 * ukuran, 6), "#2b241e", x, y, z);
      }
    }

    // rumah Lamin panjang di atas tiang
    for (let x = -23; x <= 23; x += 3.3)
      for (const z of [-14, -18, -22]) balok(0.45, 2, 0.45, "#3b2a1c", x, 1, z);
    balok(48, 0.4, 10, "#5b4029", 0, 2, -18);
    balok(46, 3, 7, "#4a3422", 0, 3.7, -19);
    for (let x = -23; x <= 23; x += 3.3) balok(0.35, 3.4, 0.35, "#6b4a2b", x, 3.9, -13.2);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) balok(6.6, 1.5, 0.2, "#ffffff", s * (6.6 + i * 6.8), 3, -13, ukiran);
    atap(50, 12, 4.8, 0, 5.3, -18);
    atap(18, 10, 4.2, 0, 8, -19);
    atap(7, 5, 2.2, 0, 5.4, -12);
    balok(6, 0.8, 0.2, "#ffffff", 0, 5.9, -9.6, ukiran);
    for (const x of [-22, 22]) sulur(x, 10.1, -18, 1.1);
    for (const x of [-7, 0, 7]) sulur(x, 12.2, -19, 1.2);
    for (let i = 0; i < 6; i++) balok(4, 0.3, 0.6, "#6b4a2b", 0, 0.3 + i * 0.36, -10 - i * 0.55);

    // tiang tinggi berukir dengan burung enggang
    benda(new THREE.CylinderGeometry(0.25, 0.5, 13, 8), "#ffffff", 0, 6.5, 16, ukiran);
    benda(new THREE.SphereGeometry(0.8, 14, 10), "#17130f", 0, 13.5, 16).scale.set(1.5, 0.9, 0.8);
    benda(new THREE.SphereGeometry(0.42, 12, 10), "#17130f", 1.2, 14.5, 16);
    benda(new THREE.ConeGeometry(0.26, 1.6, 8), "#e8b02a", 2.2, 14.35, 16).rotation.z = -Math.PI / 2 - 0.15;
    benda(new THREE.ConeGeometry(0.2, 1, 6), "#d8461f", 1.6, 14.95, 16).rotation.z = -Math.PI / 2 + 0.3;
    for (const s of [-1, 1]) balok(1.3, 0.12, 2.6, "#17130f", -0.2, 14, 16 + s * 1.6).rotation.x = -s * 0.4;
    balok(2.4, 0.15, 0.9, "#f1ead8", -2, 13.3, 16).rotation.z = 0.25;

    // kelompok bangunan: bagian depan menghadap +z lalu diputar
    function kelompok(x: number, z: number, putar: number) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = putar;
      scene.add(g);
      const taruh = (geo: THREE.BufferGeometry, warna: string, px: number, py: number, pz: number, peta?: THREE.Texture) => {
        const m = benda(geo, warna, px, py, pz, peta);
        g.add(m);
        return m;
      };
      const kotak = (l: number, t: number, p: number, warna: string, px: number, py: number, pz: number, peta?: THREE.Texture) =>
        taruh(new THREE.BoxGeometry(l, t, p), warna, px, py, pz, peta);
      const limas = (l: number, t: number, p: number, py: number) => {
        const m = taruh(new THREE.CylinderGeometry(0.3, 0.707, 1, 4, 1).rotateY(Math.PI / 4), "#ffffff", 0, py, 0, sirap);
        m.scale.set(l, t, p);
      };
      return { taruh, kotak, limas };
    }
    function papanNama(teks: string, latar: string, huruf: string) {
      return lukis(512, 128, (g) => {
        g.fillStyle = latar;
        g.fillRect(0, 0, 512, 128);
        g.fillStyle = huruf;
        g.font = "bold 58px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(teks, 256, 66);
      });
    }
    const motifKain = lukis(128, 128, (g) => {
      g.fillStyle = "#a33a3f";
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#e9c9b0";
      for (let y = 8; y < 128; y += 16)
        for (let x = 8 + (y % 32 ? 8 : 0); x < 128; x += 16) g.fillRect(x, y, 4, 4);
    });
    const manik = ["#c0392b", "#e2b23c", "#2e7d5b", "#f1ead8", "#2d5da8", "#17130f"];

    // isi kios: rak, gantungan manik, anjat rotan, topi, dan meja dagangan
    function dagangan(k: ReturnType<typeof kelompok>, lebar: number, benih: number) {
      k.kotak(lebar, 3.2, 0.2, "#3a2a1d", 0, 1.6, -2);
      for (const y of [1.1, 2]) {
        k.kotak(lebar - 0.4, 0.1, 0.7, "#7a5533", 0, y, -1.6);
        for (let x = -lebar / 2 + 0.6; x < lebar / 2 - 0.4; x += 0.65) {
          const n = benih + x * 7 + y * 13;
          k.taruh(new THREE.CylinderGeometry(0.16, 0.24, 0.25 + acak(n) * 0.3, 10), ["#b98a4e", "#8a6440", "#c9a56b"][Math.floor(acak(n + 1) * 3)], x, y + 0.25, -1.55);
        }
      }
      for (let x = -lebar / 2 + 0.4; x < lebar / 2 - 0.3; x += 0.42) {
        const n = benih + Math.round(x * 100), panjang = 4 + Math.floor(acak(n) * 6);
        for (let j = 0; j < panjang; j++)
          k.taruh(new THREE.SphereGeometry(0.055, 6, 5), manik[Math.floor(acak(n + j) * 6)], x, 3.15 - j * 0.11, -1.2);
      }
      for (let i = 0; i < 4; i++) {
        const x = -lebar / 2 + 1 + i * ((lebar - 2) / 3);
        if (i % 2) k.taruh(new THREE.ConeGeometry(0.55, 0.3, 16), "#d9b878", x, 2.7, -0.4);
        else {
          k.taruh(new THREE.CylinderGeometry(0.3, 0.24, 0.6, 12), "#b98a4e", x, 2.45, -0.4);
          k.taruh(new THREE.TorusGeometry(0.3, 0.05, 6, 16), "#a3291f", x, 2.65, -0.4).rotation.x = Math.PI / 2;
        }
      }
    }
    function meja(k: ReturnType<typeof kelompok>, x: number, z: number, merah: boolean, benih: number) {
      k.kotak(2.8, 1, 1.1, merah ? "#ffffff" : "#e9ebee", x, 0.6, z, merah ? motifKain : undefined);
      for (let i = 0; i < 24; i++)
        k.taruh(new THREE.DodecahedronGeometry(0.09 + acak(benih + i) * 0.09), ["#8a6440", "#c9a56b", "#5c7a3a", "#a3291f"][i % 4],
          x - 1.2 + (i % 8) * 0.34, 1.2, z - 0.3 + Math.floor(i / 8) * 0.3);
    }

    // rumah kios beratap susun
    const rumah = kelompok(-30, -1, Math.PI / 2);
    for (const x of [-5.5, -2, 2, 5.5]) rumah.kotak(0.3, 3.4, 0.3, "#5a3f28", x, 1.7, 2.6);
    rumah.kotak(11.4, 3.4, 0.2, "#d8c48f", 0, 1.7, -2.3);
    for (const x of [-4, 4]) {
      rumah.kotak(1.8, 1.5, 0.1, "#2b2119", x, 2, -2.15);
      for (const dx of [-0.45, 0, 0.45]) rumah.kotak(0.08, 1.5, 0.08, "#8a6440", x + dx, 2, -2.08);
    }
    rumah.kotak(1.6, 2.6, 0.1, "#2b2119", 0.6, 1.3, -2.15);
    rumah.limas(15, 2.2, 8.5, 4.5);
    rumah.limas(9, 3.2, 5.5, 6.9);
    meja(rumah, 3, 3.4, false, 5);
    meja(rumah, 6, 3.4, true, 40);
    meja(rumah, -3.5, 3.4, true, 80);
    for (let i = 0; i < 30; i++)
      rumah.taruh(new THREE.SphereGeometry(0.08, 6, 5), manik[i % 6], -1.5 + (i % 10) * 0.2, 3 - Math.floor(i / 10) * 0.3, 2.5);
    // penjual duduk
    rumah.kotak(0.7, 0.5, 0.6, "#7a5533", -1, 0.4, 2.8);
    rumah.taruh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 8), "#8e5ba8", -1, 1.2, 2.8);
    rumah.taruh(new THREE.SphereGeometry(0.27, 14, 12), "#d9a277", -1, 2, 2.8);
    rumah.taruh(new THREE.ConeGeometry(0.4, 0.22, 16), "#f1ead8", -1, 2.3, 2.8);

    // Art Shop di kiri, kios tambahan di kanan
    const kios = [
      { x: -30, z: 14, putar: Math.PI / 2, nama: "ART SHOP" },
      { x: 30, z: 1, putar: -Math.PI / 2, nama: "KERAJINAN DAYAK" },
      { x: 30, z: 14, putar: -Math.PI / 2, nama: "CENDERA MATA" },
    ];
    kios.forEach((d, i) => {
      const k = kelompok(d.x, d.z, d.putar);
      for (const x of [-4.8, -1.6, 1.6, 4.8]) k.kotak(0.22, 3.4, 0.22, "#5a3f28", x, 1.7, 2);
      dagangan(k, 10, i * 101);
      k.limas(13, 2.3, 7, 4.5);
      k.kotak(3.6, 0.8, 0.12, "#ffffff", 0, 3.2, 2.6, papanNama(d.nama, "#e9e2cc", "#2f5a32"));
      meja(k, -3, 1.4, i % 2 === 0, i * 30);
      meja(k, 2.8, 1.4, i % 2 === 1, i * 57);
    });

    // sepeda motor biru di depan Art Shop
    const motor = kelompok(-25.2, 13, Math.PI / 2);
    for (const x of [-0.9, 0.9]) {
      motor.taruh(new THREE.TorusGeometry(0.45, 0.13, 10, 20), "#141414", x, 0.58, 0);
      motor.taruh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10), "#b9bcc0", x, 0.58, 0).rotation.x = Math.PI / 2;
    }
    motor.kotak(1.3, 0.45, 0.42, "#2463b8", -0.2, 0.95, 0);
    motor.kotak(0.9, 0.16, 0.4, "#17130f", -0.45, 1.27, 0);
    motor.kotak(0.3, 1, 0.42, "#2463b8", 0.68, 1.15, 0).rotation.z = 0.3;
    motor.kotak(0.08, 0.08, 0.9, "#17130f", 0.5, 1.75, 0);

    // gerbang beratap dengan hiasan bubungan
    const gerbang = kelompok(13, 29, Math.PI);
    for (const x of [-3.6, -2.7, 2.7, 3.6]) gerbang.kotak(0.4, 6, 0.4, "#4f3823", x, 3, 0);
    gerbang.kotak(8, 0.4, 0.6, "#5a3f28", 0, 5.8, 0);
    gerbang.limas(12, 1.6, 3.5, 6.8);
    for (let i = -4; i <= 4; i++) {
      const hias = gerbang.taruh(new THREE.TorusGeometry(0.3, 0.06, 6, 16, Math.PI * 1.6), "#e9e2cc", i * 0.65, 7.85, 0);
      hias.rotation.z = i % 2 ? 0.6 : 2.6;
    }
    // pos jaga kuning
    const pos = kelompok(20, 28, Math.PI);
    pos.kotak(3, 0.4, 2.8, "#d9b566", 0, 0.2, 0);
    pos.kotak(2.5, 3, 2.3, "#e8c873", 0, 1.9, 0);
    pos.kotak(0.95, 2.2, 0.1, "#4a2a20", -0.4, 1.5, 1.18);
    pos.kotak(0.7, 1.1, 0.1, "#5a3a2a", 0.65, 2.1, 1.18);
    pos.kotak(0.6, 0.35, 0.05, "#ffffff", -0.4, 2.2, 1.25, papanNama("POS JAGA", "#f4f4ee", "#a3291f"));
    pos.limas(4.6, 1.4, 4.2, 4.1);
    // pagar besi di depan
    for (let x = -24; x <= 7; x += 0.55) balok(0.08, 1.8, 0.08, "#23231f", x, 0.9, 29);
    for (const y of [0.5, 1.6]) balok(31, 0.1, 0.1, "#23231f", -8.5, y, 29);
    for (let x = -24; x <= 7; x += 4.4) balok(0.4, 2.3, 0.4, "#d9b566", x, 1.15, 29);

    // pohon dan pinang di belakang
    for (let i = 0; i < 90; i++) {
      const x = -60 + acak(i + 1) * 120;
      const z = i % 2 ? -32 - acak(i + 2) * 30 : 32 + acak(i + 2) * 22;
      const t = 4 + acak(i + 3) * 5;
      benda(new THREE.CylinderGeometry(0.2, 0.35, t, 6), "#6b5a45", x, t / 2, z);
      for (let j = 0; j < 4; j++)
        benda(new THREE.IcosahedronGeometry(1.3 + acak(i * 5 + j), 1), ["#2f5522", "#47702a", "#5c8231"][(i + j) % 3],
          x + (acak(i + j * 9) - 0.5) * 3, t + acak(i + j * 7) * 2, z + (acak(i + j * 3) - 0.5) * 3);
    }

    // penari: selang-seling cewek dan cowok
    const lengan: { sendi: THREE.Group; sisi: number; fase: number }[] = [];
    const penari = [-4.8, -1.6, 1.6, 4.8].map((x, i) => {
      const cewek = i % 2 === 0;
      const orang = new THREE.Group();
      orang.position.set(x, 0, -4);
      scene.add(orang);
      const pasang = (g: THREE.BufferGeometry, warna: string, px: number, py: number, pz = 0, induk: THREE.Object3D = orang, peta?: THREE.Texture) => {
        const m = benda(g, warna, px, py, pz, peta);
        induk.add(m);
        return m;
      };
      const bola = (r: number) => new THREE.SphereGeometry(r, 16, 12);
      const kapsul = (r: number, t: number) => new THREE.CapsuleGeometry(r, t, 4, 8);
      const kulit = "#d9a277", hitam = "#17130f", kuning = "#e2b23c", merah = "#a3291f";

      // kaki dan pakaian bawah
      for (const sisi of [-1, 1]) {
        pasang(kapsul(0.12, 0.9), kulit, sisi * 0.2, 0.6);
        pasang(bola(0.15), kulit, sisi * 0.2, 0.1, 0.08).scale.set(1, 0.6, 1.5);
      }
      if (cewek) pasang(new THREE.CylinderGeometry(0.33, 0.55, 1.15, 16), "#ffffff", 0, 0.95, 0, orang, ukiran);
      else {
        pasang(new THREE.CylinderGeometry(0.33, 0.4, 0.45, 16), hitam, 0, 1.3);
        pasang(new THREE.BoxGeometry(0.36, 0.85, 0.06), "#ffffff", 0, 0.82, 0.36, orang, ukiran);
      }
      // badan: cewek berbaju, cowok berompi terbuka
      pasang(new THREE.CylinderGeometry(cewek ? 0.3 : 0.42, 0.3, 0.85, 16), cewek ? hitam : kulit, 0, 1.92);
      pasang(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 16), kuning, 0, 1.52);
      if (!cewek) for (const sisi of [-1, 1]) pasang(new THREE.BoxGeometry(0.24, 0.8, 0.1), merah, sisi * 0.24, 1.95, 0.33);
      pasang(new THREE.TorusGeometry(0.2, 0.035, 8, 20), cewek ? kuning : "#f4f1e8", 0, 2.18, 0.28).rotation.x = -0.4;

      // kepala dan wajah
      pasang(new THREE.CylinderGeometry(0.11, 0.12, 0.2, 10), kulit, 0, 2.4);
      pasang(bola(0.32), kulit, 0, 2.72);
      for (const sisi of [-1, 1]) {
        pasang(bola(0.06), "#ffffff", sisi * 0.11, 2.76, 0.285).scale.z = 0.4;
        pasang(bola(0.032), hitam, sisi * 0.11, 2.76, 0.315);
        pasang(new THREE.BoxGeometry(0.13, cewek ? 0.022 : 0.045, 0.02), hitam, sisi * 0.11, 2.85, 0.3).rotation.z = -sisi * 0.12;
        pasang(bola(0.07), kulit, sisi * 0.31, 2.72);
        if (cewek) {
          pasang(new THREE.TorusGeometry(0.08, 0.02, 6, 14), kuning, sisi * 0.33, 2.56);
          pasang(bola(0.05), "#d9736a", sisi * 0.18, 2.66, 0.26).scale.z = 0.3;
        }
      }
      pasang(bola(0.045), "#c48d64", 0, 2.69, 0.32);
      pasang(new THREE.TorusGeometry(0.08, 0.018, 6, 14, Math.PI), "#9b2f2a", 0, 2.63, 0.3).rotation.z = Math.PI;
      // rambut: panjang untuk cewek, pendek untuk cowok
      pasang(new THREE.SphereGeometry(0.34, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.36), hitam, 0, 2.74, -0.02).rotation.x = -0.2;
      pasang(bola(0.3), hitam, 0, 2.77, -0.09);
      if (cewek) pasang(kapsul(0.23, 0.75), hitam, 0, 2.3, -0.24).scale.z = 0.55;

      // ikat kepala dan bulu enggang
      pasang(new THREE.CylinderGeometry(0.34, 0.34, 0.13, 18, 1, true), cewek ? kuning : merah, 0, 2.95);
      for (const dx of cewek ? [-0.18, 0, 0.18] : [-0.09, 0.09]) {
        const t = cewek ? 0.55 : 1;
        pasang(new THREE.ConeGeometry(0.06, t, 6), "#f4f1e8", dx, 3.02 + t / 2).rotation.z = -dx;
        pasang(new THREE.ConeGeometry(0.03, t * 0.25, 6), hitam, dx * (1 + t / 2), 3.04 + t * 0.9).rotation.z = -dx;
      }

      // tangan kanan dan kiri: lengan atas, lengan bawah, telapak, jari, kipas bulu
      for (const sisi of [-1, 1]) {
        const sendi = new THREE.Group();
        sendi.position.set(sisi * (cewek ? 0.34 : 0.44), 2.18, 0);
        orang.add(sendi);
        lengan.push({ sendi, sisi, fase: i });
        const ruas = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
          const awal = new THREE.Vector3(ax * sisi, ay, az), akhir = new THREE.Vector3(bx * sisi, by, bz);
          const arah = akhir.clone().sub(awal);
          const m = pasang(kapsul(0.085, arah.length()), kulit, 0, 0, 0, sendi);
          m.position.copy(awal).addScaledVector(arah, 0.5);
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
        };
        ruas(0, 0, 0, 0.45, -0.35, 0.05);
        ruas(0.45, -0.35, 0.05, 0.85, -0.12, 0.3);
        pasang(bola(0.11), kulit, sisi * 0.91, -0.08, 0.34, sendi).scale.z = 0.6;
        for (let j = 0; j < 4; j++)
          pasang(kapsul(0.025, 0.11), kulit, sisi * (0.86 + j * 0.045), 0.05, 0.35, sendi).rotation.z = -sisi * (j * 0.18 - 0.15);
        pasang(kapsul(0.03, 0.09), kulit, sisi * 0.82, -0.04, 0.38, sendi).rotation.z = sisi * 0.9;
        for (let j = -3; j <= 3; j++) {
          const bulu = pasang(new THREE.ConeGeometry(0.055, 0.65, 4), j % 2 ? "#f4f1e8" : hitam,
            sisi * 0.91 - Math.sin(j * 0.25) * 0.38, -0.08 + Math.cos(j * 0.25) * 0.38, 0.29, sendi);
          bulu.rotation.z = j * 0.25;
        }
      }
      return orang;
    });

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
    let bergerak = false;
    terbang.current = (i) => {
      tujuan.fromArray(TUR[i].kamera);
      pandang.fromArray(TUR[i].lihat);
      bergerak = true;
      setAktif(i);
    };
    kontrol.addEventListener("start", () => { bergerak = false; });

    renderer.setAnimationLoop((ms) => {
      penari.forEach((p, i) => {
        p.rotation.y = Math.sin(ms / 1100 + i) * 0.5;
        p.position.y = Math.abs(Math.sin(ms / 450 + i)) * 0.12;
      });
      lengan.forEach(({ sendi, sisi, fase }) => {
        sendi.rotation.z = sisi * Math.sin(ms / 600 + fase + sisi) * 0.25;
      });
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
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      tekstur.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">{TUR[aktif].teks}</p>
        <div className="flex flex-wrap justify-center gap-1.5">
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