import * as THREE from "three";

// Seperangkat gamelan. Titik (0, 0, 0) di lantai, bagian depan menghadap sumbu -x
export function buatGamelan() {
  const grup = new THREE.Group();

  // ukiran sulur emas di kayu merah
  const k = document.createElement("canvas");
  k.width = 256;
  k.height = 64;
  const g = k.getContext("2d")!;
  g.fillStyle = "#6e1a12";
  g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "#d9a83a";
  g.lineWidth = 4;
  for (let x = 0; x < 256; x += 32) {
    g.beginPath();
    g.arc(x + 12, 32, 13, 0.4, 5.4);
    g.arc(x + 15, 30, 6, 5.4, 2.2, true);
    g.moveTo(x + 24, 40);
    g.quadraticCurveTo(x + 32, 12, x + 40, 24);
    g.stroke();
  }
  g.fillStyle = "#d9a83a";
  g.fillRect(0, 2, 256, 5);
  g.fillRect(0, 57, 256, 5);
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;

  const ukir = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 });
  ukir.addEventListener("dispose", () => tx.dispose());
  const merah = new THREE.MeshStandardMaterial({ color: "#6e1a12", roughness: 0.6 });
  const emas = new THREE.MeshStandardMaterial({ color: "#d9a83a", metalness: 0.7, roughness: 0.35, emissive: "#2e1d00" });
  const perunggu = new THREE.MeshStandardMaterial({ color: "#b98f3e", metalness: 0.8, roughness: 0.3, emissive: "#241600", side: THREE.DoubleSide });
  const kulit = new THREE.MeshStandardMaterial({ color: "#e2cfa4", roughness: 0.8 });

  function pasang(geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) {
    const b = new THREE.Mesh(geo, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z);
  const bulat = (x: number, y: number, z: number, r: number) => pasang(new THREE.SphereGeometry(r, 12, 10), emas, x, y, z);
  const profil = (titik: number[][]) => new THREE.LatheGeometry(titik.map(([r, y]) => new THREE.Vector2(r, y)), 28);

  // bonang: dua baris pencon di atas rancakan berukir
  const pencon = profil([[0.23, 0], [0.26, 0.05], [0.26, 0.19], [0.21, 0.26], [0.09, 0.29], [0.075, 0.37], [0.04, 0.41], [0.001, 0.41]]);
  function bonang(z: number) {
    for (const x of [-1.6, -0.75]) balok(0.1, 0.34, 2.9, ukir, x, 0.4, z);
    balok(0.08, 0.08, 2.9, merah, -1.175, 0.42, z);
    for (const dz of [-1.47, 1.47]) {
      balok(1, 0.55, 0.12, ukir, -1.175, 0.38, z + dz);
      for (const x of [-1.6, -0.75]) bulat(x, 0.72, z + dz, 0.08);
    }
    for (let i = 0; i < 5; i++)
      for (const x of [-1.39, -0.96]) {
        const p = pasang(pencon, perunggu, x, 0.52, z - 1.12 + i * 0.56);
        p.scale.setScalar(0.8);
      }
  }

  // saron: bilah perunggu di atas wadah berukir
  function saron(z: number) {
    balok(0.75, 0.5, 2.3, ukir, -1.2, 0.25, z);
    for (const dz of [-1.24, 1.24]) {
      balok(0.85, 0.8, 0.18, ukir, -1.2, 0.4, z + dz);
      pasang(new THREE.TorusGeometry(0.28, 0.07, 8, 20, Math.PI), emas, -1.2, 0.8, z + dz);
    }
    for (let i = 0; i < 7; i++) balok(0.7 - i * 0.04, 0.05, 0.25, perunggu, -1.2, 0.57, z - 0.93 + i * 0.31);
  }

  bonang(1.85);
  saron(-1.75);

  // kendang di atas penyangga
  const badan = pasang(profil([[0.24, -0.55], [0.36, -0.2], [0.38, 0.05], [0.28, 0.55]]), merah, -0.1, 0.78, 0);
  badan.rotation.x = Math.PI / 2;
  for (const [dz, r] of [[-0.55, 0.25], [0.55, 0.29]]) {
    pasang(new THREE.CylinderGeometry(r, r, 0.05, 24), kulit, -0.1, 0.78, dz).rotation.x = Math.PI / 2;
    pasang(new THREE.TorusGeometry(r, 0.03, 8, 24), emas, -0.1, 0.78, dz);
  }
  for (const dz of [-0.3, 0.3]) balok(0.7, 0.45, 0.1, ukir, -0.1, 0.23, dz);

  // gong besar tergantung di gayor berukir
  const muka = profil([[0.001, 0.14], [0.11, 0.12], [0.14, 0.04], [0.45, 0.02], [0.6, 0.06], [0.72, 0], [0.72, -0.16]]);
  function gong(z: number, skala: number) {
    const x = 1.25;
    for (const dz of [-0.95, 0.95]) {
      balok(0.2, 2.35, 0.2, ukir, x, 1.18, z + dz);
      balok(0.55, 0.16, 0.4, merah, x, 0.08, z + dz);
      bulat(x, 2.72, z + dz, 0.13);
    }
    balok(0.16, 0.22, 2.1, ukir, x, 2.3, z);
    // lengkung mahkota seperti naga
    const lengkung = new THREE.CatmullRomCurve3(
      [[2.4, -1.25], [2.48, -0.75], [2.55, -0.35], [2.85, 0], [2.55, 0.35], [2.48, 0.75], [2.4, 1.25]].map(([y, dz]) => new THREE.Vector3(x, y, z + dz)),
    );
    pasang(new THREE.TubeGeometry(lengkung, 48, 0.07, 10), emas, 0, 0, 0);
    bulat(x, 2.97, z, 0.11);
    const cakram = pasang(muka, perunggu, x, 1.25, z);
    cakram.rotation.z = Math.PI / 2; // pencon menghadap ke depan
    cakram.scale.setScalar(skala);
    for (const dz of [-0.28, 0.28]) {
      const tinggi = 2.2 - (1.25 + 0.66 * skala);
      balok(0.03, tinggi, 0.03, merah, x, 2.2 - tinggi / 2, z + dz);
    }
  }
  gong(-1.15, 1);
  gong(1.15, 0.82);

  return grup;
}