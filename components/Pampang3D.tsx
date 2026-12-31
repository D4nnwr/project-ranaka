"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";
import { buatManusia } from "./manusia";
import { ACARA, buatUpacara } from "./upacara";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const TUR = [
  { nama: "Halaman", kamera: [6, 14, 42], lihat: [0, 4, -8], teks: "Desa budaya masyarakat Dayak Kenyah di Samarinda." },
  { nama: "Rumah Lamin", kamera: [0, 7, 12], lihat: [0, 5, -18], teks: "Lamin adalah rumah panjang adat untuk berkumpul dan menggelar acara." },
  { nama: "Ukiran", kamera: [-11, 4, -3], lihat: [-11, 3, -14], teks: "Ukiran melengkung khas Dayak menghiasi dinding dan atap." },
  { nama: "Tarian", kamera: [1, 3.5, 5], lihat: [0, 2.1, -4], teks: "Penari putri dan putra dengan hiasan bulu enggang." },
  { nama: "Tiang enggang", kamera: [8, 11, 15], lihat: [0, 11, 16], teks: "Burung enggang adalah lambang penting bagi masyarakat Dayak." },
  { nama: "Burung enggang", kamera: [-5.2, 5.2, 20.5], lihat: [-8, 4.3, 16], teks: "Enggang berparuh besar dengan tanduk di atasnya dan ekor putih bergaris hitam." },
  { nama: "Seluruh desa", kamera: [38, 40, 72], lihat: [0, 0, -4], teks: "Desa dikelilingi rumah panggung, lumbung, kebun, dan hutan." },
  { nama: "Kios kerajinan", kamera: [-17, 4, 14], lihat: [-30, 2.3, 14], teks: "Kios kerajinan: manik-manik, anjat rotan, dan topi." },
  { nama: "Rumah kios", kamera: [-13, 7, 1], lihat: [-30, 3.5, -1], teks: "Cendera mata juga dijajakan di rumah beratap susun." },
  { nama: "Gerbang", kamera: [15, 6, 7], lihat: [15, 3.5, 29], teks: "Gerbang beratap dan pos jaga di dekat jalan masuk." },
];

