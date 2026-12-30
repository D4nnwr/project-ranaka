"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import * as hewan from "./hewanGoa";

// isi goa
const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

const PILAR = [[-30, 8], [-20, -8]];
// sekat batu: [x, z awal, z akhir], membuat jalur berkelok
const SEKAT = [[-23, -17, -4], [-39, 3, 17]];
const TELAGA = { x: -46, z: -5 };

// pilar dan telaga tidak bisa ditembus karakter
const halangan = (x: number, z: number) =>
  SEKAT.some(([sx, a, b]) => Math.abs(x - sx) < 1.5 && z > a && z < b) ||
  PILAR.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.2) ||
  ((x - TELAGA.x) / 3.8) ** 2 + ((z - TELAGA.z) / 2.8) ** 2 < 1;

function buatIsiGua(scene: THREE.Scene) {
  // tiap kelompok isi guo bisa digeser ke ruangnya sendiri
  let kini: THREE.Object3D = scene, gx = 0, gz = 0;
  const zona = (dx: number, dz: number) => {
    gx = dx;
    gz = dz;
    kini = new THREE.Group();
    kini.position.set(dx, 0, dz);
    scene.add(kini);
  };
  const bahan = (w: string) => new THREE.MeshLambertMaterial({ color: w, flatShading: true, side: THREE.DoubleSide });
  function benda(g: THREE.BufferGeometry, w: string, x: number, y: number, z: number, induk: THREE.Object3D = kini) {
    const m = new THREE.Mesh(g, bahan(w));
    m.position.set(x, y, z);
    induk.add(m);
    return m;
  }
  const bola = (r: number, w: string, x: number, y: number, z: number, induk: THREE.Object3D = kini) =>
    benda(new THREE.SphereGeometry(r, 10, 8), w, x, y, z, induk);
  const batangKecil = (a: number[], b: number[], r: number, w: string, induk: THREE.Object3D = kini) => {
    const p = new THREE.Vector3(...(a as [number, number, number])), q = new THREE.Vector3(...(b as [number, number, number]));
    const arah = q.clone().sub(p);
    const m = benda(new THREE.CylinderGeometry(r, r, arah.length(), 5), w, 0, 0, 0, induk);
    m.position.copy(p).addScaledVector(arah, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
  };
  function label(teks: string, x: number, y: number, z: number) {
    const k = document.createElement("canvas");
    k.width = 512;
    k.height = 80;
    const g = k.getContext("2d")!;
    g.fillStyle = "rgba(0,0,0,0.7)";
    g.fillRect(0, 0, 512, 80);
    g.fillStyle = "#fff3d6";
    g.font = "bold 38px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(teks, 256, 42);
    const peta = new THREE.CanvasTexture(k);
    peta.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: peta }));
    s.position.set(x, y, z);
    s.scale.set(2.6, 0.41, 1);
    kini.add(s);
  }

  // pilar batu dan tirai flowstone
  const langit = (x: number, z: number) => 12 * Math.sqrt(Math.max(0, 1 - ((x + gx + 31) / 24) ** 2 - ((z + gz) / 18) ** 2));
  for (const [x, z] of PILAR) {
    const h = langit(x, z);
    const titik = Array.from({ length: 9 }, (_, i) => new THREE.Vector2(0.45 + (i % 2) * 0.2 + ((i - 4) / 4) ** 2 * 0.6, (i / 8) * h));
    benda(new THREE.LatheGeometry(titik, 10), "#c6b695", x, 0.3, z);
  }
  for (const [sx, a, b] of SEKAT)
    for (let z = a; z <= b; z += 1.6)
      for (let y = 1; y < Math.min(6, langit(sx, z)); y += 1.7)
        benda(new THREE.DodecahedronGeometry(1.4 + acak(z * 7 + y) * 0.4), "#8d8676", sx + acak(z + y) - 0.5, y, z).rotation.set(z, y, 0);
  zona(-10, 7);
  for (let i = 0; i < 14; i++) {
    const x = -24 + i * 0.45, z = 7, h = 2 + Math.sin(i * 1.3) * 0.5 + acak(i);
    benda(new THREE.ConeGeometry(0.35, h, 6).rotateX(Math.PI), "#d8c7a0", x, langit(x, z) - h / 2, z);
  }
  label("Pilar & tirai batu", -23, 3.4, 5.5);

  zona(0, 0);
  // telaga dan sungai bawah tanah
  const air = new THREE.MeshPhongMaterial({ color: "#1f8f9a", transparent: true, opacity: 0.85, shininess: 120 });
  const telaga = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2).scale(3.8, 1, 2.8), air);
  telaga.position.set(TELAGA.x, 0.36, TELAGA.z);
  const sungai = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.1).rotateX(-Math.PI / 2), air);
  sungai.position.set(TELAGA.x - 4.5, 0.35, TELAGA.z + 1);
  kini.add(telaga, sungai);
  const biru = new THREE.PointLight("#5fd0e0", 25, 12);
  biru.position.set(TELAGA.x, 2.5, TELAGA.z);
  scene.add(biru);
  label("Telaga bawah tanah", TELAGA.x, 2.4, TELAGA.z);

  // ikan buta
  const ikan = Array.from({ length: 5 }, () => {
    const g = hewan.ikanButa();
    scene.add(g);
    return g;
  });
  const taruhHewan = (h: THREE.Group, x: number, z: number, putar: number, skala = 1) => {
    h.position.set(x, 0.3, z);
    h.rotation.y = putar;
    h.scale.setScalar(skala);
    kini.add(h);
  };

  zona(-1, 5);
  for (let i = 0; i < 16; i++) {
    const m = benda(new THREE.SphereGeometry(0.35, 8, 5, 0, 1.8, 0.7, 1), "#a9542f", -15 + acak(i) * 2, 0.45, 5 + acak(i + 1) * 1.5);
    m.rotation.set(acak(i + 2) * 3, acak(i + 3) * 6, 0);
  }
  label("Pecahan gerabah", -14, 1.5, 5.8);
  for (let i = 0; i < 8; i++)
    benda(new THREE.TetrahedronGeometry(0.28), "#4e5358", -19 + acak(i + 9) * 2, 0.45, 5.6 + acak(i + 10)).rotation.y = i;
  label("Alat batu", -18, 1.3, 6.2);
  zona(-16, -6);
  for (let i = 0; i < 9; i++) {
    const x = -15 + acak(i + 20) * 2, z = -6 + acak(i + 21), a = acak(i + 22) * 3;
    const u = [x + Math.cos(a) * 0.45, 0.4, z + Math.sin(a) * 0.45];
    batangKecil([x, 0.4, z], u, 0.06, "#eae0c8");
    bola(0.11, "#eae0c8", x, 0.4, z);
    bola(0.11, "#eae0c8", u[0], 0.4, u[2]);
  }
  label("Tulang sisa makanan", -14, 1.4, -5.6);
  bola(1, "#7d6a4f", -22, 0.3, -6.3).scale.set(1.8, 0.35, 0.9);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.28;
    benda(new THREE.DodecahedronGeometry(0.25), "#8c877d", -22 + Math.cos(a) * 1.9, 0.4, -6.3 + Math.sin(a));
  }
  label("Kubur kuno", -22, 1.6, -6);

  zona(-19, 0);
  for (let i = 0; i < 12; i++) {
    const x = -18 + acak(i + 40) * 3, z = 1 + acak(i + 41) * 3;
    benda(new THREE.SphereGeometry(0.22, 8, 5, 0, 6.29, 1.57, 1.57), "#f1ead6", x, langit(x, z) - 0.25, z);
  }
  label("Sarang walet", -16.5, 7, 2.5);
  const terbang = Array.from({ length: 34 }, (_, i) => {
    const h = hewan.penerbang(i < 10);
    kini.add(h.g);
    return h;
  });
  label("Walet & kelelawar", -22, 6.6, -1);
  zona(-3, -4);
  taruhHewan(hewan.kakiSeribu(), -14.5, -3.5, 0.15, 1.3);
  label("Kaki seribu", -14.5, 1.2, -3.5);
  zona(-14, 3);
  taruhHewan(hewan.lipan(), -21, 2.8, 0.1);
  label("Lipan goa", -21, 1.2, 2.8);
  zona(-10, -1);
  taruhHewan(hewan.labaLaba(), -16.8, -1.8, -0.9);
  label("Laba-laba goa", -17, 1.9, -1.8);
  zona(-18, -5);
  taruhHewan(hewan.kepiting(), -22.3, -2, -1.2);
  label("Kepiting & ikan buta", -23, 1.5, -1.5);
  zona(-12, 4);
  taruhHewan(hewan.jangkrik(), -12.5, 3, -0.5);
  label("Jangkrik goa", -12.5, 1.6, 3);

  return (ms: number) => {
    const t = ms / 1000;
    terbang.forEach(({ g, sayap }, i) => {
      const a = t * (0.8 + acak(i) * 0.8) + i * 0.7, r = 2 + acak(i + 2) * 3.5;
      g.position.set(-21 + Math.cos(a) * r, 4.6 + acak(i + 3) * 1.6 + Math.sin(t * 3 + i) * 0.3, Math.sin(a) * r * 0.7);
      g.rotation.y = -a;
      sayap.forEach((s, j) => (s.rotation.z = (j ? 1 : -1) * Math.sin(t * 16 + i) * 0.8));
    });
    ikan.forEach((g, i) => {
      const a = t * 0.5 + i * 1.3;
      g.position.set(TELAGA.x + Math.cos(a) * (1 + i * 0.4), 0.46, TELAGA.z + Math.sin(a) * (0.7 + i * 0.3));
      g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    });
  };
}

