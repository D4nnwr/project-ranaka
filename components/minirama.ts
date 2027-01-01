import * as THREE from "three";

// Diorama sejarah Kerajaan Kutai. Alas di y = 0, menghadap sumbu +z
export function buatMinirama() {
  const grup = new THREE.Group();
  const bahan = (color: string, lain: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...lain });
  const kulit = bahan("#b07a50"), rambut = bahan("#1c130d"), tanah = bahan("#b99a68"),
    batu = bahan("#807868", { flatShading: true }), yupa = bahan("#8d7356"), hijau = bahan("#3f6a28", { flatShading: true }),
    kayu = bahan("#5a3520"), emas = bahan("#e0b040", { metalness: 0.7, roughness: 0.35 }), gerabah = bahan("#8a4a24", { roughness: 0.6 });

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z);
  const bulat = (r: number, m: THREE.Material, x: number, y: number, z: number) => pasang(new THREE.SphereGeometry(r, 14, 10), m, x, y, z);
  // batang bulat dari titik a ke titik b
  const batang = (a: number[], b: number[], r: number, m: THREE.Material) => {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), arah = q.clone().sub(p);
    const s = pasang(new THREE.CylinderGeometry(r, r, arah.length(), 8), m);
    s.position.copy(p).add(q).multiplyScalar(0.5);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
    bulat(r, m, a[0], a[1], a[2]);
    bulat(r, m, b[0], b[1], b[2]);
  };

  // lukisan latar: langit, gunung, sungai, dan burung
  const k = document.createElement("canvas");
  k.width = 512;
  k.height = 256;
  const g = k.getContext("2d")!;
  g.fillStyle = "#8ec3e0";
  g.fillRect(0, 0, 512, 256);
  const bukit = (warna: string, titik: number[]) => {
    g.fillStyle = warna;
    g.beginPath();
    g.moveTo(0, 256);
    titik.forEach((y, i) => g.lineTo((i * 512) / (titik.length - 1), y));
    g.lineTo(512, 256);
    g.fill();
  };
  bukit("#7593a0", [150, 70, 130, 50, 120, 85, 140]);
  bukit("#5c7f45", [140, 165, 105, 150, 115, 160, 110]);
  bukit("#3d5f2c", [180, 195, 170, 205, 175, 185, 160]);
  g.fillStyle = "#5aa0b8";
  g.fillRect(0, 212, 512, 18);
  g.strokeStyle = "#2b2b2b";
  g.lineWidth = 2;
  for (const [x, y] of [[190, 35], [220, 24], [248, 42], [280, 30]]) {
    g.beginPath();
    g.arc(x - 6, y, 7, 3.5, 5.6);
    g.arc(x + 6, y, 7, 3.8, 5.9);
    g.stroke();
  }
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  const lukisan = bahan("#ffffff", { map: tx, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.2 });
  lukisan.addEventListener("dispose", () => tx.dispose());

  balok(2.9, 1.5, 0.08, kayu, 0, 0.75, -1.05);
  pasang(new THREE.PlaneGeometry(2.76, 1.4), lukisan, 0, 0.77, -1.005);
  balok(2.9, 0.1, 2.15, tanah, 0, 0.05, 0);

  // tebing batu dan semak di sisi
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      pasang(new THREE.DodecahedronGeometry(0.26 - (i % 3) * 0.04), batu, s * (1.25 - (i % 2) * 0.08), 0.18 + (i % 3) * 0.24, -0.85 + i * 0.07);
    for (let i = 0; i < 5; i++) pasang(new THREE.IcosahedronGeometry(0.15), hijau, s * (1.22 - (i % 2) * 0.12), 0.18 + (i === 0 ? 0.65 : 0), -0.8 + i * 0.36);
  }

  // orang kecil; lengan = [tangan kiri, tangan kanan] relatif terhadap posisinya
  function orang(x: number, z: number, kain: THREE.Material, lengan: number[][], raja = false) {
    for (const s of [-1, 1]) {
      batang([x + s * 0.07, 0.12, z], [x + s * 0.055, 0.42, z], 0.04, raja ? kain : kulit);
      batang([x + s * 0.12, 0.72, z], [x + lengan[s < 0 ? 0 : 1][0], lengan[s < 0 ? 0 : 1][1], z + lengan[s < 0 ? 0 : 1][2]], 0.03, kulit);
    }
    pasang(new THREE.CylinderGeometry(0.09, 0.12, 0.24, 12), kain, x, 0.47, z);
    pasang(new THREE.CylinderGeometry(0.12, 0.085, 0.24, 12), kulit, x, 0.68, z);
    bulat(0.1, kulit, x, 0.91, z);
    bulat(0.103, rambut, x, 0.945, z - 0.022);
    if (raja) {
      pasang(new THREE.ConeGeometry(0.085, 0.2, 12), emas, x, 1.11, z);
      pasang(new THREE.TorusGeometry(0.11, 0.018, 8, 20), emas, x, 0.77, z).rotation.x = Math.PI / 2 - 0.4;
    }
  }

  // dua pemahat Yupa
  balok(0.24, 0.75, 0.16, yupa, -0.35, 0.47, -0.3).rotation.z = 0.05;
  for (let i = 0; i < 6; i++) balok(0.15, 0.018, 0.01, rambut, -0.35, 0.72 - i * 0.08, -0.215);
  orang(-0.72, -0.2, bahan("#2f4a6b"), [[-0.02, 0.6, 0.2], [0.26, 0.68, -0.02]]);
  batang([-0.47, 0.68, -0.22], [-0.4, 0.86, -0.22], 0.016, kayu);
  balok(0.13, 0.08, 0.09, batu, -0.4, 0.86, -0.22);
  orang(0.06, -0.45, bahan("#7a2a1e"), [[-0.27, 0.66, 0.1], [0.15, 0.48, 0.05]]);

  // Raja Mulawarman dan seorang brahmana
  orang(0.62, 0.05, bahan("#c89b2c"), [[-0.24, 0.58, 0.14], [0.2, 0.46, 0.05]], true);
  orang(1, 0.35, bahan("#eee6d2"), [[-0.25, 0.68, 0.1], [0.12, 0.5, 0.12]]);

  // tempayan, Yupa yang sudah berdiri, dan papan keterangan
  const profil = [[0.001, 0], [0.12, 0], [0.22, 0.16], [0.2, 0.34], [0.09, 0.45], [0.12, 0.52], [0.08, 0.52]];
  pasang(new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 20), gerabah, -1, 0.1, 0.4);
  for (const [x, t] of [[0.35, 0.52], [0.52, 0.4]]) balok(0.13, t, 0.11, yupa, x, 0.1 + t / 2, -0.78);
  const papan = balok(0.5, 0.26, 0.03, bahan("#efe6cc"), -0.05, 0.25, 0.75);
  papan.rotation.x = -0.35;
  for (let i = 0; i < 4; i++) balok(0.38, 0.014, 0.008, rambut, -0.05, 0.32 - i * 0.045, 0.775 - i * 0.016);

  return grup;
}