export default function Pampang3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const jalanJalan = useRef<() => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki, -2 = melihat acara
  const [acara, setAcara] = useState(-1); // upacara/tari yang sedang digelar, -1 = tarian biasa
  const gelar = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#cfdfe6", 0.0052);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 600);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 5;
    kontrol.maxDistance = 120;
    kontrol.maxPolarAngle = Math.PI / 2.05;

    scene.add(createRealisticSky({ coverage: 0.75 }));
    scene.add(new THREE.HemisphereLight("#eef6ff", "#7d7258", 1.7));
    const matahari = new THREE.DirectionalLight("#ffe6b8", 2.5);
    matahari.position.set(25, 45, 30);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50 });
    matahari.shadow.bias = -0.0008;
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
    // serat kayu (terang, supaya warna aslinya tetap keluar)
    const teksPapan = lukis(256, 256, (g) => {
      g.fillStyle = "#dbd5cc";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = ["#8f867a", "#ffffff", "#6d6459", "#b9ab98"][i % 4];
        g.fillRect(acak(i + 1) * 256, acak(i + 2) * 256, 8 + acak(i + 3) * 42, 1 + acak(i + 4) * 2.5);
      }
    });
    const KAYU = new Set(["#3b2a1c", "#5b4029", "#4a3422", "#6b4a2b", "#5a3f28", "#7a5533", "#4f3823", "#3a2a1d", "#8a6440", "#4a2a20"]);
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, peta?: THREE.Texture) {
      const kayunya = !peta && KAYU.has(warna), timbul = kayunya ? teksPapan : peta?.name === "sirap" ? peta : null;
      const m = new THREE.Mesh(g, timbul
        ? new THREE.MeshStandardMaterial({ color: warna, map: timbul, bumpMap: timbul, bumpScale: 3, roughness: 0.95, side: THREE.DoubleSide })
        : new THREE.MeshLambertMaterial({ color: warna, map: peta ?? null, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, warna: string, x: number, y: number, z: number, peta?: THREE.Texture) =>
      benda(new THREE.BoxGeometry(l, t, p), warna, x, y, z, peta);

    // halaman paving dengan garis merah muda
    const paving = lukis(256, 256, (g) => {
      g.fillStyle = "#77736a"; // nat; tanpa ini celah paving jadi hitam
      g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = ["#9b978f", "#a8a49b", "#8c8981"][Math.floor(acak(x * 17 + y) * 3)];
          g.fillRect(x * 32 + (y % 2) * 16 - 16, y * 16, 30, 14);
        }
      for (let i = 0; i < 3500; i++) { // bintik dan lumut
        g.fillStyle = ["rgba(255,255,255,0.18)", "rgba(0,0,0,0.2)", "rgba(90,110,50,0.25)"][i % 3];
        g.fillRect(acak(i + 2) * 256, acak(i + 9) * 256, 2, 2);
      }
    });
    paving.repeat.set(12, 12);
    benda(new THREE.PlaneGeometry(72, 72).rotateX(-Math.PI / 2), "#ffffff", 0, 0, 0, paving);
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
          g.fillStyle = "rgba(255,235,200,0.14)";
          g.fillRect(x * 16 - (y % 2) * 8 + 3, y * 16 + 1, 2, 12);
          g.fillStyle = "rgba(0,0,0,0.45)";
          g.fillRect(x * 16 - (y % 2) * 8, y * 16 + 12, 15, 3);
        }
    });
    sirap.name = "sirap";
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

    // burung enggang: paruh besar, tanduk, ekor putih bergaris hitam
    const geoSayap = new THREE.CircleGeometry(1, 14).scale(0.5, 0.5, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2);
    function sayapKepak(induk: THREE.Object3D, lebar: number, dalam: number, warna: string) {
      return [1, -1].map((sisi) => {
        const poros = new THREE.Group();
        const m = new THREE.Mesh(geoSayap, new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
        m.scale.set(lebar, 1, dalam);
        m.castShadow = true;
        poros.add(m);
        poros.scale.x = sisi;
        induk.add(poros);
        return poros;
      });
    }
    function enggang(skala: number, bentang: boolean) {
      const g = new THREE.Group();
      g.scale.setScalar(skala);
      scene.add(g);
      const hitam = "#161514";
      const bagian = (geo: THREE.BufferGeometry, w: string, x: number, y: number, z: number) => {
        const m = benda(geo, w, x, y, z);
        g.add(m);
        return m;
      };
      const lonjong = (w: string, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
        const m = bagian(new THREE.SphereGeometry(1, 16, 12), w, x, y, z);
        m.scale.set(rx, ry, rz);
        return m;
      };
      lonjong(hitam, 0, 0, 0, 0.34, 0.36, 0.7);
      lonjong("#f2eee4", 0, -0.18, -0.25, 0.25, 0.22, 0.4);
      lonjong(hitam, 0, 0.38, 0.5, 0.17, 0.3, 0.19).rotation.x = 0.5;
      lonjong(hitam, 0, 0.62, 0.68, 0.21, 0.2, 0.23);
      for (const sisi of [-1, 1]) lonjong("#c62f1e", sisi * 0.17, 0.66, 0.78, 0.05, 0.05, 0.05);
      for (const [y, r, w, pj] of [[0.6, 0.13, "#f4c531", 0.85], [0.75, 0.11, "#e8701c", 0.5]] as const) {
        const paruh = new THREE.ConeGeometry(r, pj, 10, 6).rotateX(Math.PI / 2);
        const p = paruh.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getZ(i) / pj + 0.5;
          p.setY(i, p.getY(i) - u * u * 0.22);
        }
        paruh.computeVertexNormals();
        bagian(paruh, w, 0, y, 0.84 + pj / 2);
      }
      for (const [w, z, pj] of [["#f2eee4", -0.95, 0.5], [hitam, -1.32, 0.28], ["#f2eee4", -1.6, 0.3]] as const)
        bagian(new THREE.BoxGeometry(0.34, 0.05, pj), w, 0, -0.02, z);
      for (const sisi of [-1, 1]) bagian(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 6), "#6b6252", sisi * 0.13, -0.42, 0.05);
      let sayap: THREE.Group[] = [];
      if (bentang) sayap = sayapKepak(g, 2, 0.8, hitam);
      else for (const sisi of [-1, 1]) lonjong("#232220", sisi * 0.31, 0.03, -0.1, 0.07, 0.24, 0.62);
      return { g, sayap };
    }
    const patung = enggang(1.9, true);
    patung.g.position.set(0, 13.8, 16);
    patung.g.rotation.y = Math.PI / 2;
    patung.sayap.forEach((p, j) => (p.rotation.z = (j ? -1 : 1) * 0.45));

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

    // ---------- alam sekeliling: tanah berbukit, jalan, hutan ----------
    const halus = THREE.MathUtils.smoothstep;
    const bukit = (x: number, z: number) => halus(Math.hypot(x, z), 85, 150) * (19 + Math.sin(x * 0.05) * 7 + Math.cos(z * 0.07) * 6);
    const rumputTanah = lukis(256, 256, (g) => {
      g.fillStyle = "#5f7d30";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = ["#7a9a3c", "#4c6a26", "#8f9a4c", "#8a7a48"][i % 4];
        g.fillRect(acak(i) * 256, acak(i + 1) * 256, 3, 3);
      }
    });
    rumputTanah.repeat.set(40, 40);
    const tanah = new THREE.PlaneGeometry(400, 400, 160, 160).rotateX(-Math.PI / 2);
    const titik = tanah.attributes.position;
    for (let i = 0; i < titik.count; i++) titik.setY(i, bukit(titik.getX(i), titik.getZ(i)) - 0.05);
    tanah.computeVertexNormals();
    benda(tanah, "#ffffff", 0, 0, 0, rumputTanah).castShadow = false;
    // jalan desa dan setapak dari gerbang
    balok(170, 0.06, 8, "#8f8a80", 0, 0.01, 40);
    for (let x = -82; x < 84; x += 5) balok(2.2, 0.02, 0.18, "#f1ead8", x, 0.06, 40);
    balok(4.4, 0.08, 9, "#a08660", 13, 0.02, 32);

    const gambarDaun = lukis(256, 256, (g) => {
      for (let i = 0; i < 170; i++) {
        const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 106;
        const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, p = acak(i + 7) * 3.14;
        g.fillStyle = ["#ffffff", "#d8e8c8", "#b4c8a0", "#eef6d8"][i % 4];
        g.beginPath();
        g.ellipse(x, y, 19, 7.5, p, 0, 6.29);
        g.fill();
        g.strokeStyle = "#90a878";
        g.beginPath();
        g.moveTo(x - Math.cos(p) * 17, y - Math.sin(p) * 17);
        g.lineTo(x + Math.cos(p) * 17, y + Math.sin(p) * 17);
        g.stroke();
      }
    });
    const waktu = { value: 0 };
    function berangin<T extends THREE.Material>(m: T): T {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uWaktu = waktu;
        sh.vertexShader = "uniform float uWaktu;\n" + sh.vertexShader.replace("#include <begin_vertex>",
          `#include <begin_vertex>
          float fase = instanceMatrix[3].x*0.35 + instanceMatrix[3].z*0.27;
          transformed.x += sin(uWaktu*1.4 + fase + position.y*2.0)*0.07;
          transformed.z += cos(uWaktu*1.1 + fase)*0.05;`);
        // sisi belakang daun tetap kena cahaya, tidak jadi hitam
        sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif");
      };
      return m;
    }
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(3, 3).rotateX(-0.55).rotateY((i * Math.PI) / 3)));
    const atas = kartu.attributes.normal;
    for (let i = 0; i < atas.count; i++) atas.setXYZ(i, 0, 1, 0);
    const bahanDaun = berangin(new THREE.MeshLambertMaterial({ map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#0d1a06" }));
    const hijau = ["#2f5c22", "#44762a", "#5e8c33", "#7fa644"];
    const o = new THREE.Object3D(), c = new THREE.Color();
    const POHON = 750, PER = 14;
    const daun = new THREE.InstancedMesh(kartu, bahanDaun, POHON * PER);
    const kayu = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 1, 1, 8).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({ color: "#8d7a62", map: teksPapan, roughness: 1 }), POHON);
    let jp = 0;
    for (let i = 0; i < 4000 && jp < POHON; i++) {
      const x = (acak(i + 1) - 0.5) * 250, z = (acak(i + 2) - 0.5) * 250;
      const terisi = (Math.abs(x) < 58 && z > -30 && z < 47) || (Math.abs(z - 40) < 8);
      if (terisi || Math.hypot(x, z) > 130) continue;
      const t = 6 + acak(i + 3) * 8, y = bukit(x, z);
      o.position.set(x, y - 0.3, z);
      o.rotation.set(0, acak(i) * 6.28, 0);
      o.scale.set(0.3, t, 0.3);
      o.updateMatrix();
      kayu.setMatrixAt(jp, o.matrix);
      for (let j = 0; j < PER; j++) {
        const n = jp * PER + j;
        o.position.set(x + (acak(n + 1) - 0.5) * 5, y + t + (acak(n + 2) - 0.6) * 3.5, z + (acak(n + 3) - 0.5) * 5);
        o.rotation.set(0, acak(n) * 6.28, 0);
        o.scale.setScalar(0.7 + acak(n + 4) * 0.7);
        o.updateMatrix();
        daun.setMatrixAt(n, o.matrix);
        daun.setColorAt(n, c.set(hijau[n % 4]));
      }
      jp++;
    }
    kayu.count = jp;
    daun.count = jp * PER;
    kayu.castShadow = daun.castShadow = true;
    scene.add(kayu, daun);
    // hutan jauh di perbukitan
    const jauh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), 2600);
    for (let i = 0; i < 2600; i++) {
      const a = acak(i + 1100) * 6.28, d = 115 + acak(i + 1101) * 70, x = Math.cos(a) * d, z = Math.sin(a) * d;
      const sk = Math.abs(z - 40) < 9 ? 0 : 2.5 + acak(i + 1102) * 3;
      o.position.set(x, bukit(x, z) + sk, z);
      o.rotation.set(0, acak(i) * 6.28, 0);
      o.scale.set(sk, sk * (1 + acak(i + 1103)), sk);
      o.updateMatrix();
      jauh.setMatrixAt(i, o.matrix);
      jauh.setColorAt(i, c.set(hijau[i % 4]));
    }
    scene.add(jauh);
    // rumput dan bunga di luar halaman
    const helaiRumput = mergeGeometries([-1, 0, 1].map((q) =>
      new THREE.ConeGeometry(0.04, 0.7, 3).translate(0, 0.35, 0).rotateZ(-q * 0.35).translate(q * 0.07, 0, q * 0.04)));
    const tegak = helaiRumput.attributes.normal;
    for (let i = 0; i < tegak.count; i++) tegak.setXYZ(i, 0, 1, 0);
    const rumput = new THREE.InstancedMesh(helaiRumput, new THREE.MeshLambertMaterial(), 16000);
    for (let i = 0; i < 16000; i++) {
      const x = (acak(i + 2000) - 0.5) * 130, z = (acak(i + 2001) - 0.5) * 130;
      const kosong = (Math.abs(x) < 36.5 && Math.abs(z) < 36.5) || Math.abs(z - 40) < 4.5;
      o.position.set(x, 0, z);
      o.rotation.set(0, acak(i + 2002) * 6.28, 0);
      o.scale.setScalar(kosong ? 0 : 0.5 + acak(i + 2003));
      o.updateMatrix();
      rumput.setMatrixAt(i, o.matrix);
      rumput.setColorAt(i, c.set(["#8fae42", "#a9c255", "#c9c873", "#6f9434"][i % 4]));
    }
    rumput.receiveShadow = true;
    scene.add(rumput);

    // ---------- rumah panggung dan lumbung di sekitar halaman ----------
    function rumahPanggung(x: number, z: number, putar: number, lumbung: boolean) {
      const k = kelompok(x, z, putar);
      const l = lumbung ? 4 : 9, d = lumbung ? 4 : 6, kaki = lumbung ? 2.4 : 1.8;
      for (const px of [-l / 2 + 0.3, 0, l / 2 - 0.3])
        for (const pz of [-d / 2 + 0.3, d / 2 - 0.3]) {
          k.kotak(0.3, kaki, 0.3, "#3b2a1c", px, kaki / 2, pz);
          if (lumbung) k.taruh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 14), "#7a5533", px, kaki - 0.15, pz); // penahan tikus
        }
      k.kotak(l + 0.4, 0.25, d + (lumbung ? 0.4 : 2), "#5b4029", 0, kaki, lumbung ? 0 : 0.8);
      k.kotak(l, 2.6, d, "#8a6440", 0, kaki + 1.4, 0);
      k.kotak(l - 0.4, 0.55, 0.08, "#ffffff", 0, kaki + 2.2, d / 2 + 0.05, ukiran);
      k.kotak(1.1, 1.8, 0.08, "#3a2a1d", 0, kaki + 1, d / 2 + 0.06);
      if (!lumbung) {
        for (const px of [-2.8, 2.8]) k.kotak(1.3, 1, 0.08, "#2b2119", px, kaki + 1.4, d / 2 + 0.06);
        for (let px = -l / 2; px <= l / 2; px += 0.9) k.kotak(0.1, 0.9, 0.1, "#6b4a2b", px, kaki + 0.55, d / 2 + 1.6);
        k.kotak(l, 0.1, 0.1, "#6b4a2b", 0, kaki + 1, d / 2 + 1.6);
      }
      for (let i = 0; i < 5; i++) k.kotak(1.3, 0.12, 0.35, "#6b4a2b", lumbung ? 0 : 3, kaki - 0.35 * i, d / 2 + (lumbung ? 0.4 : 1.9) + i * 0.3);
      k.limas(l * 1.6, lumbung ? 2.6 : 2.8, d * 1.7, kaki + (lumbung ? 4 : 4.1));
    }
    for (const [x, z, p] of [[-47, -16, 1.4], [-47, 4, 1.57], [-47, 24, 1.7], [47, -14, -1.4], [47, 7, -1.57], [47, 27, -1.7], [-22, 52, Math.PI], [6, 53, Math.PI], [32, 52, Math.PI]])
      rumahPanggung(x, z, p, false);
    for (const [x, z] of [[-37, -27], [37, -27], [-30, -34], [30, -34]]) rumahPanggung(x, z, x < 0 ? 0.5 : -0.5, true);

    // pohon pisang di sela rumah
    const helaiPisang = new THREE.PlaneGeometry(3, 1, 12, 2).translate(1.5, 0, 0).rotateX(-Math.PI / 2);
    const hp = helaiPisang.attributes.position;
    for (let k = 0; k < hp.count; k++) {
      const u = hp.getX(k) / 3;
      hp.setZ(k, hp.getZ(k) * Math.sin(Math.PI * Math.min(u * 0.85 + 0.1, 1)));
      hp.setY(k, u * 2 - u * u * 1.7);
    }
    helaiPisang.computeVertexNormals();
    const pisang = new THREE.InstancedMesh(helaiPisang, berangin(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: "#12240a" })), 40 * 8);
    for (let i = 0; i < 40; i++) {
      const x = (i % 2 ? 1 : -1) * (39 + acak(i + 3000) * 17), z = -24 + acak(i + 3001) * 56;
      const t = 1.8 + acak(i + 3002) * 1.6;
      balok(0.3, t, 0.3, "#7f8f4a", x, t / 2, z);
      for (let j = 0; j < 8; j++) {
        o.position.set(x, t, z);
        o.rotation.set(0, (j / 8) * 6.28 + i, acak(i * 8 + j) * 0.5 - 0.1);
        o.scale.setScalar(0.7 + acak(i + j) * 0.4);
        o.updateMatrix();
        pisang.setMatrixAt(i * 8 + j, o.matrix);
        pisang.setColorAt(i * 8 + j, c.set(["#5f9a2e", "#7ab23a", "#4a8228"][j % 3]));
      }
    }
    scene.add(pisang);

    // tiang ukir di sudut halaman, dan pot tanaman di depan Lamin
    const TIANG = [[-23, -7], [23, -7], [-23, 23.5], [23, 23.5]];
    for (const [x, z] of TIANG) {
      benda(new THREE.CylinderGeometry(0.35, 0.5, 7, 12), "#ffffff", x, 3.5, z, ukiran);
      for (const [y, r] of [[1, 0.7], [4, 0.62], [7, 0.75]]) benda(new THREE.CylinderGeometry(r, r, 0.3, 12), "#a3291f", x, y, z);
      sulur(x, 7, z, 0.7);
    }
    for (let x = -22; x <= 22; x += 2.75) {
      if (Math.abs(x) < 3) continue;
      benda(new THREE.CylinderGeometry(0.38, 0.28, 0.55, 12), "#a85a3a", x, 0.28, -10.4);
      for (let j = 0; j < 9; j++)
        benda(new THREE.IcosahedronGeometry(0.22, 0), j % 4 ? "#3f7326" : j % 8 ? "#d93b3b" : "#f2c230",
          x + (acak(x * 9 + j) - 0.5) * 0.6, 0.7 + acak(x * 5 + j) * 0.4, -10.4 + (acak(x * 3 + j) - 0.5) * 0.5);
    }

    // ---------- burung enggang hidup ----------
    balok(0.3, 3.7, 0.3, "#4f3823", -8, 1.85, 16);
    balok(3, 0.22, 0.26, "#5a3f28", -8, 3.75, 16);
    const bertengger = [
      { e: enggang(0.9, false), x: -8.7, y: 4.26, z: 16, arah: -0.6 },
      { e: enggang(0.75, false), x: -7.2, y: 4.18, z: 16, arah: 0.9 },
      { e: enggang(1.3, false), x: -3.6, y: 12.75, z: -19, arah: 0.5 },
      { e: enggang(1.3, false), x: 3.6, y: 12.75, z: -19, arah: -0.5 },
    ];
    bertengger.forEach((b) => { b.e.g.position.set(b.x, b.y, b.z); b.e.g.rotation.y = b.arah; });
    const terbangEnggang = [0, 1, 2, 3].map(() => enggang(1.3, true));

    // ---------- kupu-kupu, daun gugur, dan ayam ----------
    const kupu = Array.from({ length: 16 }, (_, i) => {
      const g = new THREE.Group();
      scene.add(g);
      return { g, sayap: sayapKepak(g, 0.28, 0.32, ["#f2b824", "#4db6e8", "#ffffff", "#e8702a"][i % 4]),
        x: -22 + acak(i + 1500) * 44, y: 1.2 + acak(i + 1501) * 2, z: i % 2 ? -9 : 24 };
    });
    const gugur = new THREE.InstancedMesh(new THREE.CircleGeometry(0.13, 5).scale(1, 0.55, 1),
      new THREE.MeshLambertMaterial({ color: "#c6a43e", side: THREE.DoubleSide }), 140);
    gugur.frustumCulled = false;
    scene.add(gugur);
    const ayam = Array.from({ length: 10 }, (_, i) => {
      const g = new THREE.Group();
      g.position.set((i % 2 ? 1 : -1) * (16 + acak(i + 60) * 7), 0, -6 + acak(i + 61) * 28);
      g.rotation.y = acak(i + 62) * 6.28;
      scene.add(g);
      const taruhAyam = (geo: THREE.BufferGeometry, w: string, x: number, y: number, z: number) => {
        const m = benda(geo, w, x, y, z);
        g.add(m);
        return m;
      };
      const bulu = ["#8a3d1c", "#e9e4d4", "#2a2320"][i % 3];
      taruhAyam(new THREE.SphereGeometry(0.22, 10, 8), bulu, 0, 0.36, 0).scale.z = 1.35;
      taruhAyam(new THREE.ConeGeometry(0.14, 0.4, 8), bulu, 0, 0.55, -0.3).rotation.x = -0.8;
      for (const q of [-0.08, 0.08]) taruhAyam(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 5), "#e0a82a", q, 0.1, 0);
      const kepala = new THREE.Group();
      kepala.position.set(0, 0.45, 0.22);
      g.add(kepala);
      for (const [geo, w, y, z] of [
        [new THREE.SphereGeometry(0.11, 8, 6), bulu, 0.14, 0.06],
        [new THREE.ConeGeometry(0.04, 0.12, 6).rotateX(Math.PI / 2), "#e0a82a", 0.13, 0.2],
        [new THREE.BoxGeometry(0.04, 0.09, 0.1), "#c62f1e", 0.25, 0.06],
      ] as const) kepala.add(taruhAyam(geo, w, 0, y, z));
      return kepala;
    });

    // lampu halaman
    for (const x of [-22, -9, 9, 22])
      for (const z of [-9, 23]) {
        balok(0.18, 3.6, 0.18, "#2a2a28", x, 1.8, z);
        benda(new THREE.SphereGeometry(0.28, 14, 10), "#ffe6a3", x, 3.8, z);
      }

    // penari: selang-seling cewek dan cowok, memegang kipas bulu di kedua tangan
    const penari = [-5.4, -3.2, -1.1, 1.1, 3.2, 5.4].map((x, i) => {
      const m = buatManusia(i % 2 === 0, true);
      m.grup.scale.setScalar(1.35);
      m.grup.position.set(x, 0, -4 + Math.abs(x) * 0.22);
      scene.add(m.grup);
      return { ...m, z: -4 + Math.abs(x) * 0.22 };
    });
    const upacara = buatUpacara(scene);
    let digelar = -1;
    const pasangAcara = (i: number) => {
      digelar = i;
      upacara.tampil(i);
      penari.forEach((p) => (p.grup.visible = i < 0)); // penari lama memberi tempat
      setAcara(i);
    };
    // penonton
    for (let i = 0; i < 8; i++) {
      const m = buatManusia(i % 3 === 0);
      const s = i % 2 ? 1 : -1;
      m.grup.position.set(s * (9 + acak(i) * 3), 0, -4 + i * 1.4);
      m.grup.rotation.y = -s * 1.4;
      m.grup.scale.setScalar(1.25);
      scene.add(m.grup);
    }

    // karakter pemain: berjalan di halaman
    const lantai = (x: number, z: number) => {
      if (z > 27.8) // lewat gerbang sampai ke jalan desa
        return (x > 10.9 && x < 15.1 && z <= 36.5) || (z >= 36 && z <= 44 && Math.abs(x) <= 45) ? 0 : null;
      if (Math.abs(x) > 25.5 || z < -9.5 || Math.hypot(x, z - 16) < 0.9 || Math.hypot(x + 8, z - 16) < 0.5) return null;
      return TIANG.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.8) ? null : 0;
    };
    const karakter = buatPemain(scene, camera, kontrol, lantai, [0, 0, 9], jenis);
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
    let bergerak = false, sebelum = 0;
    terbang.current = (i) => {
      tujuan.fromArray(TUR[i].kamera);
      pandang.fromArray(TUR[i].lihat);
      bergerak = true;
      if (TUR[i].nama === "Tarian") pasangAcara(-1);
      karakter.berhenti();
      kontrol.minDistance = 5;
      setAktif(i);
    };
    kontrol.addEventListener("start", () => { bergerak = false; });

    gelar.current = (i) => {
      pasangAcara(i);
      tujuan.set(0, 7, 15.5);
      pandang.set(0, 1.2, 1.5);
      bergerak = true;
      karakter.berhenti();
      kontrol.minDistance = 5;
      setAktif(-2);
    };

    jalanJalan.current = () => {
      bergerak = false;
      kontrol.minDistance = 4;
      karakter.mulai();
      setAktif(-1);
    };

    renderer.setAnimationLoop((ms) => {
      karakter.update(Math.min((ms - sebelum) / 1000, 0.05));
      sebelum = ms;
      const detik = ms / 1000;
      waktu.value = detik;
      terbangEnggang.forEach((e, i) => {
        const a = detik * 0.18 + i * 0.5;
        e.g.position.set(Math.cos(a) * 34, 18 + Math.sin(detik * 0.7 + i) * 1.4 + i * 1.5, Math.sin(a) * 28);
        e.g.rotation.y = Math.atan2(-Math.sin(a) * 34, Math.cos(a) * 28);
        e.sayap.forEach((q, j) => (q.rotation.z = (j ? -1 : 1) * Math.sin(detik * 4 + i) * 0.55));
      });
      bertengger.forEach((b, i) => (b.e.g.rotation.x = Math.max(0, Math.sin(detik * 0.9 + i * 2)) * 0.12));
      kupu.forEach((k, i) => {
        const a = detik * 0.6 + i * 2;
        k.g.position.set(k.x + Math.cos(a) * 1.4, k.y + Math.sin(detik * 2 + i) * 0.35, k.z + Math.sin(a * 1.3) * 1.2);
        k.g.rotation.y = -a;
        k.sayap.forEach((q, j) => (q.rotation.z = (j ? -1 : 1) * Math.sin(detik * 14 + i) * 0.9));
      });
      for (let i = 0; i < 140; i++) {
        const v = 0.5 + acak(i + 1600);
        o.position.set((acak(i + 1601) - 0.5) * 60 + Math.sin(detik * v + i), 14 - ((acak(i + 1602) * 14 + detik * v) % 14), (acak(i + 1603) - 0.5) * 50);
        o.rotation.set(detik * v + i, detik + i, i);
        o.scale.setScalar(1);
        o.updateMatrix();
        gugur.setMatrixAt(i, o.matrix);
      }
      gugur.instanceMatrix.needsUpdate = true;
      ayam.forEach((k, i) => (k.rotation.x = Math.max(0, Math.sin(detik * 3 + i * 1.7)) * 1.1));
      if (digelar >= 0) upacara.update(detik);
      // gerak tari: melangkah pelan, lutut mengayun, tangan melambai bergantian
      penari.forEach((p, i) => {
        const t = ms / 900 + (i % 2) * 0.6;
        p.grup.rotation.y = Math.sin(t * 0.6) * 0.45;
        p.grup.position.z = p.z + Math.sin(t * 0.5) * 0.35;
        p.grup.position.y = -Math.abs(Math.sin(t * 2)) * 0.05;
        p.paha.forEach((k, j) => { k.rotation.x = -Math.max(0, Math.sin(t * 2 + j * Math.PI)) * 0.3; });
        p.lutut.forEach((k, j) => { k.rotation.x = Math.max(0, Math.sin(t * 2 + j * Math.PI)) * 0.55; });
        p.bahu.forEach((b, j) => {
          const s = j ? 1 : -1;
          b.rotation.z = s * (1.15 + Math.sin(t * 1.4 + j * Math.PI) * 0.45);
          b.rotation.x = -0.25 + Math.sin(t + j) * 0.2;
        });
        p.siku.forEach((e, j) => { e.rotation.z = (j ? 1 : -1) * (0.7 + Math.sin(t * 2 + j) * 0.45); });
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
      karakter.lepasKontrol();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      tekstur.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">{aktif === -1 ? "Jalan: WASD atau panah. Lari: Shift. Geser mouse untuk memutar kamera." : aktif === -2 ? ACARA[acara].teks : TUR[aktif].teks}</p>
        {aktif === -1 && (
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
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="rounded-xl bg-black/70 px-3 py-1.5 text-xs font-bold text-amber-300">Upacara &amp; tari (Minggu 14.00 WITA)</span>
          {ACARA.map((a, i) => (
            <button key={a.nama} onClick={() => gelar.current(i)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${i === acara ? "bg-lime-600" : "bg-red-800"}`}>
              {a.nama}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5">
          <button onClick={() => jalanJalan.current()}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${aktif === -1 ? "bg-lime-600" : "bg-amber-700"}`}>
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