// ===== gua, enggang, hutan, dan grafik =====
// pusat dan ukuran gua
const GX = -31, RX = 24, RY = 12, RZ = 18;

const diGua = (x: number, z: number) => Math.hypot((x - GX) / 25, z / 19) < 1.05;

// lubangi bukit supaya ada ruang untuk gua
function ratakanGua(x: number, z: number, h: number) {
  const d = Math.hypot((x - GX) / 25, z / 19);
  return THREE.MathUtils.lerp(0.3, h, THREE.MathUtils.smoothstep(d, 1, 1.15));
}

// lantai yang bisa diinjak: undefined = bukan urusan gua, null = dinding
function lantaiGua(x: number, z: number): number | null | undefined {
  if (halangan(x, z)) return null;
  if (((x - GX) / 22) ** 2 + (z / 16.5) ** 2 < 1) return 0.3;
  if (x > -13 && x < -8 && Math.abs(z) < 4) return 0.3;
  if (x < -8 && Math.abs(z) < 19 && x > -58) return null;
  return undefined;
}

// lukisan dinding: cap tangan (stensil semburan pigmen) yang dihubungkan sulur
// rasio: lebar gambar dikecilkan supaya tangan tidak melar saat ditempel di kubah
function lukisanDinding(benih: number, rasio: number) {
  const k = document.createElement("canvas");
  k.width = k.height = 1024;
  const g = k.getContext("2d")!;
  const r = (i: number) => acak(i + benih * 977);
  const noda = (x: number, y: number, rad: number, rgb: string, a: number) => {
    const w = g.createRadialGradient(x, y, 0, x, y, rad);
    w.addColorStop(0, `rgba(${rgb},${a})`);
    w.addColorStop(0.55, `rgba(${rgb},${a * 0.75})`);
    w.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = w;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  g.fillStyle = "#cdbfa8";
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++)
    noda(r(i) * 1024, r(i + 1) * 1024, 20 + r(i + 2) * 80, ["240,235,224", "170,92,48", "128,112,96"][i % 3], 0.4);

  // 4 kolom x 4 baris, posisinya diacak supaya bergerombol alami
  const tangan = Array.from({ length: 16 }, (_, i) => {
    const x = 512 + (((i % 4) - 1.5) * 190 + (r(i + 10) - 0.5) * 100);
    const y = 225 + Math.floor(i / 4) * 190 + (r(i + 30) - 0.5) * 80;
    return { x, y, a: (r(i + 50) - 0.5) * 1.3, s: 0.8 + r(i + 90) * 0.3, kiri: r(i + 110) > 0.5 };
  });

  // pigmen merah tua di sekitar tiap tangan
  tangan.forEach((t, n) => {
    g.save();
    g.translate(t.x, t.y);
    g.scale(rasio, 1);
    noda(0, 0, 120 * t.s, "118,34,20", 0.92);
    for (let i = 0; i < 700; i++) {
      const s = r(i + n * 800) * 6.28, j = r(i + n * 800 + 1) * 135 * t.s;
      g.fillStyle = "rgba(112,32,18,0.55)";
      g.fillRect(Math.cos(s) * j, Math.sin(s) * j, 3 + r(i) * 3, 3 + r(i + 1) * 3);
    }
    g.restore();
  });

  // sulur berdaun
  g.strokeStyle = "#4a1f16";
  g.lineWidth = 3.5;
  for (const i of [1, 2, 5, 6, 9, 10, 14]) {
    const p = tangan[i - 1], q = tangan[i + (i % 2 ? 3 : 0)];
    const mx = (p.x + q.x) / 2 + (r(i + 70) - 0.5) * 120, my = (p.y + q.y) / 2 + 80;
    g.beginPath();
    g.moveTo(p.x, p.y + 60);
    g.quadraticCurveTo(mx, my, q.x, q.y + 60);
    g.stroke();
    const dx = (p.x + q.x) / 4 + mx / 2, dy = (p.y + q.y + 120) / 4 + my / 2;
    g.beginPath();
    g.ellipse(dx, dy + 18, 11, 22, r(i) - 0.5, 0, 6.29);
    g.moveTo(dx, dy);
    g.lineTo(dx + (r(i) - 0.5) * 20, dy + 40);
    g.stroke();
  }

  // bentuk tangan: telapak, pergelangan, dan 5 jari yang panjangnya berbeda
  tangan.forEach((t, n) => {
    g.save();
    g.translate(t.x, t.y);
    g.scale(rasio * (t.kiri ? -t.s : t.s), t.s);
    g.rotate(t.a);
    g.fillStyle = g.strokeStyle = "#e6d9c2";
    g.beginPath();
    g.moveTo(-22, 68);
    g.bezierCurveTo(-24, 46, -36, 34, -31, -4);
    g.quadraticCurveTo(0, -18, 30, -2);
    g.bezierCurveTo(33, 26, 24, 44, 22, 68);
    g.closePath();
    g.fill();
    g.lineCap = g.lineJoin = "round";
    // [pangkal x, pangkal y, sendi x, sendi y, ujung x, ujung y, tebal]
    for (const [x0, y0, x1, y1, x2, y2, w] of [
      [-22, 30, -46, 14, -62, -12, 17], // jempol
      [-23, 0, -30, -32, -35, -60, 14],
      [-7, -6, -8, -42, -9, -74, 15],
      [10, -5, 13, -38, 16, -66, 14],
      [24, 2, 33, -22, 41, -43, 12],
    ]) {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    // hiasan di dalam telapak: titik atau garis-garis miring
    g.fillStyle = g.strokeStyle = "rgba(90,35,22,0.85)";
    g.lineWidth = 2.5;
    if (n % 3 === 0)
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc((r(n + i + 200) - 0.5) * 38, 4 + r(n + i + 300) * 44, 2.5, 0, 6.29);
        g.fill();
      }
    else if (n % 3 === 1)
      for (let y = 8; y <= 44; y += 12) {
        g.beginPath();
        g.moveTo(-18, y - 6);
        g.lineTo(0, y + 4);
        g.lineTo(18, y - 6);
        g.stroke();
      }
    g.restore();
  });

  // tepi dibuat memudar supaya menyatu dengan batu
  g.globalCompositeOperation = "destination-in";
  const tepi = g.createRadialGradient(512, 512, 380, 512, 512, 535);
  tepi.addColorStop(0, "#000");
  tepi.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = tepi;
  g.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function buatGua(scene: THREE.Scene) {
  // kubah batu, permukaan dibuat kasar ke arah luar
  const g = new THREE.SphereGeometry(1, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  const p = g.attributes.position as THREE.BufferAttribute;
  const titik: number[] = [], warna: number[] = [];
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const xm = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const ym = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    if (xm > 0.9 && ym < 0.42) continue; // mulut gua
    for (let j = i; j < i + 3; j++) {
      v.fromBufferAttribute(p, j);
      const s = acak(Math.round(v.x * 40) * 3 + Math.round(v.y * 40) * 57 + Math.round(v.z * 40) * 131);
      const k = 1 + s * 0.08;
      titik.push(v.x * RX * k, v.y * RY * k, v.z * RZ * k);
      c.set("#6e6555").lerp(new THREE.Color("#c2b59a"), s);
      warna.push(c.r, c.g, c.b);
    }
  }
  const kubah = new THREE.BufferGeometry();
  kubah.setAttribute("position", new THREE.Float32BufferAttribute(titik, 3));
  kubah.setAttribute("color", new THREE.Float32BufferAttribute(warna, 3));
  kubah.computeVertexNormals();
  const batu = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(kubah, batu);
  mesh.position.set(GX, 0, 0);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);

  // lukisan menempel di dinding belakang, kiri, kanan, dan langit-langit
  [[-0.75, 1.5, 0.7, 0.8], [1.05, 1.1, 0.75, 0.75], [-2.15, 1.1, 0.75, 0.75], [-0.6, 1.2, 0.2, 0.55]]
    .forEach(([a, b, t, u], i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16, a, b, t, u),
        new THREE.MeshLambertMaterial({ map: lukisanDinding(i, [0.5, 0.6, 0.6, 0.85][i]), transparent: true, side: THREE.BackSide,
          emissive: "#ffffff", emissiveIntensity: 0.06 }));
      m.scale.set(RX * 0.97, RY * 0.97, RZ * 0.97);
      m.position.set(GX, 0, 0);
      scene.add(m);
    });

  // stalagmit dan stalaktit di sisi ruangan
  const abu = new THREE.MeshLambertMaterial({ color: "#a89c84", flatShading: true });
  for (let i = 0; i < 80; i++) {
    const s = 0.5 + acak(i) * 5.3, atas = i % 2 === 0;
    const x = Math.cos(s + 0.6) * (atas ? 14 : 20), z = Math.sin(s + 0.6) * (atas ? 10 : 14.5);
    const h = 0.6 + acak(i + 3) * 1.8;
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.2 + acak(i + 4) * 0.4, h, 7), abu);
    const langit = RY * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (z / RZ) ** 2));
    m.position.set(GX + x, atas ? langit - h / 2 + 0.2 : 0.3 + h / 2, z);
    if (atas) m.rotation.x = Math.PI;
    scene.add(m);
  }

  // cahaya hangat seperti obor
  for (const [x, z] of [[-48, 4], [-36, -6], [-24, 6], [-14, -3]]) {
    const lampu = new THREE.PointLight("#ffc27a", 75, 28);
    lampu.position.set(x, 4, z);
    scene.add(lampu);
  }
  return mesh;
}

