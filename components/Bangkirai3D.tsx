"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";

const TUR = [
  { nama: "Bukit", kamera: [42, 34, 56], lihat: [0, 14, -4], teks: "Bukit Bangkirai di Samboja, Kutai Kartanegara, adalah kawasan wisata hutan hujan tropis." },
  { nama: "Jembatan tajuk", kamera: [-32, 24, 10], lihat: [0, 17, -12], teks: "Jembatan tajuk sepanjang 64 meter ini menghubungkan lima pohon bangkirai, sekitar 30 meter di atas tanah." },
  { nama: "Menara", kamera: [-42, 12, 36], lihat: [-24, 12, 14], teks: "Pengunjung naik tangga menara kayu untuk sampai ke jembatan." },
  { nama: "Lantai hutan", kamera: [14, 3, 41], lihat: [-4, 8, 8], teks: "Di bawah tajuk tumbuh pakis, semak, liana, dan akar-akar besar." },
];

const Y = 18; // tinggi lantai jembatan
const POHON = [[-24, 4], [-14, -11], [1, -17], [16, -11], [26, 4]]; // lima pohon bangkirai
const TANGGA = [-24, 26]; // posisi x dua menara tangga
const Z_BAWAH = 38, Z_ATAS = 7;

const jepit = THREE.MathUtils.clamp;
const halus = THREE.MathUtils.smoothstep;

// ruas jembatan: u = jarak dari pohon awal, e = tepi panggung
const RUAS = POHON.slice(1).map(([bx, bz], i) => {
  const [ax, az] = POHON[i], p = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / p, dz = (bz - az) / p;
  return { ax, az, dx, dz, p, e: 3 / Math.max(Math.abs(dx), Math.abs(dz)) };
});
const lendut = (r: (typeof RUAS)[number], u: number) => Y - 0.7 * Math.sin(Math.PI * jepit((u - r.e) / (r.p - 2 * r.e), 0, 1));

function penghubung(x: number, z: number): number | null {
  for (const r of RUAS) {
    const u = (x - r.ax) * r.dx + (z - r.az) * r.dz;
    if (u >= 0 && u <= r.p && Math.abs((x - r.ax) * r.dz - (z - r.az) * r.dx) <= 0.8) return lendut(r, u);
  }
  for (const sx of TANGGA)
    if (Math.abs(x - sx) <= 1.1 && z >= Z_ATAS - 0.2 && z <= Z_BAWAH)
      return Y * jepit((Z_BAWAH - z) / (Z_BAWAH - Z_ATAS), 0, 1);
  return null;
}
// area yang bisa dipijak pemain
function lantai(x: number, z: number): number | null {
  for (const [px, pz] of POHON)
    if (Math.abs(x - px) <= 3 && Math.abs(z - pz) <= 3) return Math.hypot(x - px, z - pz) < 1.45 ? null : Y;
  const y = penghubung(x, z);
  if (y !== null) return y;
  return x >= -32 && x <= 34 && z >= Z_BAWAH - 0.5 && z <= 46 ? 0 : null;
}

// lembah di bawah jembatan, perbukitan di kejauhan
function tinggi(x: number, z: number) {
  const lembah = -9 * (1 - halus(z, 4, 32)) * (1 - halus(Math.abs(x), 25, 60));
  const bukit = halus(Math.hypot(x, z - 10), 55, 130) * (18 + Math.sin(x * 0.05) * 7 + Math.cos(z * 0.07) * 6);
  const gerigi = (Math.sin(x * 0.31) * Math.cos(z * 0.27) * 0.6) * (1 - halus(z, 30, 36) * (1 - halus(z, 46, 52)));
  return lembah + bukit + gerigi;
}

