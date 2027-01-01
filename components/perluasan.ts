import * as THREE from "three";

// posisi baru tiap koleksi, urutannya sama dengan DATA: [benda x, z, kamera x, z]
const BARU = [
  [0, -33.5, 0, -27], [-25, -12.5, -20, -12.5], [-18, -12.5, -13, -12.5], [-4.3, -28, -2, -25.5], [-18, -19, -13, -19],
  [18, -15.5, 12.5, -15.5], [29.5, -15.5, 23, -15.5], [-29.5, -29, -23, -29], [-25, -19, -20, -19], [26.5, -29, 21, -29],
  [-19, -29, -12.5, -29], [4.3, -28, 2, -25.5], [18, -35.4, 18, -30], [17, -29, 12.5, -29],
];
// benda lama yang dipindah: [x lama, z lama, x baru, z baru, tambahan putaran]
const Q = Math.PI / 2;
const PINDAH = [
  [0, -22, 0, -33.5, 0], [-10, -17, -25, -12.5, 0], [-5.6, -13, -18, -12.5, 0], [5.5, -13, -4.3, -28, 0],
  [0, -16.5, -18, -19, Q], [-6, -18.5, 18, -15.5, Math.PI + 0.5], [-13.72, -11.8, 29.72, -15.5, Math.PI],
  [-13.72, -15.8, -29.72, -29, 0], [-12.3, -19.8, -25, -19, 0], [-11, -22.6, 26.5, -25, -Q],
  [-7, -22.6, 26.5, -29, -Q], [7, -22.6, 26.5, -33, -Q], [10, -15.4, -19, -29, Math.PI], [11, -22.4, 4.3, -28, 0],
  [13.65, -20, 18, -35.65, Q], [13.55, -20, 18, -35.55, Q], [5, -18.5, 17, -29, -Q],
];
const PINTU = [-15.5, -29]; // pintu di dinding x = -7 dan x = 7

function ubin() {
  const k = document.createElement("canvas");
  k.width = k.height = 128;
  const g = k.getContext("2d")!;
  g.fillStyle = "#d3bd9a";
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#a98f6c";
  g.lineWidth = 3;
  for (const x of [0, 64]) for (const y of [0, 64]) g.strokeRect(x, y, 64, 64);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(20, 9);
  t.anisotropy = 8;
  return t;
}

export function aturPosisi(data: [string, string, number[], number[], number][]) {
  BARU.forEach(([x, z, cx, cz], i) => {
    data[i][2] = [x, z];
    data[i][3] = [cx, cz];
  });
}