// burung enggang: paruh lengkung, tanduk, ekor putih bergaris hitam, sayap berbulu
function buatEnggang(terbang: boolean) {
  const burung = new THREE.Group();
  const bahan = (w: string) => new THREE.MeshLambertMaterial({ color: w, side: THREE.DoubleSide });
  const hitam = "#161514", putih = "#f2eee4";
  const tambah = (g: THREE.BufferGeometry, w: string, x: number, y: number, z: number, induk: THREE.Object3D = burung) => {
    const m = new THREE.Mesh(g, bahan(w));
    m.position.set(x, y, z);
    m.castShadow = true;
    induk.add(m);
    return m;
  };
  const lonjong = (w: string, x: number, y: number, z: number, rx: number, ry: number, rz: number) =>
    tambah(new THREE.SphereGeometry(1, 18, 14).scale(rx, ry, rz), w, x, y, z);
  lonjong(hitam, 0, 0, 0, 0.34, 0.36, 0.72);
  lonjong(putih, 0, -0.18, -0.25, 0.25, 0.22, 0.4);
  lonjong(hitam, 0, 0.36, 0.52, 0.17, 0.3, 0.19).rotation.x = 0.5;
  lonjong(hitam, 0, 0.62, 0.68, 0.21, 0.2, 0.23);
  for (const s of [-1, 1]) lonjong("#c62f1e", s * 0.18, 0.67, 0.78, 0.05, 0.05, 0.05);
  const paruh = (y: number, r: number, w: string, pj: number, lentik: number) => {
    const g = new THREE.ConeGeometry(r, pj, 12, 8).rotateX(Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getZ(i) / pj + 0.5;
      p.setY(i, p.getY(i) + u * u * lentik);
    }
    g.computeVertexNormals();
    tambah(g, w, 0, y, 0.82 + pj / 2);
  };
  paruh(0.6, 0.14, "#f4c531", 0.95, -0.25);
  paruh(0.77, 0.12, "#e8701c", 0.6, 0.2); // tanduk melengkung ke atas
  for (const [w, z, pj] of [[putih, -0.95, 0.5], [hitam, -1.32, 0.26], [putih, -1.62, 0.34]] as const)
    tambah(new THREE.BoxGeometry(0.4, 0.05, pj), w, 0, -0.02, z);
  const bentuk = new THREE.Shape().moveTo(0, -0.45).quadraticCurveTo(1.2, -0.75, 2.3, -0.3)
    .lineTo(2.85, -0.15).lineTo(2.3, -0.02).lineTo(2.75, 0.18).lineTo(2.15, 0.22).lineTo(2.5, 0.52)
    .lineTo(1.85, 0.45).quadraticCurveTo(1, 0.8, 0, 0.5);
  const pita = new THREE.Shape().moveTo(0, 0.18).lineTo(1.9, 0.12).lineTo(1.85, 0.38).quadraticCurveTo(1, 0.6, 0, 0.42);
  let sayap: THREE.Group[] = [];
  if (terbang) {
    sayap = [1, -1].map((s) => {
      const poros = new THREE.Group();
      poros.scale.x = s;
      burung.add(poros);
      tambah(new THREE.ShapeGeometry(bentuk).rotateX(-Math.PI / 2), hitam, 0.15, 0.12, 0, poros);
      tambah(new THREE.ShapeGeometry(pita).rotateX(-Math.PI / 2), putih, 0.15, 0.135, 0, poros);
      return poros;
    });
  } else {
    for (const s of [-1, 1]) {
      lonjong("#232220", s * 0.31, 0.03, -0.1, 0.07, 0.24, 0.64);
      tambah(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 6), "#6b6252", s * 0.13, -0.42, 0.05);
    }
  }
  return { burung, sayap };
}

