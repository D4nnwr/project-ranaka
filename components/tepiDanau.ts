import * as THREE from "three";

// Tepi danau sisi barat: saung, pohon miring, akar gantung, batu, dan jembatan
export function buatTepiDanau(scene: THREE.Scene) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const acak = (n: number) => { const x = Math.sin(n * 57.3) * 24634.6; return x - Math.floor(x); };

  function buat(g: THREE.BufferGeometry, warna: string, x = 0, y = 0, z = 0, induk: THREE.Object3D = scene) {
    const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: warna }));
    m.position.set(x, y, z);
    induk.add(m);
    return m;
  }
  const kotak = (p: number, t: number, l: number) => new THREE.BoxGeometry(p, t, l);
  const bola = (r: number) => new THREE.SphereGeometry(r, 10, 8);

  // batang dari titik a ke titik b
  function batang(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, warna: string, induk: THREE.Object3D = scene) {
    const arah = b.clone().sub(a);
    const m = buat(new THREE.CylinderGeometry(r2, r1, arah.length(), 8), warna, 0, 0, 0, induk);
    m.position.copy(a).addScaledVector(arah, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), arah.normalize());
    return m;
  }

  // pohon miring besar dan dahan tempat duduk, dengan bercak putih
  const dahan: [THREE.Vector3, THREE.Vector3, number, number][] = [
    [V(-18.3, 0, 1), V(-17.6, 5, -1), 0.6, 0.45],
    [V(-17.6, 5, -1), V(-17.2, 11, -5), 0.45, 0.25],
    [V(-18, 1.4, 0.4), V(-15.8, 3.3, -4), 0.35, 0.28],
    [V(-15.8, 3.3, -4), V(-14.5, 5.4, -10), 0.28, 0.15],
  ];
  dahan.forEach(([a, b, r1, r2], i) => {
    batang(a, b, r1, r2, "#8b6b4a");
    for (let j = 0; j < 14; j++) {
      const t = acak(i * 20 + j), r = r1 + (r2 - r1) * t;
      const p = a.clone().lerp(b, t);
      buat(bola(r * 0.45), "#d6d3c4", p.x + r * 0.75, p.y + (acak(j) - 0.5) * r, p.z).scale.set(0.5, 1, 1);
    }
  });

  // batang kurus dan akar gantung
  for (let i = 0; i < 16; i++) {
    const z = -9 + i * 1.2, x = -20.5 - acak(i) * 5;
    batang(V(x, 0.6, z), V(x + (acak(i + 3) - 0.5) * 2, 10, z + (acak(i + 5) - 0.5) * 2), 0.14, 0.08, i % 3 ? "#a8a08a" : "#7a6248");
    const awal = V(x + 1, 9, z), tengah = V(x + 1.5 + acak(i), 4.5, z + acak(i + 9) - 0.5);
    batang(awal, tengah, 0.04, 0.04, "#8a7a50");
    batang(tengah, V(x + 1, 0.8, z + 0.5), 0.04, 0.04, "#8a7a50");
  }

  // semak dan daun lebat (tengah dikosongkan supaya saung terlihat)
  const daun = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.35, 0), new THREE.MeshToonMaterial(), 1100);
  const hijau = ["#1f6b2c", "#2f8a35", "#4d9a3a", "#77b843", "#14532d"];
  const o = new THREE.Object3D();
  for (let i = 0; i < 1100; i++) {
    const atas = i > 750; // sisanya jadi tajuk di atas
    const z = -11 + acak(i) * 23;
    const tepi = -Math.sqrt(18.4 * 18.4 - z * z);
    let x = tepi - acak(i + 1) * (atas ? 9 : 5);
    if (!atas && z > 1 && z < 7 && x < tepi - 0.9) x -= 7;
    o.position.set(x, atas ? 7 + acak(i + 2) * 4 : 0.7 + acak(i + 2) * 0.8, z);
    o.rotation.set(acak(i + 3) * 3, acak(i + 4) * 3, 0);
    o.scale.set(1.4, 0.5, 1).multiplyScalar(0.7 + acak(i + 5));
    o.updateMatrix();
    daun.setMatrixAt(i, o.matrix);
    daun.setColorAt(i, new THREE.Color(hijau[i % 5]));
  }
  scene.add(daun);

  // batu berlumut di tepi air
  for (let i = 0; i < 38; i++) {
    const z = -12 + i * 0.65;
    const x = -Math.sqrt(18 * 18 - z * z) + 0.3 + acak(i) * 0.5;
    const batu = buat(new THREE.DodecahedronGeometry(0.45 + acak(i + 2) * 0.5), i % 3 ? "#7d7b68" : "#5d6b45", x, acak(i + 1) * 0.5 - 0.1, z);
    batu.rotation.set(acak(i + 3) * 3, acak(i + 4) * 3, 0);
    batu.scale.y = 1.3;
  }

  // saung beratap
  [-21.5, -19.3].forEach((x) => [2.6, 6.4].forEach((z) => batang(V(x, 0.6, z), V(x, 3.4, z), 0.12, 0.12, "#4a2f1b")));
  const atap = buat(kotak(3.6, 0.18, 5), "#e7e2d3", -20.3, 3.6, 4.5);
  atap.rotation.z = -0.3;
  buat(kotak(2.6, 0.2, 4.2), "#8a5a1c", -20.4, 0.75, 4.5);
  buat(kotak(0.1, 0.9, 0.8), "#15803d", -19.2, 2.6, 2.9); // papan hijau

  // terpal biru dan tas
  buat(kotak(1.8, 0.15, 2.4), "#2563eb", -21, 2.2, -0.8).rotation.z = -0.25;
  ["#f97316", "#facc15", "#38bdf8", "#dc2626"].forEach((c, i) => buat(bola(0.3), c, -18.9, 1.05, 2.6 + i * 0.4));

  // orang: duduk atau berdiri, menghadap arah "putar"
  function orang(pos: THREE.Vector3, putar: number, baju: string, celana: string, duduk: boolean) {
    const p = new THREE.Group();
    p.position.copy(pos);
    p.rotation.y = putar;
    scene.add(p);
    const kulit = "#c98d62";
    [-0.18, 0.18].forEach((s) => {
      const lutut = duduk ? V(s, 0, 0.55) : V(s, -0.45, 0);
      batang(V(s, 0, 0), lutut, 0.14, 0.12, celana, p);
      batang(lutut, V(s, lutut.y - 0.55, lutut.z + (duduk ? 0.1 : 0)), 0.1, 0.08, kulit, p);
      batang(V(s * 1.5, 0.75, 0), V(s * 2.3, 0.2, duduk ? 0.3 : 0), 0.09, 0.07, kulit, p);
    });
    batang(V(0, 0, 0), V(0, 0.85, 0), 0.24, 0.31, baju, p);
    buat(bola(0.27), kulit, 0, 1.18, 0, p);
    buat(new THREE.SphereGeometry(0.29, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.1), "#1c1410", 0, 1.21, -0.02, p).rotation.x = -0.4;
    [-0.1, 0.1].forEach((s) => buat(bola(0.04), "#1c1410", s, 1.2, 0.26, p));
    buat(new THREE.TorusGeometry(0.08, 0.02, 6, 10, Math.PI), "#9f1239", 0, 1.1, 0.26, p).rotation.z = Math.PI;
  }
  orang(V(-19.3, 1.05, 3.6), Math.PI / 2, "#9ca3af", "#1f2937", true);
  orang(V(-19.3, 1.05, 5.6), Math.PI / 2, "#1f2937", "#111827", true);
  orang(V(-18.4, 1.7, 9), Math.PI / 2, "#2563eb", "#1e3a8a", false);
  orang(V(-15.8, 3.45, -3.9), -Math.PI / 2, "#c98d62", "#3b5b82", true); // duduk di dahan, membelakangi

  // jembatan kayu berpagar kuning
  for (let x = -20; x <= -13.8; x += 0.55) buat(kotak(0.45, 0.15, 1.8), "#8a5a1c", x, 0.65, -3);
  [-3.9, -2.1].forEach((z) => {
    [1.15, 1.75].forEach((y) => buat(kotak(6.4, 0.12, 0.12), "#facc15", -16.9, y, z));
    for (let x = -20; x <= -13.8; x += 1.5) buat(kotak(0.16, 1.2, 0.16), "#4a2f1b", x, 1.2, z);
  });
}