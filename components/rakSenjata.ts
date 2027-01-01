import * as THREE from "three";

// Rak senjata menghadap sumbu +z, titik tengah papan di (0, 0, 0)
export function buatRakSenjata() {
  const grup = new THREE.Group();
  const bahan = (color: string, logam = 0) =>
    new THREE.MeshStandardMaterial({ color, metalness: logam, roughness: logam ? 0.38 : 0.8 });
  const besi = bahan("#c3c8cd", 0.75), kayu = bahan("#6b3c1c"), hitam = bahan("#1d1712"),
    tulang = bahan("#e6d7ad"), merah = bahan("#c21f1f"), emas = bahan("#c9a043", 0.7),
    rambut = bahan("#3a2113"), kain = bahan("#2b2a2e"), bingkai = bahan("#7a4a25");

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0.12, putarZ = 0) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.rotation.z = putarZ;
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z?: number, r?: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z, r);
  const tabung = (a: number, b: number, t: number, m: THREE.Material, x: number, y: number, z?: number, r?: number) =>
    pasang(new THREE.CylinderGeometry(a, b, t, 10), m, x, y, z, r);
  // bentuk pipih dari daftar titik
  const pipih = (titik: number[][], tebal: number, m: THREE.Material, x: number, y: number) =>
    pasang(
      new THREE.ExtrudeGeometry(new THREE.Shape(titik.map(([a, b]) => new THREE.Vector2(a, b))), { depth: tebal, bevelEnabled: false }),
      m, x, y, 0.11,
    );
  const rumbai = (x: number, y: number, m: THREE.Material, panjang = 0.4) => {
    for (let i = -4; i <= 4; i++)
      pasang(new THREE.ConeGeometry(0.016, panjang, 5), m, x + i * 0.022, y - panjang / 2, 0.17 + (i % 2) * 0.015, i * 0.07);
  };

  // papan berlapis kain gelap
  balok(3.4, 2.6, 0.08, bingkai, 0, 0, 0.04);
  balok(3.2, 2.4, 0.02, kain, 0, 0, 0.09);

  function mandau(x: number) {
    pipih([[-0.045, 0], [0.04, 0], [0.055, 0.6], [0.09, 1.15], [0.15, 1.5], [0.02, 1.4], [-0.06, 0.95]], 0.025, besi, x, -0.5);
    for (let i = 0; i < 6; i++) tabung(0.012, 0.012, 0.03, emas, x - 0.02, -0.35 + i * 0.18, 0.14).rotation.x = Math.PI / 2;
    tabung(0.07, 0.07, 0.06, emas, x, -0.52);
    tabung(0.05, 0.055, 0.32, hitam, x, -0.71);
    for (const y of [-0.62, -0.8]) tabung(0.062, 0.062, 0.035, tulang, x, y);
    // gagang ukiran kepala burung
    pasang(new THREE.SphereGeometry(0.09, 12, 10), tulang, x, -0.92);
    pasang(new THREE.ConeGeometry(0.055, 0.28, 8), tulang, x - 0.13, -0.98, 0.12, 2.1);
    pasang(new THREE.TorusGeometry(0.07, 0.022, 6, 14, Math.PI), tulang, x + 0.05, -0.9, 0.14, -0.7);
    rumbai(x + 0.06, -0.94, rambut, 0.32);
  }

  function kumpang(x: number) {
    pipih([[-0.09, 0], [0.09, 0], [0.13, 1.35], [0.04, 1.6], [-0.1, 1.38]], 0.08, kayu, x, -0.75);
    for (let i = 0; i < 6; i++) {
      const y = -0.6 + i * 0.22;
      balok(0.22, 0.07, 0.1, i % 2 ? merah : hitam, x, y, 0.15);
      for (const dx of [-0.06, 0, 0.06])
        pasang(new THREE.SphereGeometry(0.018, 8, 6), tulang, x + dx, y + 0.09, 0.2);
    }
    tabung(0.018, 0.018, 0.4, merah, x + 0.18, 0.2, 0.16, 0.5);
    rumbai(x + 0.28, 0.05, merah, 0.35);
  }

  function keris(x: number) {
    const kiri: number[][] = [], kanan: number[][] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const tengah = Math.sin(t * Math.PI * 7) * 0.045 * (1 - t * 0.5);
      const lebar = 0.065 * (1 - t) + 0.004;
      kiri.push([tengah - lebar, t * 1.25]);
      kanan.unshift([tengah + lebar, t * 1.25]);
    }
    pipih([...kiri, ...kanan], 0.025, besi, x, -0.45);
    pipih([[-0.16, -0.04], [0.11, -0.04], [0.09, 0.05], [-0.09, 0.07]], 0.05, emas, x, -0.46);
    tabung(0.055, 0.045, 0.1, emas, x, -0.56);
    const lengkung = new THREE.CatmullRomCurve3([[0, -0.6], [0.01, -0.76], [0.07, -0.88], [0.16, -0.9]].map(([a, b]) => new THREE.Vector3(a, b, 0)));
    pasang(new THREE.TubeGeometry(lengkung, 16, 0.05, 10), kayu, x, 0);
    pasang(new THREE.SphereGeometry(0.055, 10, 8), kayu, x + 0.16, -0.9);
  }

  function tombak(x: number) {
    tabung(0.032, 0.032, 2, kayu, x, -0.22);
    pipih([[-0.025, 0], [0.025, 0], [0.1, 0.18], [0, 0.52], [-0.1, 0.18]], 0.025, besi, x, 0.76);
    for (const y of [0.66, 0.76]) tabung(0.048, 0.048, 0.05, emas, x, y);
    rumbai(x, 0.66, merah, 0.3);
    for (let i = 0; i < 5; i++) tabung(0.04, 0.04, 0.03, hitam, x, -0.5 - i * 0.07);
  }

  tombak(-1.4);
  mandau(-0.85);
  kumpang(-0.35);
  keris(0.3);
  mandau(0.85);
  tombak(1.4);

  return grup;
}