// hutan tinggi dan pakis di seluruh area jelajah
function buatHutan(scene: THREE.Scene, tinggi: (x: number, z: number) => number) {
  const k = document.createElement("canvas");
  k.width = k.height = 256;
  const g = k.getContext("2d")!;
  for (let i = 0; i < 170; i++) {
    const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 108;
    g.fillStyle = ["#ffffff", "#d8e8c8", "#b4c8a0", "#eef6d8"][i % 4];
    g.beginPath();
    g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 19, 7.5, acak(i + 7) * 3.14, 0, 6.29);
    g.fill();
  }
  const peta = new THREE.CanvasTexture(k);
  peta.colorSpace = THREE.SRGBColorSpace;
  const lembar = [0, 1, 2].map((i) => new THREE.PlaneGeometry(2.6, 2.6).rotateX(-0.6).rotateY((i * Math.PI) / 3));
  const daun = new THREE.InstancedMesh(mergeGeometries(lembar),
    new THREE.MeshLambertMaterial({ map: peta, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#16260c" }), 260 * 16);
  const batangPohon = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 1, 1, 8),
    new THREE.MeshLambertMaterial({ color: "#7a6250" }), 260);
  const pakis = new THREE.InstancedMesh(mergeGeometries(Array.from({ length: 8 }, (_, i) =>
    new THREE.ConeGeometry(0.22, 1.5, 3).scale(1, 1, 0.2).translate(0, 0.75, 0).rotateZ(-1).rotateY((i * Math.PI) / 4))),
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 1600);
  const o = new THREE.Object3D(), c = new THREE.Color();
  const batang: [number, number][] = [];
  const terlarang = (x: number, z: number) =>
    (x > -20 && x < 42 && z > -42 && z < 44) || tinggi(x, z) > 3 || diGua(x, z);
  const taruh = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number) => {
    o.position.set(x, y, z);
    o.rotation.set(0, acak(i) * 6.28, 0);
    o.scale.set(sx, sy, sx);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  };
  for (let i = 0; i < 260; i++) {
    const x = -8 + acak(i + 2000) * 110, z = -125 + acak(i + 2001) * 210;
    const t = terlarang(x, z) ? 0 : 6 + acak(i + 2002) * 7, y = tinggi(x, z);
    taruh(batangPohon, i, x, y + t / 2, z, t ? 0.3 : 0, t);
    if (t) batang.push([x, z]);
    for (let j = 0; j < 16; j++) {
      const n = i * 16 + j, s = t ? 0.7 + acak(n + 4) * 0.8 : 0;
      taruh(daun, n, x + (acak(n + 1) - 0.5) * 5, y + t + (acak(n + 2) - 0.6) * 3, z + (acak(n + 3) - 0.5) * 5, s, s);
      daun.setColorAt(n, c.set(["#3f7326", "#578a2b", "#76a838", "#8fae42"][n % 4]));
    }
  }
  for (let i = 0; i < 1600; i++) {
    const x = -8 + acak(i + 3000) * 100, z = -110 + acak(i + 3001) * 190;
    const s = tinggi(x, z) > 3 || diGua(x, z) || Math.abs(z - Math.sin(x * 0.18) * 4) < 2.5 ? 0 : 0.4 + acak(i + 3002) * 0.7;
    taruh(pakis, i, x, tinggi(x, z), z, s, s);
    pakis.setColorAt(i, c.set(["#578a2b", "#76a838", "#3f7326"][i % 3]));
  }
  batangPohon.castShadow = daun.castShadow = true;
  scene.add(batangPohon, daun, pakis);
  return batang;
}

