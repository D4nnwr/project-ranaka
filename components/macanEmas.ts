import * as THREE from "three";

// Macan emas mendekam di susunan balok. s = -1 sayap kiri, s = 1 sayap kanan.
// Titik (0, 0, 0) di atas alas, menghadap sumbu +z
export function buatMacanEmas(s: number) {
  const grup = new THREE.Group();
  const emas = new THREE.MeshStandardMaterial({ color: "#e0a92c", metalness: 0.75, roughness: 0.3, emissive: "#3a2500" });
  const gelap = new THREE.MeshStandardMaterial({ color: "#3a1d08", roughness: 0.7 });
  const batu = ["#d99a55", "#e6ad66", "#cc8b47"].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const bulat = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, m: THREE.Material = emas) => {
    const b = pasang(new THREE.SphereGeometry(1, 20, 16), m, x, y, z);
    b.scale.set(rx, ry, rz);
    return b;
  };

  // menara balok, puncaknya di sisi luar
  [1.6, 2.3, 3, 3.6, 4.4, 5.2, 6.4, 5.6].forEach((t, i) => {
    const x = s * (-1.3 + i * 0.36);
    pasang(new THREE.BoxGeometry(0.35, t, 0.4), batu[i % 3], x, t / 2, -1.05 + (i % 2) * 0.1);
    pasang(new THREE.BoxGeometry(0.35, t * 0.7, 0.2), batu[(i + 1) % 3], x, t * 0.35, -0.75 + (i % 2) * 0.06);
  });
  // alas bertingkat
  [[2.9, 0.1], [2.5, 0.31], [2.1, 0.52]].forEach(([l, y], i) => pasang(new THREE.BoxGeometry(l, 0.21, 2.1 - i * 0.2), batu[i], 0, y, -0.05));

  // badan mendekam, paha, dan ekor
  bulat(0, 1.16, -0.25, 0.56, 0.52, 0.72);
  bulat(0, 1.2, 0.18, 0.52, 0.55, 0.42);
  for (const k of [-1, 1]) {
    bulat(k * 0.46, 0.98, -0.35, 0.3, 0.38, 0.46);
    bulat(k * 0.55, 0.72, 0, 0.17, 0.12, 0.34);
    // kaki depan dan jari
    pasang(new THREE.CapsuleGeometry(0.16, 0.6, 6, 12).rotateX(Math.PI / 2), emas, k * 0.38, 0.79, 0.52);
    bulat(k * 0.38, 0.75, 0.93, 0.21, 0.14, 0.18);
    for (const d of [-0.11, 0, 0.11]) bulat(k * 0.38 + d, 0.71, 1.07, 0.065, 0.07, 0.07);
  }

  // kepala
  bulat(0, 1.72, 0.42, 0.52, 0.47, 0.43);
  bulat(0, 1.47, 0.66, 0.34, 0.16, 0.26); // rahang bawah
  bulat(0, 1.57, 0.82, 0.26, 0.09, 0.12, gelap); // mulut
  for (const k of [-1, 1]) {
    bulat(k * 0.14, 1.68, 0.82, 0.18, 0.13, 0.15); // moncong
    bulat(k * 0.2, 1.88, 0.79, 0.085, 0.06, 0.05, gelap); // mata
    bulat(k * 0.2, 1.88, 0.83, 0.04);
    bulat(k * 0.21, 1.98, 0.77, 0.16, 0.055, 0.08).rotation.z = k * 0.3; // alis
    bulat(k * 0.38, 2.12, 0.34, 0.16, 0.17, 0.08); // telinga
    bulat(k * 0.38, 2.12, 0.41, 0.08, 0.09, 0.03, gelap);
    for (const d of [0.08, 0.19]) pasang(new THREE.ConeGeometry(0.035, 0.12, 8), emas, k * d, 1.56, 0.93).rotation.x = Math.PI;
    // bulu pipi
    for (let i = 0; i < 4; i++) {
      const bulu = pasang(new THREE.ConeGeometry(0.09, 0.26, 8), emas, k * (0.47 - i * 0.02), 1.74 - i * 0.11, 0.42);
      bulu.rotation.z = -k * (1.4 + i * 0.25);
    }
  }
  bulat(0, 1.78, 0.9, 0.11, 0.07, 0.07); // hidung
  bulat(0, 1.93, 0.8, 0.07, 0.14, 0.08);

  return grup;
}