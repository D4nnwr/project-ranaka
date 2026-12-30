import * as THREE from "three";

// Gerbang, patung penyu, bangunan utama, dan detail Derawan Dive Resort
export function buatGerbang(scene: THREE.Scene) {
  const tekstur: THREE.Texture[] = [];

  function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number) {
    const m = new THREE.Mesh(
      g,
      new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }

  const balok = (l: number, t: number, p: number, w: string, x: number, y: number, z: number) =>
    benda(new THREE.BoxGeometry(l, t, p), w, x, y, z);

  const silinder = (ra: number, rb: number, t: number, w: string, x: number, y: number, z: number, sisi = 16) =>
    benda(new THREE.CylinderGeometry(ra, rb, t, sisi), w, x, y, z);

  function papan(teks: string, l: number, t: number, y: number) {
    const kanvas = document.createElement("canvas");
    kanvas.width = 1024;
    kanvas.height = Math.round((1024 * t) / l);

    const g = kanvas.getContext("2d")!;
    g.fillStyle = "#3c2a20";
    g.fillRect(0, 0, kanvas.width, kanvas.height);
    g.fillStyle = "#fff4dc";
    g.font = `bold ${Math.round(kanvas.height * 0.55)}px serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(teks, 512, kanvas.height / 2, 980);

    const peta = new THREE.CanvasTexture(kanvas);
    peta.colorSpace = THREE.SRGBColorSpace;
    tekstur.push(peta);

    (balok(l, t, 0.3, "#ffffff", 0, y, -15).material as THREE.MeshLambertMaterial).map = peta;
  }

  // Gerbang
  for (const x of [-3.8, 3.8]) silinder(0.22, 0.28, 7.6, "#4a3224", x, 4.8, -15, 10);
  balok(9, 0.3, 0.35, "#4a3224", 0, 8.2, -15);
  papan("WELCOME TO DERAWAN DIVE RESORT", 7, 0.95, 7);
  papan("BERAU", 3.6, 0.75, 5.95);

  for (const x of [-3, 3]) silinder(0.04, 0.04, 0.6, "#2e2a26", x, 7.8, -15, 6);

  // Ukiran melengkung di ujung balok
  for (const s of [-1, 1]) {
    for (const [dy, skala] of [[0, 1], [0.3, 0.65]]) {
      const kurva = new THREE.CatmullRomCurve3(
        [[0, 0], [0.7, 0.1], [1.2, 0.6], [0.9, 1], [0.6, 0.7]].map(
          ([x, y]) => new THREE.Vector3(s * (4 + x * skala), 8.2 + dy + y * skala, -15)
        )
      );
      benda(new THREE.TubeGeometry(kurva, 24, 0.11, 6), "#4a3224", 0, 0, 0);
    }
  }

  // Pagar bata, pilar, dan lampu
  for (const s of [-1, 1]) {
    balok(3, 1.1, 0.5, "#8a6456", s * 5, 1.65, -16);
    balok(3.1, 0.15, 0.62, "#b9b1a3", s * 5, 2.27, -16);

    for (const x of [3.4, 6.5]) {
      balok(0.7, 1.9, 0.7, "#cfc8b8", s * x, 2.05, -16);
      balok(0.85, 0.18, 0.85, "#8f877a", s * x, 3.09, -16);
    }

    balok(0.4, 0.5, 0.4, "#ffd98a", s * 3.4, 3.43, -16);
    benda(new THREE.ConeGeometry(0.42, 0.3, 4).rotateY(Math.PI / 4), "#2e2a26", s * 3.4, 3.83, -16);

    // Bonsai
    silinder(0.55, 0.4, 0.5, "#7e4a35", s * 5.5, 1.35, -18);
    silinder(0.1, 0.18, 1.8, "#6b5a48", s * 5.5, 2.4, -18, 7);
    for (const [dx, y, r] of [[-0.6, 2.4, 0.6], [0.6, 2.9, 0.65], [0, 3.5, 0.75]]) {
      benda(new THREE.IcosahedronGeometry(r, 1), "#4f7f42", s * 5.5 + dx, y, -18).scale.y = 0.45;
    }
  }

  // Papan penunjuk arah
  silinder(0.1, 0.12, 2.2, "#6f5a42", 4.5, 2.1, -12.5, 8);
  balok(1.6, 0.45, 0.15, "#a98a5f", 4.8, 3, -12.5);
  benda(new THREE.ConeGeometry(0.32, 0.45, 4).rotateZ(-Math.PI / 2), "#a98a5f", 5.8, 3, -12.5);

  // Undakan bundar, batu, dan patung penyu
  for (let i = 0; i < 3; i++) {
    const r = 2.6 - i * 0.55;
    silinder(r, r, 0.45, i % 2 ? "#cfc8b8" : "#9b9388", 0, 1.3 + i * 0.45, -23, 28);
  }

  benda(new THREE.DodecahedronGeometry(1, 1), "#8f877a", 0, 2.95, -23).scale.set(1.1, 0.8, 0.9);

  const penyu = new THREE.Group();
  penyu.position.set(0, 3.95, -23);
  penyu.rotation.x = -0.35; // kepala agak mendongak
  scene.add(penyu);

  const bagian = (x: number, y: number, z: number, sx: number, sy: number, sz: number, w: string) => {
    const m = benda(new THREE.SphereGeometry(1, 18, 12), w, x, y, z);
    m.scale.set(sx, sy, sz);
    penyu.add(m);
    return m;
  };

  bagian(0, 0, 0, 0.85, 0.38, 1.1, "#6f6248");
  bagian(0, 0.08, 1.25, 0.3, 0.27, 0.4, "#8a7c5c");
  for (const s of [-1, 1]) {
    bagian(s * 0.95, -0.08, 0.5, 0.75, 0.08, 0.28, "#8a7c5c").rotation.y = s * 0.5;
    bagian(s * 0.7, -0.08, -0.8, 0.42, 0.08, 0.24, "#8a7c5c").rotation.y = -s * 0.6;
  }

  // Bangunan utama beratap susun
  const z = -35;
  balok(11, 0.4, 7, "#8f877a", 0, 1.3, z);
  balok(9, 3.4, 5, "#a4553a", 0, 3.2, z);
  balok(2.2, 2.6, 0.15, "#3a2418", 0, 2.8, z + 2.55);
  for (const x of [-3, 3]) balok(1.5, 1.2, 0.15, "#26333d", x, 3.5, z + 2.55);
  for (const x of [-5, -1.8, 1.8, 5]) balok(0.3, 3.4, 0.3, "#5a3b2a", x, 3.2, z + 3.2);

  for (const [r, t, y] of [[8.4, 2, 5.9], [5, 1.8, 7.8]]) {
    benda(
      new THREE.CylinderGeometry(r * 0.3, r, t, 4, 1).rotateY(Math.PI / 4),
      "#8e3a2a", 0, y, z
    ).scale.z = 0.7;
  }

  // Umbul-umbul di teras depan
  for (let i = 0; i < 12; i++) {
    benda(
      new THREE.CircleGeometry(0.42, 12, Math.PI, Math.PI),
      i % 2 ? "#f4f2ec" : "#c4272c",
      -4.4 + i * 0.8, 4.85, z + 3.4
    );
  }

  // Dua rumah tambahan di belakang
  for (const [x, rz] of [[-13, -38], [13, -38]]) {
    balok(6, 3, 5, "#a4553a", x, 2.6, rz);
    balok(1.2, 2, 0.15, "#3a2418", x, 2.1, rz + 2.55);
    benda(
      new THREE.ConeGeometry(5, 2.4, 4).rotateY(Math.PI / 4),
      "#7e3527", x, 5.3, rz
    );
  }

  return () => tekstur.forEach((t) => t.dispose());
}

// Area yang tidak bisa ditembus pemain: [x, z, setengahLebar, setengahPanjang]
export const rintanganGerbang = [
  [-3.8, -15, 0.3, 0.3],
  [3.8, -15, 0.3, 0.3],
  [-5, -16, 1.9, 0.45],
  [5, -16, 1.9, 0.45],
  [-5.5, -18, 0.6, 0.6],
  [5.5, -18, 0.6, 0.6],
  [4.5, -12.5, 0.2, 0.2],
  [0, -23, 2.6, 2.6],
  [0, -35, 5.5, 3.5],
  [-13, -38, 3.2, 2.7],
  [13, -38, 3.2, 2.7],
];