function pasangTambahan(
  scene: THREE.Scene, renderer: THREE.WebGLRenderer, matahari: THREE.DirectionalLight,
  daratan: THREE.Mesh, camera: THREE.Camera, sasaran: THREE.Vector3,
  tinggi: (x: number, z: number) => number,
) {
  // grafik: warna sinematik dan bayangan lebih tajam
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  matahari.intensity = 3;
  matahari.shadow.mapSize.set(4096, 4096);
  matahari.shadow.bias = -0.0004;
  matahari.shadow.normalBias = 0.05;
  daratan.castShadow = true;

  const kubah = buatGua(scene);
  const isiGua = buatIsiGua(scene);
  const kawanan = Array.from({ length: 7 }, (_, i) => {
    const e = buatEnggang(true);
    e.burung.scale.setScalar(i < 2 ? 1.5 : 1);
    scene.add(e.burung);
    return e;
  });
  // sepasang enggang bertengger dekat jalan setapak
  const dasar = tinggi(11, -10);
  const kayu = new THREE.MeshLambertMaterial({ color: "#6f5a42" });
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 5, 8), kayu);
  tiang.position.set(13, dasar + 2.5, -10);
  const dahan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 5, 8).rotateZ(Math.PI / 2), kayu);
  dahan.position.set(11, dasar + 4.6, -10);
  scene.add(tiang, dahan);
  [[9.6, 0.4], [11.4, -0.5]].forEach(([x, putar]) => {
    const e = buatEnggang(false);
    e.burung.position.set(x, dasar + 5.3, -10);
    e.burung.rotation.y = putar;
    scene.add(e.burung);
  });
  const batang = buatHutan(scene, tinggi);
  const geser = matahari.position.clone();
  scene.add(matahari.target);
  const sinar = new THREE.Raycaster(), arah = new THREE.Vector3(), asli = new THREE.Vector3();

  return {
    batang,
    update(ms: number) {
      isiGua(ms);
      // bayangan mengikuti pemain ke seluruh map
      matahari.target.position.copy(sasaran);
      matahari.position.copy(sasaran).add(geser);
      kawanan.forEach(({ burung, sayap }, i) => {
        const s = ms * 0.00016 * (1 + (i % 3) * 0.15) + i * 0.9, r = 24 + i * 7;
        burung.position.set(2 + Math.cos(s) * r, 22 + i * 2 + Math.sin(s * 3) * 1.5, -10 + Math.sin(s) * r);
        burung.rotation.y = -s;
        const kepak = Math.sin(ms * 0.006 + i) * 0.55;
        sayap[0].rotation.z = kepak;
        sayap[1].rotation.z = -kepak;
      });
    },
    // kamera tidak menembus dinding gua
    render() {
      asli.copy(camera.position);
      if (diGua(sasaran.x, sasaran.z)) {
        arah.subVectors(camera.position, sasaran);
        const jarak = arah.length();
        sinar.set(sasaran, arah.normalize());
        sinar.far = jarak;
        const kena = sinar.intersectObject(kubah)[0];
        if (kena) camera.position.copy(sasaran).addScaledVector(arah, kena.distance * 0.85);
      }
      renderer.render(scene, camera);
      camera.position.copy(asli);
    },
  };
}