export default function Bangkirai3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const jalanJalan = useRef<() => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#b9cdbf", 0.0085);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.3, 600);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 8;
    kontrol.maxDistance = 90;
    kontrol.maxPolarAngle = Math.PI / 1.85;

    scene.add(createRealisticSky({ coverage: 0.6 }));
    scene.add(new THREE.HemisphereLight("#e4f4ff", "#36502a", 1.6));
    const matahari = new THREE.DirectionalLight("#ffe9bd", 2.4);
    matahari.position.set(30, 60, 25);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    matahari.shadow.bias = -0.0008;
    Object.assign(matahari.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, far: 160 });
    scene.add(matahari);

    let benih = 7;
    const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
    const antara = (a: number, b: number) => a + acak() * (b - a);
    const o = new THREE.Object3D(), c = new THREE.Color();
    const teksturku: THREE.Texture[] = [];
    function tekstur(l: number, t: number, lukis: (g: CanvasRenderingContext2D) => void, ulangX = 1, ulangY = 1) {
      const k = document.createElement("canvas");
      k.width = l;
      k.height = t;
      lukis(k.getContext("2d")!);
      const tx = new THREE.CanvasTexture(k);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      tx.repeat.set(ulangX, ulangY);
      tx.anisotropy = 4;
      teksturku.push(tx);
      return tx;
    }
    // serat: dipakai untuk kulit kayu dan papan
    const serat = (dasar: string, garis: string[], tegak: boolean) => (g: CanvasRenderingContext2D) => {
      g.fillStyle = dasar;
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = garis[i % garis.length];
        const x = acak() * 256, y = acak() * 256, pj = antara(8, 50), lb = antara(1, 3.5);
        g.fillRect(x, y, tegak ? lb : pj, tegak ? pj : lb);
      }
    };
    const kulit = tekstur(256, 256, serat("#8a6a52", ["#5d4334", "#a58b72", "#4a3428", "#9b9a82"], true), 3, 8);
    const papan = tekstur(256, 256, serat("#80603f", ["#5a402a", "#9c7c55", "#453020", "#6f6a45"], false));
    const bahanKulit = new THREE.MeshStandardMaterial({ map: kulit, bumpMap: kulit, bumpScale: 3, roughness: 1 });
    const bahanPapan = new THREE.MeshStandardMaterial({ map: papan, bumpMap: papan, bumpScale: 1.5, roughness: 0.9 });
    const bahanTali = new THREE.MeshStandardMaterial({ color: "#4b4032", roughness: 1 });
    const bahanBaja = new THREE.MeshStandardMaterial({ color: "#8d949a", metalness: 0.7, roughness: 0.4 });

    function benda(g: THREE.BufferGeometry, bahan: THREE.Material, x = 0, y = 0, z = 0) {
      const m = new THREE.Mesh(g, bahan);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    }
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    function batang(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, bahan: THREE.Material) {
      const arah = b.clone().sub(a);
      const m = benda(new THREE.CylinderGeometry(r2, r1, arah.length(), 10), bahan);
      m.position.copy(a).addScaledVector(arah, 0.5);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), arah.normalize());
      return m;
    }
    const tali = (titik: THREE.Vector3[], r: number, bahan: THREE.Material = bahanTali) =>
      benda(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), Math.max(8, titik.length * 6), r, 5), bahan);

    // ---------- tanah ----------
    const serasah = tekstur(256, 256, (g) => {
      g.fillStyle = "#5b5136";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        g.fillStyle = ["#7b6236", "#3d3a24", "#556b2b", "#8a7440", "#2f3a1e", "#6a4a2c"][i % 6];
        g.beginPath();
        g.ellipse(acak() * 256, acak() * 256, antara(2, 7), antara(1, 3), acak() * 3.14, 0, 6.29);
        g.fill();
      }
    }, 40, 40);
    const tanah = new THREE.PlaneGeometry(320, 320, 220, 220).rotateX(-Math.PI / 2);
    const pos = tanah.attributes.position as THREE.BufferAttribute;
    const warna = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, tinggi(x, z));
      const setapak = Math.abs(z - 42) < 3 && x > -33 && x < 35;
      c.set(setapak ? "#e0c59a" : "#b4c99a").multiplyScalar(antara(0.75, 1.1));
      warna.set([c.r, c.g, c.b], i * 3);
    }
    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    tanah.computeVertexNormals();
    benda(tanah, new THREE.MeshStandardMaterial({ map: serasah, vertexColors: true, roughness: 1 })).castShadow = false;

    // ---------- daun ----------
    const gambarDaun = tekstur(256, 256, (g) => {
      for (let i = 0; i < 150; i++) {
        const a = acak() * 6.28, r = Math.sqrt(acak()) * 105;
        const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = acak() * 3.14;
        g.fillStyle = ["#ffffff", "#d5e6c2", "#adc496", "#eef8d4"][i % 4];
        g.beginPath();
        g.ellipse(x, y, 19, 7.5, s, 0, 6.29);
        g.fill();
        g.strokeStyle = "#90a878";
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x - Math.cos(s) * 17, y - Math.sin(s) * 17);
        g.lineTo(x + Math.cos(s) * 17, y + Math.sin(s) * 17);
        g.stroke();
      }
    });
    const waktu = { value: 0 };
    function berangin(bahan: THREE.Material) {
      bahan.onBeforeCompile = (s) => {
        s.uniforms.uWaktu = waktu;
        s.vertexShader = "uniform float uWaktu;\n" + s.vertexShader.replace("#include <begin_vertex>",
          `#include <begin_vertex>
          float fase = instanceMatrix[3].x*0.35 + instanceMatrix[3].z*0.27;
          transformed.x += sin(uWaktu*1.4 + fase + position.y*2.0)*0.07;
          transformed.z += cos(uWaktu*1.1 + fase)*0.05;`);
        // sisi belakang daun tetap kena cahaya, tidak jadi hitam
        s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif");
      };
      return bahan;
    }
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(2, 2).rotateX(-0.6).rotateY((i * Math.PI) / 3)));
    const atas = kartu.attributes.normal;
    for (let i = 0; i < atas.count; i++) atas.setXYZ(i, 0, 1, 0);
    const MAKS = 17000;
    const daun = new THREE.InstancedMesh(kartu, berangin(new THREE.MeshLambertMaterial({
      map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#0d1a06",
    })), MAKS);
    const hijau = ["#2f5c22", "#44762a", "#5e8c33", "#7fa644", "#35662f", "#24491d"];
    let n = 0;
    // daun tidak boleh menutupi jalur pemain
    const dekatJalur = (x: number, y: number, z: number, r: number) => {
      for (let dx = -r; dx <= r; dx += r / 2)
        for (let dz = -r; dz <= r; dz += r / 2) {
          const h = lantai(x + dx, z + dz);
          if (h !== null && y > h - 1 && y < h + 6) return true;
        }
      return false;
    };
    function rimbun(x: number, y: number, z: number, s: number) {
      if (n >= MAKS || dekatJalur(x, y, z, 2.2)) return;
      o.position.set(x, y, z);
      o.rotation.set(0, acak() * 6.28, 0);
      o.scale.setScalar(s);
      o.updateMatrix();
      daun.setMatrixAt(n, o.matrix);
      daun.setColorAt(n, c.set(hijau[Math.floor(acak() * hijau.length)]));
      n++;
    }
    function tajuk(x: number, y: number, z: number, r: number, jumlah: number) {
      for (let j = 0; j < jumlah; j++) {
        const a = acak() * 6.28, d = Math.sqrt(acak()) * r;
        rimbun(x + Math.cos(a) * d, y + antara(-r, r) * 0.45, z + Math.sin(a) * d, antara(0.8, 1.6));
      }
    }

    // ---------- lima pohon bangkirai raksasa ----------
    const akar = new THREE.Shape().moveTo(0, 0).lineTo(3.2, 0).quadraticCurveTo(0.9, 0.8, 0.3, 5).lineTo(0, 5);
    const geoAkar = new THREE.ExtrudeGeometry(akar, { depth: 0.22, bevelEnabled: false });
    for (const [x, z] of POHON) {
      const dasar = tinggi(x, z) - 0.3, puncak = Y + 17;
      batang(V(x, dasar, z), V(x, Y + 1, z), 1.45, 0.95, bahanKulit);
      batang(V(x, Y + 1, z), V(x + antara(-1, 1), puncak, z + antara(-1, 1)), 0.95, 0.45, bahanKulit);
      for (let i = 0; i < 6; i++) {
        const sirip = benda(geoAkar, bahanKulit, x, dasar, z);
        sirip.rotation.y = (i / 6) * 6.28 + acak() * 0.4;
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.28 + acak(), y = Y + antara(8, 14);
        const ujung = V(x + Math.cos(a) * antara(4, 7), y + antara(2, 4), z + Math.sin(a) * antara(4, 7));
        batang(V(x, y, z), ujung, 0.35, 0.1, bahanKulit);
        tajuk(ujung.x, ujung.y, ujung.z, 3, 45);
      }
      tajuk(x, puncak, z, 5, 90);
    }

    // ---------- pohon-pohon lain ----------
    const JUMLAH = 330;
    const kayu = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 1, 1, 8).translate(0, 0.5, 0), bahanKulit, JUMLAH);
    kayu.castShadow = true;
    let jp = 0;
    for (let i = 0; i < 2000 && jp < JUMLAH; i++) {
      const x = antara(-75, 75), z = antara(-70, 75);
      let dekat = z > 34 && z < 50 && x > -36 && x < 38;
      for (let h = 0; h < Y + 2 && !dekat; h += 4) dekat = dekatJalur(x, h, z, 3);
      if (dekat) continue;
      const t = antara(9, z > 10 ? 20 : 27), r = antara(0.18, 0.55), y = tinggi(x, z);
      o.position.set(x, y - 0.3, z);
      o.rotation.set(antara(-0.04, 0.04), acak() * 6.28, antara(-0.04, 0.04));
      o.scale.set(r, t, r);
      o.updateMatrix();
      kayu.setMatrixAt(jp, o.matrix);
      kayu.setColorAt(jp, c.set(["#ffffff", "#d8d2c4", "#b9a590"][jp % 3]));
      tajuk(x, y + t, z, antara(2, 3.8), 30);
      for (let k = 0; k < 4; k++) rimbun(x + antara(-0.5, 0.5), y + antara(2, t), z + antara(-0.5, 0.5), antara(0.4, 0.8)); // tanaman rambat
      jp++;
    }
    kayu.count = jp;
    // semak lantai hutan
    for (let i = 0; i < 2600; i++) {
      const x = antara(-60, 60), z = antara(-55, 65);
      if (z > 37 && z < 47 && x > -34 && x < 36) continue;
      rimbun(x, tinggi(x, z) + antara(0, 0.8), z, antara(0.45, 1.1));
    }
    daun.count = n;
    scene.add(kayu, daun);

    // hutan jauh di perbukitan
    const jauh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), 3200);
    for (let i = 0; i < 3200; i++) {
      const a = acak() * 6.28, d = antara(68, 150), x = Math.cos(a) * d, z = 10 + Math.sin(a) * d, s = antara(2, 4.5);
      o.position.set(x, tinggi(x, z) + s, z);
      o.rotation.set(0, acak() * 6.28, 0);
      o.scale.set(s, s * antara(1, 1.8), s);
      o.updateMatrix();
      jauh.setMatrixAt(i, o.matrix);
      jauh.setColorAt(i, c.set(hijau[i % 6]));
    }
    scene.add(jauh);

    // ---------- pakis, anggrek sarang burung, dan liana ----------
    const pelepah = mergeGeometries(Array.from({ length: 9 }, (_, i) => {
      const d = new THREE.PlaneGeometry(2.4, 0.55, 10, 2).translate(1.2, 0, 0).rotateX(-Math.PI / 2);
      const p = d.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const u = p.getX(k) / 2.4;
        p.setZ(k, p.getZ(k) * Math.sin(Math.PI * Math.min(u * 0.9 + 0.08, 1)));
        p.setY(k, u * 1.9 - u * u * 1.7);
      }
      return d.rotateY((i / 9) * Math.PI * 2);
    }));
    pelepah.computeVertexNormals();
    const pakis = new THREE.InstancedMesh(pelepah, berangin(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: "#0b1605" })), 800);
    for (let i = 0; i < 800; i++) {
      let x = antara(-45, 45), z = antara(-35, 55);
      let y = tinggi(x, z) + 0.1, s = antara(0.4, 1.1);
      if (i < 25) { // pakis sarang burung menempel di batang bangkirai
        const [px, pz] = POHON[i % 5], a = acak() * 6.28;
        x = px + Math.cos(a) * 1.1; z = pz + Math.sin(a) * 1.1;
        y = i < 10 ? Y + antara(5, 9) : antara(2, Y - 4);
        s = antara(0.6, 0.9);
      } else if (z > 38 && z < 46 && x > -34 && x < 36) s = 0;
      o.position.set(x, y, z);
      o.rotation.set(0, acak() * 6.28, 0);
      o.scale.setScalar(s);
      o.updateMatrix();
      pakis.setMatrixAt(i, o.matrix);
      pakis.setColorAt(i, c.set(["#578a2b", "#76a838", "#3f7326"][i % 3]));
    }
    scene.add(pakis);
    const bahanLiana = new THREE.MeshLambertMaterial({ color: "#4d4a2c" });
    for (let i = 0; i < 25; i++) {
      const [px, pz] = POHON[i % 5], a = acak() * 6.28, x = px + Math.cos(a) * antara(3.8, 5.5), z = pz + Math.sin(a) * antara(3.8, 5.5);
      if (dekatJalur(x, Y + 1, z, 1) || dekatJalur(x, 1, z, 1)) continue;
      tali([V(px, Y + antara(9, 14), pz), V(x, Y + 3, z), V(x + antara(-1, 1), Y * 0.5, z + antara(-1, 1)), V(x, tinggi(x, z), z)], antara(0.05, 0.12), bahanLiana);
    }

    // ---------- batu, batang tumbang, jamur ----------
    const bahanBatu = new THREE.MeshStandardMaterial({ color: "#6d7058", roughness: 1, flatShading: true });
    const geoBatu = new THREE.DodecahedronGeometry(1);
    for (let i = 0; i < 130; i++) {
      const x = antara(-40, 40), z = i < 50 ? (i % 2 ? antara(36, 37.3) : antara(46.5, 48)) : antara(-25, 33);
      if (z > 30 && TANGGA.some((sx) => Math.abs(x - sx) < 2)) continue;
      benda(geoBatu, bahanBatu, x, tinggi(x, z), z).scale.setScalar(antara(0.2, 0.7));
    }
    for (const [x, z, a] of [[-6, 30, 0.3], [12, 20, -0.8], [4, 49, 0.1]]) {
      const ax = Math.cos(a) * 4, az = Math.sin(a) * 4;
      batang(V(x - ax, tinggi(x - ax, z - az) + 0.5, z - az), V(x + ax, tinggi(x + ax, z + az) + 0.5, z + az), 0.7, 0.5, bahanKulit);
      for (let i = 0; i < 9; i++) {
        const u = antara(-0.8, 0.8);
        const jamur = benda(new THREE.SphereGeometry(antara(0.12, 0.28), 8, 5, 0, 6.29, 0, 1.57),
          new THREE.MeshStandardMaterial({ color: i % 2 ? "#d9822b" : "#e9dfc6" }), x + ax * u, tinggi(x + ax * u, z + az * u) + 1.1, z + az * u);
        jamur.scale.y = 0.6;
      }
    }

    // ---------- jembatan tajuk ----------
    const jaring = tekstur(64, 64, (g) => {
      g.strokeStyle = "#6b6a4c";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(64, 64);
      g.moveTo(64, 0); g.lineTo(0, 64);
      g.stroke();
    });
    const bahanJaring = new THREE.MeshLambertMaterial({ map: jaring, alphaTest: 0.3, side: THREE.DoubleSide });
    function jala(bawah: THREE.Vector3[], tinggiJala: number) {
      const posisi: number[] = [], uv: number[] = [], indeks: number[] = [];
      let pj = 0;
      bawah.forEach((p, i) => {
        if (i) pj += p.distanceTo(bawah[i - 1]);
        posisi.push(p.x, p.y, p.z, p.x, p.y + tinggiJala, p.z);
        uv.push(pj * 2.2, 0, pj * 2.2, tinggiJala * 2.2);
        if (i) { const k = i * 2; indeks.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(posisi, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(indeks);
      g.computeVertexNormals();
      benda(g, bahanJaring).castShadow = false;
    }
    const geoPapan = new THREE.BoxGeometry(1.7, 0.12, 0.34);
    for (const r of RUAS) {
      const titik = (u: number, sisi: number, naik: number) =>
        V(r.ax + r.dx * u + r.dz * sisi, lendut(r, u) + naik, r.az + r.dz * u - r.dx * sisi);
      const pj = r.p - 2 * r.e, sudut = Math.atan2(r.dx, r.dz);
      for (let u = r.e + 0.2; u < r.p - r.e; u += 0.42) {
        const m = benda(geoPapan, bahanPapan);
        m.position.copy(titik(u, 0, -0.08));
        m.rotation.set(0, sudut + antara(-0.02, 0.02), antara(-0.02, 0.02));
      }
      for (const s of [-0.95, 0.95]) {
        const garis = (naik: number) => Array.from({ length: 15 }, (_, i) => titik(r.e + (pj * i) / 14, s, naik));
        tali(garis(-0.15), 0.07, bahanBaja);
        tali(garis(1.35), 0.06);
        jala(garis(-0.1), 1.45);
        for (let i = 0; i <= 6; i++) batang(titik(r.e + (pj * i) / 6, s, -0.15), titik(r.e + (pj * i) / 6, s, 1.4), 0.04, 0.04, bahanTali);
        // kabel penggantung dari batang pohon
        tali([V(r.ax, Y + 7, r.az), titik(r.p * 0.5, s, 1.35)], 0.035, bahanBaja);
        tali([V(r.ax + r.dx * r.p, Y + 7, r.az + r.dz * r.p), titik(r.p * 0.5, s, 1.35)], 0.035, bahanBaja);
      }
    }

    // ---------- panggung di tiap pohon ----------
    for (const [px, pz] of POHON) {
      for (let i = 0; i < 15; i++)
        for (const [w, l, ox, oz] of [[0.39, 6, -2.8 + i * 0.4, 0]]) {
          // papan tengah dipotong supaya batang pohon menembus lantai
          const tengah = Math.abs(ox) < 1;
          for (const [pjg, geser] of tengah ? [[2, -2], [2, 2]] : [[l, oz]])
            benda(new THREE.BoxGeometry(w - 0.02, 0.18, pjg), bahanPapan, px + ox, Y - 0.1, pz + geser);
        }
      for (let sisi = 0; sisi < 4; sisi++) {
        const a = (sisi * Math.PI) / 2, nx = Math.round(Math.cos(a)), nz = Math.round(Math.sin(a));
        for (let t = -3; t <= 3; t += 0.5) {
          const x = px + nx * 3 - nz * t, z = pz + nz * 3 + nx * t;
          if (penghubung(x + nx * 0.25, z + nz * 0.25) !== null) continue;
          batang(V(x, Y, z), V(x, Y + 1.4, z), 0.07, 0.07, bahanPapan);
          if (t < 3 && penghubung(x - nz * 0.5 + nx * 0.25, z + nx * 0.5 + nz * 0.25) === null)
            for (const h of [0.75, 1.4]) batang(V(x, Y + h, z), V(x - nz * 0.5, Y + h, z + nx * 0.5), 0.06, 0.06, bahanPapan);
        }
        batang(V(px + nx * 0.9, Y - 4, pz + nz * 0.9), V(px + nx * 2.8, Y - 0.2, pz + nz * 2.8), 0.14, 0.14, bahanPapan);
      }
    }

    // ---------- menara tangga ----------
    for (const sx of TANGGA) {
      const naik = (z: number) => (Y * (Z_BAWAH - z)) / (Z_BAWAH - Z_ATAS);
      for (let z = Z_BAWAH; z > Z_ATAS; z -= 0.5) benda(new THREE.BoxGeometry(2.4, 0.14, 0.46), bahanPapan, sx, naik(z) - 0.08, z - 0.25);
      for (const s of [-1.25, 1.25]) {
        batang(V(sx + s, -0.2, Z_BAWAH), V(sx + s, Y - 0.2, Z_ATAS), 0.14, 0.14, bahanPapan);
        batang(V(sx + s, 1.3, Z_BAWAH), V(sx + s, Y + 1.3, Z_ATAS), 0.08, 0.08, bahanPapan);
        for (let z = Z_BAWAH; z >= Z_ATAS; z -= 3.1) {
          batang(V(sx + s, naik(z), z), V(sx + s, naik(z) + 1.3, z), 0.08, 0.08, bahanPapan);
          batang(V(sx + s, tinggi(sx + s, z) - 0.3, z), V(sx + s, naik(z), z), 0.2, 0.18, bahanPapan);
        }
      }
      for (let z = Z_BAWAH - 6; z > Z_ATAS + 3; z -= 6.2)
        for (const s of [1, -1])
          batang(V(sx - 1.25 * s, tinggi(sx, z), z), V(sx + 1.25 * s, naik(z), z), 0.07, 0.07, bahanPapan);
    }

    // ---------- papan nama ----------
    function plang(judul: string, sub: string, x: number, y: number, z: number, putar: number) {
      const tx = tekstur(512, 256, (g) => {
        g.fillStyle = "#3f2a18"; g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#f1e6c8"; g.fillRect(14, 14, 484, 228);
        g.fillStyle = "#1e4d26"; g.textAlign = "center";
        g.font = "bold 52px sans-serif"; g.fillText(judul, 256, 116);
        g.font = "30px sans-serif"; g.fillText(sub, 256, 180);
      });
      const grup = new THREE.Group();
      grup.position.set(x, y, z);
      grup.rotation.y = putar;
      scene.add(grup);
      const muka = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 0.12), new THREE.MeshStandardMaterial({ map: tx }));
      muka.position.y = 1.9;
      grup.add(muka);
      for (const s of [-1.2, 1.2]) {
        const tiang = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.4, 0.16), bahanPapan);
        tiang.position.set(s, 0.6, -0.08);
        grup.add(tiang);
      }
    }
    plang("BUKIT BANGKIRAI", "Samboja, Kalimantan Timur", -18, 0, 45, Math.PI);
    plang("JEMBATAN TAJUK", "64 m · tinggi ±30 m", -20.5, 0, 38, -0.4);
    plang("BANGKIRAI", "Shorea laevis", 8, 0, 45.5, Math.PI);

    // ---------- suasana: sinar, kabut, daun gugur, kupu-kupu, enggang ----------
    const gradasi = tekstur(64, 256, (g) => {
      const gr = g.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, "rgba(255,240,190,0)"); gr.addColorStop(0.5, "rgba(255,240,190,1)"); gr.addColorStop(1, "rgba(255,240,190,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    });
    const bahanSinar = new THREE.MeshBasicMaterial({ map: gradasi, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(antara(1.5, 4), 42), bahanSinar);
      s.position.set(antara(-30, 30), 16, antara(-25, 30));
      s.rotation.set(-0.35, antara(-0.5, 0.5), -0.45);
      scene.add(s);
    }
    const asap = tekstur(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(230,240,232,0.8)"); gr.addColorStop(1, "rgba(230,240,232,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const kabut = Array.from({ length: 26 }, () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: asap, transparent: true, opacity: 0.16, depthWrite: false }));
      s.position.set(antara(-50, 50), antara(-5, 2), antara(-45, 15));
      s.scale.set(antara(14, 26), antara(5, 8), 1);
      scene.add(s);
      return s;
    });
    const gugur = new THREE.InstancedMesh(new THREE.CircleGeometry(0.14, 5).scale(1, 0.55, 1),
      new THREE.MeshLambertMaterial({ color: "#c6a43e", side: THREE.DoubleSide }), 160);
    gugur.frustumCulled = false;
    const asal = Array.from({ length: 160 }, () => [antara(-35, 35), antara(0, 32), antara(-28, 45), antara(0.6, 1.4)]);
    scene.add(gugur);
    const bentukSayap = (l: number, p: number) => new THREE.CircleGeometry(1, 10).scale(l / 2, p / 2, 1).translate(l / 2, 0, 0).rotateX(-Math.PI / 2);
    function hewan(badan: string, sayapW: string, l: number, p: number) {
      const g = new THREE.Group();
      const tubuh = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8).scale(l * 0.12, l * 0.12, p * 0.8), new THREE.MeshLambertMaterial({ color: badan }));
      g.add(tubuh);
      const sayap = [1, -1].map((s) => {
        const poros = new THREE.Group();
        const m = new THREE.Mesh(bentukSayap(l, p), new THREE.MeshLambertMaterial({ color: sayapW, side: THREE.DoubleSide }));
        poros.add(m);
        poros.scale.x = s;
        g.add(poros);
        return poros;
      });
      scene.add(g);
      return { g, sayap };
    }
    const kupu = Array.from({ length: 14 }, (_, i) => ({
      ...hewan("#222222", ["#f2b824", "#4db6e8", "#ffffff"][i % 3], 0.22, 0.28),
      pusat: i < 7 ? V(antara(-28, 28), antara(1, 3), antara(36, 45)) : V(antara(-18, 20), Y + antara(0, 3), antara(-18, -6)),
    }));
    const enggang = [0, 1].map(() => {
      const e = hewan("#141414", "#1b1b1b", 2, 1);
      const paruh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 7).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#f4b21d" }));
      paruh.position.set(0, 0.05, 1.15);
      const ekor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 1.1), new THREE.MeshLambertMaterial({ color: "#f2eee4" }));
      ekor.position.z = -1.25;
      e.g.add(paruh, ekor);
      return e;
    });

    // ---------- pemain ----------
    const karakter = buatPemain(scene, camera, kontrol, lantai, [-22, Y, 6], jenis);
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
      karakter.berhenti();
      kontrol.minDistance = 8;
      setAktif(i);
    };
    jalanJalan.current = () => {
      bergerak = false;
      kontrol.minDistance = 4;
      karakter.mulai();
      setAktif(-1);
    };
    const hentikan = () => { bergerak = false; };
    kontrol.addEventListener("start", hentikan);

    renderer.setAnimationLoop((ms) => {
      const t = ms / 1000;
      karakter.update(Math.min(t - sebelum, 0.05));
      sebelum = t;
      waktu.value = t;
      asal.forEach(([x, y, z, v], i) => {
        o.position.set(x + Math.sin(t * v + i) * 1.2, 32 - ((32 - y + t * v) % 34), z + Math.cos(t * 0.7 + i) * 0.8);
        o.rotation.set(t * v + i, t + i, i);
        o.scale.setScalar(1);
        o.updateMatrix();
        gugur.setMatrixAt(i, o.matrix);
      });
      gugur.instanceMatrix.needsUpdate = true;
      kupu.forEach((k, i) => {
        const a = t * 0.6 + i * 2;
        k.g.position.set(k.pusat.x + Math.cos(a) * 1.6, k.pusat.y + Math.sin(t * 2 + i) * 0.4, k.pusat.z + Math.sin(a * 1.3) * 1.6);
        k.g.rotation.y = -a;
        k.sayap.forEach((s, j) => (s.rotation.z = (j ? -1 : 1) * Math.sin(t * 14 + i) * 0.9));
      });
      enggang.forEach((e, i) => {
        const a = t * 0.16 + i * 0.35;
        e.g.position.set(Math.cos(a) * 42, Y + 16 + Math.sin(t * 0.7 + i) * 1.5 - i * 2, Math.sin(a) * 32 - 5);
        e.g.rotation.y = -a;
        e.sayap.forEach((s, j) => (s.rotation.z = (j ? -1 : 1) * Math.sin(t * 4 + i) * 0.5));
      });
      kabut.forEach((s, i) => (s.position.x += Math.sin(t * 0.1 + i) * 0.006));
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
      kontrol.removeEventListener("start", hentikan);
      kontrol.dispose();
      karakter.lepasKontrol();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
          obj.geometry.dispose();
          ([] as THREE.Material[]).concat(obj.material).forEach((m) => m.dispose());
        }
      });
      teksturku.forEach((tx) => tx.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="pointer-events-none absolute left-2 top-2 rounded-xl bg-amber-900/85 px-3 py-2 text-xs font-bold text-white sm:text-sm">
        <p><span className="text-orange-300">●</span> Jembatan tajuk: 64 m</p>
        <p><span className="text-lime-300">●</span> Tinggi: sekitar 30 m</p>
      </div>
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0 ? "Jalan: WASD atau panah. Lari: Shift. Geser mouse untuk memutar kamera." : TUR[aktif].teks}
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