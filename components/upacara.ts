import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buatManusia } from "./manusia";

// Adegan di sini gambaran sederhana untuk pengenalan, bukan urutan ritual yang asli.
export const ACARA = [
  { nama: "Pelas Tahun", teks: "Pelas Tahun: upacara syukur setelah panen. Warga berkumpul mengelilingi hasil panen bersama tetua adat." },
  { nama: "Pengeruan", teks: "Pengeruan: ritual sebelum menanam padi. Warga menugal tanah dan menyiapkan benih." },
  { nama: "Kanjet Ledo", teks: "Tari Kanjet Ledo (tari gong): gerak lembut penari putri dengan kipas bulu enggang." },
  { nama: "Hudoq", teks: "Tari Hudoq: penari bertopeng kayu dan berkostum daun, berkaitan dengan ritual pertanian." },
  { nama: "Pamung Tawai", teks: "Tari Pamung Tawai: tarian untuk menyambut tamu yang datang ke desa." },
];

type Orang = ReturnType<typeof buatManusia>;

export function buatUpacara(scene: THREE.Scene) {
  const adegan = ACARA.map(() => {
    const g = new THREE.Group();
    g.position.set(0, 0, 2);
    g.visible = false;
    scene.add(g);
    return g;
  });
  const gerak: ((t: number) => void)[] = [];

  function benda(induk: THREE.Object3D, g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number) {
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    induk.add(m);
    return m;
  }
  function orang(induk: THREE.Object3D, m: Orang, x: number, z: number, hadap: number) {
    m.grup.scale.setScalar(1.3);
    m.grup.position.set(x, 0, z);
    m.grup.rotation.y = hadap;
    induk.add(m.grup);
    return m;
  }
  function langkah(m: Orang, t: number, besar: number) {
    for (let k = 0; k < 2; k++) {
      const a = Math.sin(t + k * Math.PI) * besar;
      m.paha[k].rotation.x = a;
      m.lutut[k].rotation.x = Math.max(0, -a);
    }
  }
  // wadah hasil panen atau benih
  function bakul(induk: THREE.Object3D, x: number, y: number, z: number, isi: string) {
    benda(induk, new THREE.CylinderGeometry(0.42, 0.3, 0.45, 14), "#a9783e", x, y + 0.22, z);
    benda(induk, new THREE.SphereGeometry(0.38, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), isi, x, y + 0.42, z).scale.y = 0.6;
  }

  // 1. Pelas Tahun: lingkaran warga mengelilingi sesaji panen
  {
    const g = adegan[0];
    benda(g, new THREE.CylinderGeometry(1.7, 1.8, 0.35, 28), "#6b4a2b", 0, 0.18, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      bakul(g, Math.sin(a) * 1.15, 0.35, Math.cos(a) * 1.15, i % 2 ? "#e2b23c" : "#efe6c8");
    }
    for (let i = 0; i < 16; i++)
      benda(g, new THREE.SphereGeometry(0.15, 10, 8), ["#d93b3b", "#f2a130", "#6f9434"][i % 3], Math.sin(i * 2.4) * 0.6, 0.5 + (i % 3) * 0.08, Math.cos(i * 2.4) * 0.6);
    const tetua = orang(g, buatManusia(false), 0, -2.6, 0);
    benda(tetua.grup, new THREE.CylinderGeometry(0.025, 0.03, 1.9, 8), "#4a2a20", 0.42, 0.95, 0.15);
    const warga = Array.from({ length: 10 }, (_, i) => orang(g, buatManusia(i % 2 === 0), 0, 0, 0));
    gerak.push((t) => {
      tetua.bahu.forEach((b, k) => { b.rotation.x = -0.9 + Math.sin(t * 1.2) * 0.35; b.rotation.z = k ? 0.35 : -0.35; });
      warga.forEach((m, i) => {
        const a = (i / 10) * Math.PI * 2 + t * 0.18;
        m.grup.position.set(Math.sin(a) * 4.2, 0, Math.cos(a) * 4.2);
        m.grup.rotation.y = a + Math.PI / 2;
        langkah(m, t * 2.6, 0.25);
        m.bahu.forEach((b, k) => (b.rotation.z = (k ? 1 : -1) * 0.6));
      });
    });
  }

  // 2. Pengeruan: ladang, penugal di depan dan pembawa benih di belakang
  {
    const g = adegan[1];
    benda(g, new THREE.BoxGeometry(12, 0.08, 8), "#6e4d2e", 0, 0.04, 0);
    for (let x = -5; x <= 5; x += 1)
      for (let z = -3; z <= 3; z += 1.5) benda(g, new THREE.SphereGeometry(0.16, 8, 6), "#553a22", x, 0.08, z).scale.y = 0.45;
    for (const x of [-6.5, 6.5]) bakul(g, x, 0, 2.5, "#e2b23c");
    const penugal = [-3.6, -1.2, 1.2, 3.6].map((x) => {
      const m = orang(g, buatManusia(false), x, 0.8, 0);
      const tugal = benda(m.grup, new THREE.CylinderGeometry(0.03, 0.02, 1.8, 8), "#c9a56b", 0, 0.9, 0.55);
      return { m, tugal };
    });
    const penabur = [-3.6, -1.2, 1.2, 3.6].map((x) => {
      const m = orang(g, buatManusia(true), x, -1.6, 0);
      bakul(m.grup, 0, 0.75, 0.32, "#efe6c8");
      return m;
    });
    gerak.push((t) => {
      penugal.forEach(({ m, tugal }, i) => {
        const hentak = Math.max(0, Math.sin(t * 3 + i * 0.8));
        tugal.position.y = 0.92 + hentak * 0.35;
        m.grup.rotation.x = (1 - hentak) * 0.12;
        m.bahu.forEach((b) => (b.rotation.x = -0.7 - hentak * 0.35));
        m.siku.forEach((e) => (e.rotation.x = -0.5));
      });
      penabur.forEach((m, i) => {
        m.bahu[0].rotation.x = -0.7; // tangan kiri memegang bakul
        m.siku[0].rotation.x = -0.8;
        m.bahu[1].rotation.x = -0.5 - Math.max(0, Math.sin(t * 2 + i)) * 0.6; // tangan kanan menabur
        langkah(m, t * 2 + i, 0.15);
      });
    });
  }

  // 3 & 5. tarian berkostum adat
  function tarian(g: THREE.Group, posisi: number[][], cewek: (i: number) => boolean, kipas: boolean, tinggi: number) {
    return posisi.map(([x, z], i) => {
      const m = orang(g, buatManusia(cewek(i), kipas), x, z, 0);
      m.grup.position.y = tinggi;
      return { m, x, z };
    });
  }
  {
    const g = adegan[2];
    const posisi = [[-3.6, 0.6], [-1.2, -0.4], [1.2, -0.4], [3.6, 0.6]];
    for (const [x, z] of posisi) { // gong tempat menari
      benda(g, new THREE.CylinderGeometry(0.75, 0.8, 0.22, 28), "#a9812f", x, 0.11, z);
      benda(g, new THREE.SphereGeometry(0.2, 14, 8), "#c9a23a", x, 0.22, z).scale.y = 0.35;
    }
    const penari = tarian(g, posisi, () => true, true, 0.26);
    gerak.push((t) =>
      penari.forEach(({ m }, i) => {
        const p = t * 0.9 + i * 0.3;
        m.grup.rotation.y = Math.sin(p * 0.5) * 0.9;
        m.grup.position.y = 0.26 - Math.abs(Math.sin(p)) * 0.06;
        m.bahu.forEach((b, k) => { b.rotation.z = (k ? 1 : -1) * (1.1 + Math.sin(p + k * Math.PI) * 0.6); b.rotation.x = -0.2; });
        m.siku.forEach((e, k) => (e.rotation.z = (k ? 1 : -1) * (0.5 + Math.sin(p * 1.5 + k) * 0.35)));
      }),
    );
  }

  // 4. Hudoq: topeng kayu dan rumbai daun
  {
    const g = adegan[3];
    const helai = (jumlah: number, r: number, panjang: number, y: number, benih: number) =>
      Array.from({ length: jumlah }, (_, i) => {
        const a = (i / jumlah) * Math.PI * 2;
        return new THREE.ConeGeometry(0.055, panjang, 4).scale(1, 1, 0.3).rotateX(Math.PI)
          .translate(0, -panjang / 2, 0).rotateX(-0.16 - ((i * 7 + benih) % 5) * 0.03).translate(0, y, r).rotateY(a);
      });
    const penari = [-3.6, -1.2, 1.2, 3.6].map((x, i) => {
      const m = orang(g, buatManusia(false, false, { baju: "#4f7a2c", celana: "#3f6324" }), x, 0, 0);
      benda(m.grup, mergeGeometries([...helai(22, 0.2, 0.55, 1.5, i), ...helai(24, 0.18, 0.55, 1.18, i + 1), ...helai(26, 0.19, 0.65, 0.92, i + 2)]), "#6f9a34", 0, 0, 0);
      m.bahu.forEach((b) => benda(b, mergeGeometries([...helai(10, 0.07, 0.35, 0, i), ...helai(10, 0.06, 0.35, -0.22, i + 3)]), "#86ad3f", 0, 0, 0));
      // topeng
      const merah = "#a3291f", putih = "#f1ead8", hitam = "#17130f", warna = i % 2 ? merah : "#2c241c";
      benda(m.grup, new THREE.CylinderGeometry(0.17, 0.11, 0.34, 8), warna, 0, 1.72, 0.14).scale.z = 0.35;
      benda(m.grup, new THREE.ConeGeometry(0.05, 0.28, 8), putih, 0, 1.69, 0.31).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) {
        benda(m.grup, new THREE.SphereGeometry(0.045, 10, 8), putih, s * 0.075, 1.78, 0.2);
        benda(m.grup, new THREE.SphereGeometry(0.022, 8, 6), hitam, s * 0.075, 1.78, 0.24);
        benda(m.grup, new THREE.TorusGeometry(0.1, 0.025, 8, 16), merah, s * 0.24, 1.74, 0.08);
        benda(m.grup, new THREE.BoxGeometry(0.03, 0.04, 0.02), putih, s * 0.035, 1.6, 0.2);
      }
      for (let j = -3; j <= 3; j++) // mahkota bulu
        benda(m.grup, new THREE.ConeGeometry(0.035, 0.45, 6), j % 2 ? hitam : putih, j * 0.055, 2.1 - Math.abs(j) * 0.025, 0.05).rotation.z = -j * 0.16;
      return { m, x };
    });
    gerak.push((t) =>
      penari.forEach(({ m, x }, i) => {
        const p = t * 2.2 + i * 0.5;
        m.grup.position.set(x, Math.abs(Math.sin(p)) * 0.1, Math.sin(p * 0.3) * 1.2);
        m.grup.rotation.y = Math.sin(p * 0.35) * 0.8;
        langkah(m, p, 0.5);
        m.bahu.forEach((b, k) => { b.rotation.z = (k ? 1 : -1) * (1 + Math.sin(p) * 0.7); b.rotation.x = -0.2; });
      }),
    );
  }

  {
    const g = adegan[4];
    const penari = tarian(g, [[-4.5, 1.2], [-2.7, 0.3], [-0.9, -0.3], [0.9, -0.3], [2.7, 0.3], [4.5, 1.2]], (i) => i % 2 === 0, false, 0);
    gerak.push((t) =>
      penari.forEach(({ m, z }, i) => {
        const p = t * 1.6;
        m.grup.position.z = z + Math.sin(p * 0.5) * 0.5;
        m.grup.rotation.x = Math.max(0, Math.sin(p * 0.5 + 1.5)) * 0.1; // membungkuk memberi salam
        langkah(m, p * 1.4 + i * 0.2, 0.2);
        m.bahu.forEach((b, k) => { b.rotation.x = -1 + Math.sin(p + k * Math.PI) * 0.35; b.rotation.z = (k ? 1 : -1) * 0.45; });
        m.siku.forEach((e) => (e.rotation.x = -0.6));
      }),
    );
  }

  return {
    tampil(i: number) { adegan.forEach((g, j) => (g.visible = i === j)); },
    update(detik: number) { adegan.forEach((g, j) => { if (g.visible) gerak[j](detik); }); },
  };
}