// ===== tampilan utama =====
const TUR = [
  { nama: "Pemandangan", kamera: [34, 34, 78], lihat: [-8, 12, -5], teks: "Bentang alam karst Sangkulirang-Mangkalihat di Kutai Timur dan Berau." },
  { nama: "Gua", kamera: [-10, 4, 0.5], lihat: [-24, 4, 0], teks: "Gua-gua di karst ini menyimpan lukisan prasejarah, seperti cap tangan (ini ilustrasi)." },
  { nama: "Enggang", kamera: [8, 7.5, -1], lihat: [10.8, 5.5, -10], teks: "Burung enggang, burung berparuh besar yang dihormati masyarakat Dayak." },
  { nama: "Tebing kapur", kamera: [20, 18, -30], lihat: [-24, 14, -14], teks: "Menara dan tebing batu kapur yang terkikis air." },
];

export default function Karst3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);

  const terbang = useRef<(i: number) => void>(() => {});
  const jalanJalan = useRef<() => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 110, 420); // sama dengan warna horizon langit
    const camera = new THREE.PerspectiveCamera(55, 1, 1, 1200);
    camera.position.set(34, 34, 78);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.set(-8, 12, -5);
    kontrol.enablePan = false;
    kontrol.minDistance = 35;
    kontrol.maxDistance = 220;
    kontrol.maxPolarAngle = Math.PI / 2.15;

    scene.add(new THREE.HemisphereLight("#e8f4ff", "#1f3d24", 1.4));
    const matahari = new THREE.DirectionalLight("#ffe6a3", 2.4); // cahaya sore dari samping
    matahari.position.set(70, 32, 30);
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

    // puncak-puncak runcing sepanjang punggung bukit
    const puncak = Array.from({ length: 190 }, (_, i) => {
      const z = -150 + acak(i) * 220;
      const x = -28 + (acak(i + 500) - 0.5) * 30 + Math.sin(z * 0.03) * 6;
      return { x, z, t: 6 + acak(i + 900) * 11, r: 4 + acak(i + 1300) * 5 };
    });
    puncak.push({ x: -26, z: -12, t: 22, r: 12 }); // puncak tertinggi

    // noise acak halus agar bentuk dan warna tidak berulang
    const hash2 = (x: number, z: number) => acak(x * 1.37 + z * 57.31);
    const noise = (x: number, z: number) => {
      const ix = Math.floor(x), iz = Math.floor(z);
      const fx = x - ix, fz = z - iz;
      const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
      return THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(hash2(ix, iz), hash2(ix + 1, iz), u),
        THREE.MathUtils.lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), u), v);
    };
    const fbm = (x: number, z: number) =>
      noise(x, z) * 0.57 + noise(x * 2.1, z * 2.1) * 0.29 + noise(x * 4.3, z * 4.3) * 0.14;

    function tinggiAsli(x: number, z: number) {
      const dasarHutan = fbm(x * 0.05, z * 0.05) * 2.4 - 1.2;
      const ujung = THREE.MathUtils.clamp((80 - z) / 25, 0, 1) * THREE.MathUtils.clamp((z + 170) / 30, 0, 1);
      const tengah = x + 28 - Math.sin(z * 0.03) * 6;
      if (Math.abs(tengah) > 45 || ujung === 0) return dasarHutan;
      // benteng karst: badan tebal dengan sisi curam
      const badan = 13 * Math.exp(-((tengah / 17) ** 4)) * (0.7 + fbm(z * 0.08, 3) * 0.6);
      // koordinat sedikit digeser supaya puncak tidak berbentuk kerucut mulus
      const gx = x + (fbm(x * 0.22, z * 0.22) - 0.5) * 6;
      const gz = z + (fbm(z * 0.22, x * 0.22) - 0.5) * 6;
      let runcing = 0;
      for (const p of puncak) {
        const d = Math.hypot(gx - p.x, gz - p.z);
        if (d < p.r) runcing = Math.max(runcing, p.t * Math.pow(1 - d / p.r, 0.8));
      }
      const kuat = THREE.MathUtils.clamp((badan + runcing) / 10, 0, 1);
      const alur = (1 - Math.abs(noise(x * 0.45, z * 0.3) * 2 - 1)) * 4; // celah dan rekahan
      const kasar = (fbm(x * 0.7, z * 0.7) - 0.5) * 3;
      return dasarHutan + (badan + runcing + (alur + kasar - 2) * kuat) * ujung;
    }
    // tanah di depan gua diratakan, bukit dilubangi untuk ruang gua
    function tinggi(x: number, z: number) {
      const rata = 1 - THREE.MathUtils.smoothstep(Math.hypot(x + 4, z), 6, 11);
      return ratakanGua(x, z, THREE.MathUtils.lerp(tinggiAsli(x, z), 0.3, rata));
    }
    const diArea = (x: number, z: number) => x > -14 && x < 42 && z > -42 && z < 44;
    const curam = (x: number, z: number) =>
      Math.hypot(tinggi(x + 0.6, z) - tinggi(x - 0.6, z), tinggi(x, z + 0.6) - tinggi(x, z - 0.6)) / 1.2;

    // daratan: titik dipadatkan di sekitar tebing supaya detailnya tajam
    const tanah = new THREE.PlaneGeometry(2, 2, 360, 360).rotateX(-Math.PI / 2);
    const pos = tanah.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i), v = pos.getZ(i);
      const x = -28 + 290 * u * (0.25 + 0.75 * u * u);
      const z = -45 + 290 * v * (0.45 + 0.55 * v * v);
      pos.setXYZ(i, x, tinggi(x, z), z);
    }
    tanah.computeVertexNormals();
    const n = tanah.attributes.normal;
    const warna = new Float32Array(pos.count * 3);
    const c = new THREE.Color(), c2 = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const bercak = fbm(x * 0.18, z * 0.18);
      if (y > 3) c.set("#3f5f24").lerp(c2.set("#93a23c"), THREE.MathUtils.smoothstep(bercak, 0.3, 0.7));
      else c.set("#1c3019").lerp(c2.set("#34481f"), bercak);
      // batu kapur muncul di lereng curam, dengan guratan tegak
      const batu = THREE.MathUtils.smoothstep(0.75 - n.getY(i) + (fbm(x * 0.3, z * 0.3) - 0.5) * 0.7, 0, 0.2);
      if (y > 5 && batu > 0) {
        const garis = noise(x * 1.6 + z * 1.1, y * 0.15);
        c2.set("#6f6a5c").lerp(new THREE.Color("#cfc6ae"), garis);
        c.lerp(c2, batu);
      }
      warna.set([c.r, c.g, c.b], i * 3);
    }
    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    const daratan = new THREE.Mesh(tanah, new THREE.MeshLambertMaterial({ vertexColors: true }));
    daratan.receiveShadow = true;
    scene.add(daratan);

    // tajuk pohon bergerigi, bukan bola rapi
    const tajuk = new THREE.IcosahedronGeometry(1, 0);
    const t = tajuk.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < t.count; i++) {
      const k = 0.65 + acak(t.getX(i) * 7 + t.getY(i) * 13 + t.getZ(i) * 19) * 0.7;
      t.setXYZ(i, t.getX(i) * k, t.getY(i) * k, t.getZ(i) * k);
    }
    tajuk.computeVertexNormals();

    const diTebing = 18000, jumlah = diTebing + 45000; // kurangi kalau laptop terasa berat
    const pohon = new THREE.InstancedMesh(tajuk, new THREE.MeshLambertMaterial(), jumlah);
    const o = new THREE.Object3D();
    for (let i = 0; i < jumlah; i++) {
      const lereng = i < diTebing;
      const x = lereng ? -58 + acak(i + 0.1) * 60 : -160 + acak(i + 0.1) * 330;
      const z = lereng ? -150 + acak(i + 0.2) * 225 : -230 + acak(i + 0.2) * 350;
      const y = tinggi(x, z);
      const gundul = y > 5 && curam(x, z) > 1.5; // dinding curam dibiarkan terbuka
      const u = gundul || diArea(x, z) || diGua(x, z) ? 0 : (y > 4 ? 0.3 + acak(i + 0.3) * 0.55 : 0.55 + acak(i + 0.3) * 0.85);
      o.position.set(x, y + u * 0.35, z);
      o.rotation.set(0, acak(i + 0.5) * 6.28, 0);
      o.scale.set(u, u * (0.8 + acak(i + 0.6) * 0.8), u);
      o.updateMatrix();
      pohon.setMatrixAt(i, o.matrix);
      const rumpun = THREE.MathUtils.smoothstep(fbm(x * 0.09, z * 0.09), 0.3, 0.7);
      if (y > 4) c.set("#355a22").lerp(c2.set("#9aaa3a"), rumpun);
      else c.set("#172c17").lerp(c2.set("#3c5424"), rumpun);
      pohon.setColorAt(i, c.multiplyScalar(0.75 + acak(i + 0.7) * 0.5));
    }
    scene.add(pohon);

    // langit dan awan realistis
    scene.add(createRealisticSky({ coverage: 0.55 }));

    function benda(g: THREE.BufferGeometry, warnaBenda: string, x: number, y: number, z: number) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warnaBenda, fog: false }));
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    }

    // pegunungan biru di kejauhan, termasuk bukit berpuncak datar
    for (let i = 0; i < 40; i++) {
      const s = (i / 40) * Math.PI * 2;
      const gunung = benda(new THREE.ConeGeometry(40 + acak(i) * 25, 16 + acak(i + 7) * 18, 7), i % 2 ? "#8faecb" : "#7d9fc2",
        Math.cos(s) * 330, 4, Math.sin(s) * 330);
      gunung.rotation.y = acak(i) * 3;
    }
    benda(new THREE.CylinderGeometry(15, 21, 38, 6), "#6f93ba", 90, 19, -290);

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, far: 200 });
    const peta: THREE.Texture[] = [];
    function lukis(u: number, gambar: (g: CanvasRenderingContext2D) => void) {
      const k = document.createElement("canvas");
      k.width = k.height = u;
      gambar(k.getContext("2d")!);
      const t = new THREE.CanvasTexture(k);
      t.colorSpace = THREE.SRGBColorSpace;
      peta.push(t);
      return t;
    }
    function taruh(g: THREE.BufferGeometry, w: string, x: number, y: number, z: number, map?: THREE.Texture) {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: w, map: map ?? null, flatShading: true }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    }

    // jalan setapak menuju gua
    const jalur = (x: number) => Math.sin(x * 0.18) * 4;
    for (let x = -6; x < 36; x += 0.7)
      taruh(new THREE.CircleGeometry(1.6 + acak(x) * 0.4, 9).rotateX(-Math.PI / 2), "#a5784a", x, tinggi(x, jalur(x)) + 0.06 + acak(x + 1) * 0.02, jalur(x));

    const bongkah = (r: number, x: number, y: number, z: number, i: number) => {
      const m = taruh(new THREE.DodecahedronGeometry(r, 1), ["#8d8676", "#a39c8b", "#767062"][i % 3], x, y, z);
      m.rotation.set(acak(i) * 3, acak(i + 1) * 3, 0);
      return m;
    };
    // gua, enggang, dan grafik tambahan
    const ekstra = pasangTambahan(scene, renderer, matahari, daratan, camera, kontrol.target, tinggi);

    // pohon berdaun, rumput, dan batu di kaki tebing
    const gambarDaun = lukis(256, (g) => {
      for (let i = 0; i < 260; i++) {
        const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 108;
        g.fillStyle = ["#ffffff", "#d8e8c8", "#b4c8a0", "#eef6d8"][i % 4];
        g.beginPath();
        g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 17, 8, acak(i + 7) * 3.14, 0, 6.29);
        g.fill();
      }
    });
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(3, 3).rotateX(-0.5).rotateY((i * Math.PI) / 3)));
    const atasDaun = kartu.attributes.normal;
    for (let i = 0; i < atasDaun.count; i++) atasDaun.setXYZ(i, 0, 1, 0);
    const daun = new THREE.InstancedMesh(kartu, new THREE.MeshLambertMaterial({ map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide }), 90 * 12);
    const batang: [number, number][] = [...ekstra.batang];
    for (let i = 0; i < 90; i++) {
      const x = -4 + acak(i + 600) * 46, z = -42 + acak(i + 601) * 86;
      const t = Math.abs(z - jalur(x)) < 4 || Math.hypot(x + 6, z) < 12 ? 0 : 4 + acak(i + 602) * 3;
      const y = tinggi(x, z);
      if (t) {
        taruh(new THREE.CylinderGeometry(0.18, 0.35, t, 6), "#6b4f38", x, y + t / 2, z);
        batang.push([x, z]);
      }
      for (let j = 0; j < 12; j++) {
        const n = i * 12 + j;
        o.position.set(x + (acak(n + 1) - 0.5) * 3.6, y + t + (acak(n + 2) - 0.4) * 2.2, z + (acak(n + 3) - 0.5) * 3.6);
        o.rotation.set(0, acak(n) * 6.28, 0);
        o.scale.setScalar(t ? 0.7 + acak(n + 4) * 0.5 : 0);
        o.updateMatrix();
        daun.setMatrixAt(n, o.matrix);
        daun.setColorAt(n, c.set(["#4c7a26", "#659230", "#80aa3a", "#9cbf48"][n % 4]));
      }
    }
    daun.castShadow = true;
    scene.add(daun);
    const helai = mergeGeometries([-1, 0, 1].map((s) =>
      new THREE.ConeGeometry(0.035, 0.7, 3).translate(0, 0.35, 0).rotateZ(-s * 0.35).translate(s * 0.07, 0, s * 0.04)));
    const atasRumput = helai.attributes.normal;
    for (let i = 0; i < atasRumput.count; i++) atasRumput.setXYZ(i, 0, 1, 0);
    const angin = { value: 0 };