export function perluas(scene: THREE.Scene) {
  // pindahkan koleksi dan buang dinding ruang yang lama
  for (const o of [...scene.children]) {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Group)) continue;
    const { x, y, z } = o.position;
    // cungkup makam di belakang gedung menembus ruang baru
    if ((x === 16 && z === -37) || ((x === 12.5 || x === 19.5) && (z === -33.5 || z === -40.5))) {
      scene.remove(o);
      continue;
    }
    if (y < 2.7 || y > 8) continue;
    if ((Math.abs(x) === 14 && z === -16.5) || (x === 0 && z === -24)) {
      scene.remove(o);
      continue;
    }
    const jarak = (q: number[]) => Math.hypot(x - q[0], z - q[1]);
    const p = PINDAH.reduce((a, b) => (jarak(b) < jarak(a) ? b : a));
    if (jarak(p) > 0.35) continue;
    o.position.x += p[2] - p[0];
    o.position.z += p[3] - p[1];
    o.rotation.y += p[4];
  }

  // papan nama dibuat setelah fungsi ini, jadi arahnya dirapikan sesudahnya
  queueMicrotask(() => {
    for (const o of scene.children) {
      if (!(o instanceof THREE.Mesh) || !(o.geometry instanceof THREE.BoxGeometry)) continue;
      const { width, height } = o.geometry.parameters;
      if (width !== 1.9 || height !== 0.36) continue;
      const { x, z } = o.position;
      o.rotation.y = z < -35 || Math.abs(x) < 7 ? 0 : -Math.sign(x) * (Math.PI / 2);
      if (z < -35) o.position.y = 6.85;
    }
  });

    // hapus tenda kuning beserta tiangnya yang nongol di dalam gedung
  queueMicrotask(() => {
    scene.updateMatrixWorld(true);
    const dalam = new THREE.Box3(new THREE.Vector3(-29, 3, -35), new THREE.Vector3(29, 8.5, -10));
    const meshes: THREE.Mesh[] = [];
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o);
    });

    // atap: benda kuning berukuran besar di area dalam gedung
    const atap = meshes.filter((m) => {
      const warna = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
      if (!warna.color || warna.map) return false;
      const { h, s, l } = warna.color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
      const kotak = new THREE.Box3().setFromObject(m);
      const ukuran = kotak.getSize(new THREE.Vector3());
      return h > 0.09 && h < 0.17 && s > 0.5 && l > 0.35 && l < 0.8
        && ukuran.x > 3 && ukuran.z > 3 && kotak.intersectsBox(dalam);
    });

    for (const a of atap) {
      const kotak = new THREE.Box3().setFromObject(a);
      // tiang: silinder tinggi dan kurus di bawah atap
      for (const m of meshes) {
        if (!(m.geometry instanceof THREE.CylinderGeometry)) continue;
        const { radiusTop, height } = m.geometry.parameters;
        const p = m.getWorldPosition(new THREE.Vector3());
        if (height > 1.5 && radiusTop < 0.6 && p.y < kotak.max.y
          && p.x > kotak.min.x && p.x < kotak.max.x && p.z > kotak.min.z && p.z < kotak.max.z)
          m.removeFromParent();
      }
      a.removeFromParent();
    }
  });
  
  const bahan = (color: string, lain: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...lain });
  const tembok = bahan("#ece8dd"), lantai = bahan("#ffffff", { map: ubin() }), kayu = bahan("#5a3520"), batu = bahan("#cfcabd"),
    air = bahan("#4fb3d9", { roughness: 0.15, transparent: true, opacity: 0.8 }), daun = bahan("#3f7a2c", { flatShading: true });

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.receiveShadow = true;
    scene.add(b);
    return b;
  }
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z);
  const tabung = (r: number, t: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.CylinderGeometry(r, r, t, 32), m, x, y, z);

  // lantai, plafon, dan dinding luar
  balok(60, 2.8, 27, lantai, 0, 1.41, -22.5);
  balok(60.5, 0.3, 27.5, tembok, 0, 9.15, -22.5);
  balok(60, 6.2, 0.5, tembok, 0, 5.9, -36);
  for (const s of [-1, 1]) {
    balok(0.5, 6.2, 27, tembok, s * 30, 5.9, -22.5);
    balok(16, 6.2, 0.6, tembok, s * 22, 5.9, -9);
    balok(23, 6.2, 0.4, tembok, s * 18.5, 5.9, -22.5); // sekat ruang samping
    // dinding berpintu di x = ±7
    for (const [dari, sampai] of [[-36, -30.8], [-27.2, -17.3], [-13.7, -9]])
      balok(0.4, 6.2, sampai - dari, tembok, s * 7, 5.9, (dari + sampai) / 2);
    for (const z of PINTU) balok(0.4, 1.4, 3.6, tembok, s * 7, 8.3, z);
    balok(4.4, 6.2, 0.4, tembok, s * 4.8, 5.9, -24); // pintu lebar Ruang Kesultanan
  }

  // papan nama ruangan
  function papan(teks: string, x: number, z: number, putar: number) {
    const k = document.createElement("canvas");
    k.width = 512;
    k.height = 96;
    const g = k.getContext("2d")!;
    g.fillStyle = "#1f4d32";
    g.fillRect(0, 0, 512, 96);
    g.fillStyle = "#ffe9b0";
    g.font = "bold 40px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(teks, 256, 50);
    const map = new THREE.CanvasTexture(k);
    map.colorSpace = THREE.SRGBColorSpace;
    const m = bahan("#ffffff", { map });
    m.addEventListener("dispose", () => map.dispose());
    pasang(new THREE.PlaneGeometry(3.6, 0.68), m, x, 7.2, z).rotation.y = putar;
  }
  papan("RUANG KUTAI KUNO", -6.75, -15.5, Math.PI / 2);
  papan("RUANG KESENIAN", -6.75, -29, Math.PI / 2);
  papan("RUANG SENJATA", 6.75, -15.5, -Math.PI / 2);
  papan("RUANG KERAJINAN", 6.75, -29, -Math.PI / 2);
  papan("RUANG KESULTANAN", 0, -23.75, 0);
  balok(5.2, 1.4, 0.4, tembok, 0, 8.3, -24);

  for (const [x, z] of [[0, -16], [-18, -15], [-18, -29], [0, -31], [18, -15], [18, -29]]) {
    const lampu = new THREE.PointLight("#ffe2b0", 70, 26);
    lampu.position.set(x, 8.2, z);
    scene.add(lampu);
  }

  // hiasan (bukan koleksi): air mancur, pot tanaman, bangku
  tabung(2.3, 0.5, batu, 0, 3.05, -17);
  tabung(2.05, 0.06, air, 0, 3.33, -17);
  tabung(0.28, 1.6, batu, 0, 3.9, -17);
  tabung(0.9, 0.18, batu, 0, 4.7, -17);
  tabung(0.75, 0.05, air, 0, 4.81, -17);
  const tetes = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.045, 6, 4),
    bahan("#bfe9ff", { emissive: "#3f8fb5", roughness: 0.1, transparent: true, opacity: 0.85 }),
    900,
  );
  tetes.frustumCulled = false;
  const o = new THREE.Object3D();
  const alirkan = () => {
    const waktu = performance.now() / 1000;
    for (let i = 0; i < 900; i++) {
      const t = (waktu * 1.1 + i * 0.618) % 1; // 0 keluar, 1 jatuh ke kolam
      const a = (i % 18) * (Math.PI / 9) + (i % 7) * 0.015;
      let r, y;
      if (i < 450) {
        // semburan tinggi dari tengah ke mangkuk atas
        r = t * 0.7;
        y = 4.82 + 6 * t * (1 - t) * 1.1;
      } else {
        // luapan dari mangkuk atas ke kolam bawah
        r = 0.88 + t * 0.85;
        y = 4.75 + t * 0.6 - t * t * 2;
      }
      o.position.set(Math.cos(a) * r, y, -17 + Math.sin(a) * r);
      o.scale.set(1, 2.6, 1);
      o.updateMatrix();
      tetes.setMatrixAt(i, o.matrix);
    }
    tetes.instanceMatrix.needsUpdate = true;
  };
  alirkan();
  tetes.onBeforeRender = alirkan;
  scene.add(tetes);
  for (const s of [-1, 1]) {
    for (const z of [-10.5, -21.3, -23.5, -34.8]) {
      tabung(0.45, 0.8, kayu, s * 8.2, 3.2, z);
      pasang(new THREE.IcosahedronGeometry(0.75, 1), daun, s * 8.2, 4.2, z);
    }
    balok(0.8, 0.3, 3, kayu, s * 4.5, 3.35, -17);
    for (const dz of [-1.2, 1.2]) balok(0.7, 0.4, 0.2, batu, s * 4.5, 3, -17 + dz);
  }
}

// area jalan di dalam gedung. undefined = pakai aturan lantai yang lama
export function lantaiRuang(x: number, z: number): number | null | undefined {
  if (z > -9.6) return undefined;
  const ax = Math.abs(x);
  if (ax > 29.5 || z < -35.5) return null;
  if (Math.abs(ax - 7) < 0.5 && !PINTU.some((p) => Math.abs(z - p) < 1.4)) return null;
  if (ax > 7 && Math.abs(z + 22.5) < 0.5) return null;
  if (ax > 2.4 && ax < 7 && Math.abs(z + 24) < 0.5) return null;
  if (Math.hypot(x, z + 17) < 2.7) return null; // air mancur
  if (Math.hypot(x, z + 33.5) < 3.6 || Math.hypot(x + 19, z + 29) < 3.2) return null; // singgasana, gamelan
  if (BARU.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.5)) return null;
  return 2.8;
}