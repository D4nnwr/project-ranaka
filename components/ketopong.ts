import * as THREE from "three";

// Pajangan ketopong (kiri) dan kalung uncal (kanan), alas di y = 0, menghadap sumbu +z
export function buatKetopong() {
  const grup = new THREE.Group();

  // ukiran emas: sulur dan titik timbul
  const k = document.createElement("canvas");
  k.width = k.height = 256;
  const g = k.getContext("2d")!;
  g.fillStyle = "#d9a531";
  g.fillRect(0, 0, 256, 256);
  g.lineWidth = 4;
  for (let y = 16; y < 256; y += 32)
    for (let x = 16; x < 256; x += 32) {
      g.strokeStyle = "#7a4d0c";
      g.beginPath();
      g.arc(x, y, 12, 0.5, 5.6);
      g.arc(x + 3, y, 5, 5.6, 2.5, true);
      g.stroke();
      g.fillStyle = "#ffe08a";
      g.beginPath();
      g.arc(x + 16, y + 16, 4, 0, 6.29);
      g.fill();
    }
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(3, 2);

  const ukir = new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 2, metalness: 0.75, roughness: 0.35, emissive: "#3a2500" });
  const emas = new THREE.MeshStandardMaterial({ color: "#e8b84a", metalness: 0.8, roughness: 0.3, emissive: "#3a2500" });
  const merah = new THREE.MeshStandardMaterial({ color: "#a8141c", roughness: 0.95 });
  ukir.addEventListener("dispose", () => tx.dispose());

  function pasang(geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
    const b = new THREE.Mesh(geo, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const bulat = (x: number, y: number, z: number, r: number, m: THREE.Material = emas) =>
    pasang(new THREE.SphereGeometry(r, 12, 10), m, x, y, z);
  const cincin = (r: number, tebal: number, x: number, y: number) => {
    pasang(new THREE.TorusGeometry(r, tebal, 8, 40), emas, x, y).rotation.x = Math.PI / 2;
  };
  const pipa = (titik: number[][], r: number) =>
    pasang(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 32, r, 8), emas);

  // ---------- ketopong ----------
  const cx = -0.35;
  const profil = [[0.38, 0], [0.4, 0.14], [0.37, 0.32], [0.27, 0.44], [0.23, 0.48], [0.25, 0.58], [0.23, 0.72], [0.17, 0.8], [0.18, 0.86], [0.12, 0.96], [0.03, 1]];
  pasang(new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 40), ukir, cx, 0.02);
  for (const [r, y] of [[0.39, 0.04], [0.405, 0.16], [0.24, 0.49], [0.25, 0.61], [0.235, 0.73], [0.18, 0.86]]) cincin(r, 0.018, cx, y);
  // untaian rumbai di kubah atas
  for (const [r, y, n] of [[0.265, 0.59, 22], [0.245, 0.71, 20], [0.195, 0.84, 16]])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      bulat(cx + Math.cos(a) * r, y - 0.045, Math.sin(a) * r, 0.02);
    }
  // puncak
  pasang(new THREE.CylinderGeometry(0.018, 0.035, 0.1, 10), emas, cx, 1.06);
  bulat(cx, 1.13, 0, 0.045);
  // lidah daun mengelilingi bagian bawah
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const daun = pasang(new THREE.ConeGeometry(0.065, 0.17, 4), emas, cx + Math.cos(a) * 0.4, 0.25, Math.sin(a) * 0.4);
    daun.scale.z = 0.35;
    daun.rotation.y = Math.PI / 2 - a;
  }
  bulat(cx, 0.27, 0.41, 0.045, merah);

  // hiasan besar melengkung di belakang, dan sayap kecil di sisi depan
  const sayap = new THREE.Shape();
  sayap.moveTo(0, 0);
  sayap.bezierCurveTo(-0.34, -0.02, -0.5, 0.22, -0.4, 0.4);
  sayap.bezierCurveTo(-0.42, 0.55, -0.52, 0.66, -0.64, 0.7);
  sayap.bezierCurveTo(-0.34, 0.76, -0.16, 0.6, -0.17, 0.44);
  sayap.bezierCurveTo(-0.12, 0.54, -0.04, 0.54, 0.02, 0.48);
  sayap.lineTo(0.08, 0.2);
  const pipih = new THREE.ExtrudeGeometry(sayap, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  pasang(pipih, ukir, cx - 0.28, 0.08, -0.02);
  for (const s of [-1, 1]) {
    const kecil = pasang(pipih.clone(), ukir, cx + 0.06, 0.06, s * 0.4);
    kecil.scale.set(0.5, 0.5, 0.6);
  }
  pipa([[cx - 0.33, 0.14, 0.04], [cx - 0.68, 0.24, 0.04], [cx - 0.7, 0.48, 0.04], [cx - 0.92, 0.78, 0.01]], 0.022);
  pipa([[cx - 0.68, 0.24, 0.04], [cx - 0.82, 0.24, 0.04], [cx - 0.8, 0.36, 0.04], [cx - 0.72, 0.32, 0.04]], 0.018);

  // ---------- kalung uncal di alas beludru ----------
  const papan = pasang(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 40), merah, 0.52, 0.5, -0.25);
  papan.rotation.x = Math.PI / 2;
  papan.scale.z = 1.15; // jadi lonjong ke atas
  pipa([[0.52, 0.94, -0.21], [0.33, 0.66, -0.2], [0.2, 0.43, -0.2], [0.41, 0.23, -0.2]], 0.008);
  pipa([[0.52, 0.94, -0.21], [0.71, 0.66, -0.2], [0.84, 0.43, -0.2], [0.63, 0.23, -0.2]], 0.008);
  for (const [x, y] of [[0.35, 0.68], [0.69, 0.68], [0.23, 0.46], [0.81, 0.46]]) {
    bulat(x, y, -0.18, 0.04).scale.y = 1.25;
    bulat(x, y, -0.13, 0.014, merah);
  }
  // liontin tabung
  const liontin = pasang(new THREE.CylinderGeometry(0.075, 0.075, 0.32, 20), ukir, 0.52, 0.22, -0.16);
  liontin.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) pasang(new THREE.TorusGeometry(0.076, 0.012, 8, 24), emas, 0.52 + s * 0.16, 0.22, -0.16).rotation.y = Math.PI / 2;

  return grup;
}