const bahanRumput = new THREE.MeshLambertMaterial();
bahanRumput.onBeforeCompile = (shader) => {
  shader.uniforms.uWaktu = angin;
  shader.vertexShader = "uniform float uWaktu;\n" + shader.vertexShader.replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
    float fase = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.25;
    float goyang = (sin(uWaktu * 2.0 + fase) + 0.4 * sin(uWaktu * 3.7 + fase * 2.0)) * 0.15;
    vec3 arah = transpose(mat3(instanceMatrix)) * vec3(1.0, 0.0, 0.4);
    transformed += arah * goyang * position.y;`
  );
};
const rumput = new THREE.InstancedMesh(helai, bahanRumput, 14000);
    for (let i = 0; i < 14000; i++) {
      const x = -8 + acak(i + 1100) * 50, z = -42 + acak(i + 1101) * 86;
      o.position.set(x, tinggi(x, z), z);
      o.rotation.set(0, acak(i + 1102) * 6.28, 0);
      o.scale.setScalar(Math.abs(z - jalur(x)) < 2 ? 0 : 0.6 + acak(i + 1103));
      o.updateMatrix();
      rumput.setMatrixAt(i, o.matrix);
      rumput.setColorAt(i, c.set(["#8fae42", "#a9c255", "#c9c873", "#6f9434"][i % 4]));
    }
    scene.add(rumput);
    for (let i = 0; i < 60; i++) {
      const x = -4 + acak(i + 1200) * 44, z = -40 + acak(i + 1201) * 82;
      if (Math.abs(z - jalur(x)) > 2.5) bongkah(0.2 + acak(i) * 0.5, x, tinggi(x, z) + 0.1, z, i);
    }

    // karakter: bisa masuk gua, tidak bisa memanjat dinding atau menembus batang
    const lantai = (x: number, z: number) => {
      const g = lantaiGua(x, z);
      if (g !== undefined) return g;
      if (x < -60 || x > 105 || z < -125 || z > 85 || curam(x, z) > 1.2) return null;
      if (batang.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.6)) return null;
      return tinggi(x, z);
    };
    const karakter = buatPemain(scene, camera, kontrol, lantai, [20, tinggi(20, jalur(20)), jalur(20)], jenis);

    pemain.current = karakter;

    const tujuan = new THREE.Vector3(), pandang = new THREE.Vector3();
    let bergerak = false, sebelum = 0;
    terbang.current = (i) => {
      tujuan.fromArray(TUR[i].kamera);
      pandang.fromArray(TUR[i].lihat);
      bergerak = true;
      karakter.berhenti();
      kontrol.minDistance = 10;
      setAktif(i);
    };
    jalanJalan.current = () => {
      bergerak = false;
      kontrol.minDistance = 4;
      karakter.mulai();
      setAktif(-1);
    };
    kontrol.addEventListener("start", () => { bergerak = false; });

    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    renderer.setAnimationLoop((ms) => {
      angin.value = ms / 1000;
      karakter.update(Math.min((ms - sebelum) / 1000, 0.05));
      karakter.update(Math.min((ms - sebelum) / 1000, 0.05));
      sebelum = ms;
      if (bergerak) {
        camera.position.lerp(tujuan, 0.05);
        kontrol.target.lerp(pandang, 0.05);
        if (camera.position.distanceTo(tujuan) < 0.1) bergerak = false;
      }
      kontrol.update();
      ekstra.update(ms);
      ekstra.render();
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      karakter.lepasKontrol();
      peta.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0 ? "Jalan: WASD atau panah. Lari: Shift. Ikuti jalan setapak menuju gua." : TUR[aktif].teks}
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