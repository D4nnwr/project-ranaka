import * as THREE from "three";

const acak = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function pasang(grup: THREE.Group, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(g, m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  grup.add(b);
  return b;
}

// Meriam menghadap sumbu +x, roda menyentuh y = 0
export function buatMeriam() {
  const grup = new THREE.Group();
  const perunggu = new THREE.MeshStandardMaterial({ color: "#7d7442", metalness: 0.75, roughness: 0.4 });
  const kayu = new THREE.MeshStandardMaterial({ color: "#8a3d22", roughness: 0.75 });
  const besi = new THREE.MeshStandardMaterial({ color: "#26231f", metalness: 0.6, roughness: 0.5 });

  // laras: pangkal gemuk, mengecil, lalu melebar di moncong
  const laras = new THREE.Group();
  const profil = [[0.001, -1.2], [0.09, -1.16], [0.05, -1.08], [0.2, -1.02], [0.27, -1], [0.26, -0.4], [0.22, -0.35], [0.2, 0.4], [0.17, 0.45], [0.15, 0.95], [0.21, 1.05], [0.21, 1.14], [0.09, 1.15], [0.09, 0.9]];
  pasang(laras, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 32).rotateZ(-Math.PI / 2), perunggu);
  for (const [x, r] of [[-0.98, 0.275], [-0.72, 0.265], [-0.38, 0.25], [0.15, 0.21], [0.45, 0.18], [0.95, 0.16]])
    pasang(laras, new THREE.TorusGeometry(r, 0.022, 8, 32).rotateY(Math.PI / 2), perunggu, x);
  // pegangan lengkung dan hiasan di atas laras
  for (const x of [-0.18, 0.08]) pasang(laras, new THREE.TorusGeometry(0.08, 0.025, 8, 16, Math.PI), perunggu, x, 0.2);
  pasang(laras, new THREE.SphereGeometry(0.07, 10, 8), perunggu, -0.65, 0.27).scale.set(1.8, 0.5, 1);
  laras.position.set(0.1, 0.82, 0);
  laras.rotation.z = 0.09;
  grup.add(laras);

  // pipi kereta kayu bertingkat
  const pipi = new THREE.Shape(
    [[-1.35, 0.05], [-1.15, 0.05], [-0.2, 0.38], [0.55, 0.42], [0.55, 0.74], [0.15, 0.74], [0.1, 0.64], [-0.3, 0.62], [-0.45, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const papan = new THREE.ExtrudeGeometry(pipi, { depth: 0.1, bevelEnabled: false });
  for (const z of [-0.34, 0.24]) pasang(grup, papan.clone(), kayu, 0, 0, z);
  papan.dispose();
  pasang(grup, new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10).rotateX(Math.PI / 2), besi, 0.2, 0.48);

  // roda berjari-jari
  for (const z of [-0.5, 0.5]) {
    pasang(grup, new THREE.TorusGeometry(0.43, 0.055, 10, 36), besi, 0.2, 0.48, z);
    pasang(grup, new THREE.CylinderGeometry(0.1, 0.1, 0.16, 16).rotateX(Math.PI / 2), besi, 0.2, 0.48, z);
    for (let i = 0; i < 5; i++)
      pasang(grup, new THREE.BoxGeometry(0.82, 0.045, 0.045), besi, 0.2, 0.48, z).rotation.z = (i * Math.PI) / 5;
  }
  return grup;
}

// Tugu batu Yupa, alas di y = 0
export function buatYupa() {
  const grup = new THREE.Group();

  const k = document.createElement("canvas");
  k.width = 512;
  k.height = 768;
  const g = k.getContext("2d")!;
  g.fillStyle = "#9a7d5c";
  g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = ["#86694a", "#ad9270", "#775c40", "#a08361"][i % 4];
    g.fillRect(acak(i + 1) * 512, acak(i + 2) * 768, 2 + acak(i + 3) * 6, 2 + acak(i + 4) * 4);
  }
  // pahatan mirip aksara Pallawa
  g.strokeStyle = "#3f2c1b";
  g.lineWidth = 3;
  g.lineCap = "round";
  for (let y = 170; y < 620; y += 38)
    for (let x = 14; x < 500; x += 27) {
      const n = x * 7 + y;
      g.beginPath();
      g.rect(x + 5, y - 13, 6, 3);
      g.moveTo(x + 8, y - 9);
      g.bezierCurveTo(x - 2 + acak(n) * 8, y - 2, x + 4, y + 16, x + 10 + acak(n + 1) * 8, y + 5);
      g.arc(x + 13, y + 1, 4 + acak(n + 2) * 4, 0, 2 + acak(n + 3) * 4);
      if (acak(n + 4) > 0.5) g.quadraticCurveTo(x + 24, y + 12, x + 16, y + 18);
      g.stroke();
    }
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  const batu = new THREE.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 3, roughness: 0.95 });
  batu.addEventListener("dispose", () => tx.dispose());

  // batang batu tidak rata dengan puncak membulat
  const geo = new THREE.CylinderGeometry(0.44, 0.52, 2.5, 20, 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = y / 2.5 + 0.5; // 0 di bawah, 1 di puncak
    const bulatan = t > 0.8 ? Math.sqrt(Math.max(0.08, 1 - ((t - 0.8) / 0.2) ** 2)) : 1;
    const sudut = Math.atan2(z, x);
    const kasar = 1 + Math.sin(sudut * 3 + y * 2.3) * 0.06 + Math.sin(sudut * 5 - y * 4.1) * 0.03;
    p.setXYZ(i, x * bulatan * kasar, y, z * bulatan * kasar * 0.72);
  }
  geo.computeVertexNormals();
  pasang(grup, geo, batu, 0, 1.25);

  return grup;
}