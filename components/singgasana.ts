import * as THREE from "three";

// Singgasana Sultan dan permaisuri. Titik (0, 0, 0) di lantai, menghadap sumbu +z
export function buatSinggasana() {
  const grup = new THREE.Group();
  const bahan = (color: string, lain: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide, ...lain });
  const emas = bahan("#d9a83a", { metalness: 0.75, roughness: 0.32, emissive: "#2e1d00" });
  const kuning = bahan("#f2b200"), biru = bahan("#1f3478"), putih = bahan("#e9e7e2");

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z);
  const bulat = (r: number, x: number, y: number, z: number, m: THREE.Material = emas) =>
    pasang(new THREE.SphereGeometry(r, 14, 10), m, x, y, z);
  const pipa = (titik: number[][], r: number, m: THREE.Material = emas) =>
    pasang(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 64, r, 10), m);
  const mahkota = (x: number, y: number, z: number, s: number) => {
    const profil = [[0.001, 0], [0.2, 0], [0.24, 0.1], [0.15, 0.16], [0.2, 0.26], [0.1, 0.4], [0.03, 0.46], [0.05, 0.52], [0.001, 0.58]];
    pasang(new THREE.LatheGeometry(profil.map(([r, h]) => new THREE.Vector2(r, h)), 16), emas, x, y, z).scale.setScalar(s);
  };

  // panggung biru bertingkat
  balok(6.6, 0.22, 3.3, biru, 0, 0.11, -0.05);
  balok(5.4, 0.18, 2.6, kuning, 0, 0.31, -0.3);

  // dua kursi emas berbantal kuning
  const sandaran = (l: number, t: number) => {
    const s = new THREE.Shape();
    s.moveTo(-l, 0);
    s.lineTo(-l, t);
    s.bezierCurveTo(-l, t + l * 0.9, -l * 0.3, t + l * 0.6, 0, t + l);
    s.bezierCurveTo(l * 0.3, t + l * 0.6, l, t + l * 0.9, l, t);
    s.lineTo(l, 0);
    return s;
  };
  for (const x of [-0.85, 0.85]) {
    const z = -0.5;
    pasang(new THREE.ExtrudeGeometry(sandaran(0.62, 1.45), { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }), emas, x, 1.05, z - 0.5);
    pasang(new THREE.ExtrudeGeometry(sandaran(0.46, 1.27), { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05 }), kuning, x, 1.15, z - 0.31);
    mahkota(x, 3.08, z - 0.42, 0.7);
    balok(1.3, 0.18, 1, emas, x, 1.02, z);
    balok(1.14, 0.2, 0.9, kuning, x, 1.18, z + 0.04);
    for (const s of [-1, 1]) {
      const sx = x + s * 0.62;
      // kaki bubut
      for (const dz of [-0.42, 0.42]) {
        pasang(new THREE.CylinderGeometry(0.08, 0.05, 0.55, 12), emas, sx, 0.68, z + dz);
        bulat(0.11, sx, 0.9, z + dz);
        bulat(0.075, sx, 0.46, z + dz);
      }
      // sandaran tangan
      pipa([[sx, 1.62, z - 0.4], [sx, 1.6, z + 0.15], [sx, 1.52, z + 0.48]], 0.075);
      bulat(0.11, sx, 1.52, z + 0.5);
      pasang(new THREE.CylinderGeometry(0.06, 0.08, 0.42, 10), emas, sx, 1.31, z + 0.34);
    }
    balok(0.85, 0.2, 0.5, kuning, x, 0.57, z + 0.9); // bantalan kaki
    balok(0.9, 0.07, 0.55, emas, x, 0.44, z + 0.9);
  }

  // kelambu: tirai putih berlipat di belakang
  const tirai = (lebar: number, tinggi: number, lipat: number, m: THREE.Material) => {
    const g = new THREE.PlaneGeometry(lebar, tinggi, 96, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / lebar) * Math.PI * 2 * lipat) * 0.07);
    g.computeVertexNormals();
    return new THREE.Mesh(g, m);
  };
  const belakang = tirai(4.3, 3.7, 14, putih);
  belakang.position.set(0, 2.25, -1.42);
  grup.add(belakang);
  // tirai biru di kiri-kanan dan tiang emas
  for (const s of [-1, 1]) {
    const samping = tirai(0.65, 3.7, 3, biru);
    samping.position.set(s * 2.3, 2.25, -1.2);
    grup.add(samping);
    for (const z of [-1.5, 0.2]) {
      pasang(new THREE.CylinderGeometry(0.06, 0.06, 3.9, 10), emas, s * 2.65, 2.17, z);
      bulat(0.12, s * 2.65, 4.18, z);
    }
    pipa([[s * 2.65, 4.08, 0.2], [s * 2.5, 3, -0.4], [s * 2.5, 1.8, -0.9]], 0.09, biru);
  }

  // atap kelambu runcing bermahkota
  const atap = new THREE.ConeGeometry(1, 1.25, 4, 1, true).rotateY(Math.PI / 4).scale(3.75, 1, 1.35);
  pasang(atap, putih, 0, 4.72, -0.65);
  for (const s of [-1, 1])
    for (const dz of [-0.95, 0.95]) pipa([[s * 2.66, 4.12, -0.65 + dz], [s * 1.2, 4.62, -0.65 + dz * 0.45], [0, 5.35, -0.65]], 0.07, biru);
  mahkota(0, 5.32, -0.65, 1.15);
  // rumbai lengkung biru di depan
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.76;
    pipa([[x - 0.38, 4.1, 0.3], [x, 3.86, 0.33], [x + 0.38, 4.1, 0.3]], 0.085, biru);
    bulat(0.06, x + 0.38, 4.02, 0.33);
  }

  // sepasang naga emas di depan panggung
  for (const s of [-1, 1]) {
    const badan = Array.from({ length: 13 }, (_, i) => [s * (3.2 - i * 0.22), 0.52 + Math.sin(i * 1.15) * 0.1, 1.42]);
    pipa(badan, 0.09);
    const kx = s * 0.52;
    pipa([[s * 0.56, 0.54, 1.42], [kx - s * 0.08, 0.82, 1.42], [kx - s * 0.18, 0.9, 1.42]], 0.09);
    bulat(0.15, kx - s * 0.2, 0.92, 1.42);
    pasang(new THREE.ConeGeometry(0.1, 0.32, 10), emas, kx - s * 0.4, 0.9, 1.42).rotation.z = s * (Math.PI / 2);
    for (const dz of [-0.08, 0.08]) pasang(new THREE.ConeGeometry(0.035, 0.28, 8), emas, kx - s * 0.08, 1.12, 1.42 + dz).rotation.z = -s * 0.5;
    for (const x of [3, 1.9, 0.9]) balok(0.09, 0.3, 0.09, biru, s * x, 0.35, 1.42);
  }

  return grup;
}