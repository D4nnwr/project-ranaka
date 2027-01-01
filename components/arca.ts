import * as THREE from "three";

type Titik = [number, number, number];

// Arca batu duduk bersila, menghadap sumbu +z, alas di y = 0
export function buatArca() {
  const grup = new THREE.Group();

  // tekstur bintik supaya terlihat seperti batu andesit
  const k = document.createElement("canvas");
  k.width = k.height = 128;
  const g = k.getContext("2d")!;
  g.fillStyle = "#918a78";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = ["#6f695a", "#aaa28d", "#7f7866", "#5d584b"][i % 4];
    g.fillRect((i * 53.7) % 128, (i * 91.3 + i * i * 0.07) % 128, 1 + (i % 3), 1 + (i % 2));
  }
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  const batu = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 });
  batu.addEventListener("dispose", () => tx.dispose());
  const gelap = new THREE.MeshStandardMaterial({ color: "#3f3b32", roughness: 1 });
  const kain = new THREE.MeshStandardMaterial({ color: "#151317", roughness: 1 });
  const plakat = new THREE.MeshStandardMaterial({ color: "#b49a55", metalness: 0.5, roughness: 0.45 });

  function pasang(geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, m: THREE.Material = batu) {
    const b = new THREE.Mesh(geo, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const bulat = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, m: THREE.Material = batu) => {
    const b = pasang(new THREE.SphereGeometry(1, 16, 12), x, y, z, m);
    b.scale.set(rx, ry, rz);
    return b;
  };
  const batang = (titik: Titik[], r: number) => {
    const kurva = new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)));
    pasang(new THREE.TubeGeometry(kurva, 20, r, 10));
    bulat(...titik[0], r);
    bulat(...titik[titik.length - 1], r);
  };
  const cincin = (r: number, tebal: number, x: number, y: number, z: number) =>
    pasang(new THREE.TorusGeometry(r, tebal, 8, 24), x, y, z);

  // kain hitam penutup alas
  pasang(new THREE.BoxGeometry(1.62, 0.1, 1.22), 0, 0.05, 0, kain);
  for (let i = -7; i <= 7; i++) bulat(i * 0.11, -0.08, 0.61, 0.065, 0.2 + (i % 2) * 0.05, 0.035, kain);

  // sandaran batu melengkung
  const bentuk = new THREE.Shape();
  bentuk.moveTo(-0.58, 0);
  bentuk.lineTo(-0.48, 1.35);
  bentuk.absarc(0, 1.38, 0.48, Math.PI, 0, true);
  bentuk.lineTo(0.58, 0);
  pasang(new THREE.ExtrudeGeometry(bentuk, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), 0, 0.1, -0.42);

  // lapik, kaki bersila
  pasang(new THREE.CylinderGeometry(0.62, 0.68, 0.18, 24), 0, 0.19, 0.04).scale.z = 0.72;
  batang([[-0.08, 0.4, -0.02], [-0.52, 0.38, 0.18], [-0.2, 0.36, 0.42], [0.28, 0.37, 0.34]], 0.11);
  batang([[0.08, 0.4, -0.02], [0.52, 0.38, 0.18], [0.2, 0.42, 0.44], [-0.28, 0.41, 0.36]], 0.1);

  // badan
  bulat(0, 0.52, -0.06, 0.3, 0.2, 0.22);
  pasang(new THREE.CylinderGeometry(0.28, 0.18, 0.55, 18), 0, 0.82, -0.08).scale.z = 0.65;
  bulat(0, 1.06, -0.08, 0.3, 0.13, 0.19);
  cincin(0.21, 0.025, 0, 0.6, -0.07).rotation.x = Math.PI / 2;

  // lengan: kanan menjuntai ke lutut, kiri di pangkuan
  batang([[-0.27, 1.07, -0.07], [-0.4, 0.8, 0], [-0.43, 0.6, 0.18], [-0.4, 0.46, 0.36]], 0.065);
  batang([[0.27, 1.07, -0.07], [0.38, 0.78, 0], [0.24, 0.6, 0.2], [0.02, 0.55, 0.28]], 0.065);
  bulat(-0.4, 0.43, 0.39, 0.065, 0.09, 0.045);
  bulat(-0.02, 0.54, 0.29, 0.1, 0.045, 0.07);
  for (const x of [-0.33, 0.33]) cincin(0.07, 0.018, x, 0.93, -0.04).rotation.x = Math.PI / 2;

  // kalung dan tali kasta
  cincin(0.14, 0.022, 0, 1.08, 0.08).rotation.x = -0.5;
  batang([[-0.2, 1.08, 0.07], [0.02, 0.88, 0.12], [0.18, 0.64, 0.08]], 0.015);

  // kepala
  pasang(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 12), 0, 1.21, -0.07);
  bulat(0, 1.4, -0.05, 0.17, 0.2, 0.17);
  for (const s of [-1, 1]) {
    bulat(s * 0.065, 1.43, 0.11, 0.038, 0.014, 0.012, gelap);
    bulat(s * 0.175, 1.38, -0.05, 0.032, 0.07, 0.03);
    cincin(0.035, 0.012, s * 0.18, 1.29, -0.05);
  }
  bulat(0, 1.37, 0.12, 0.028, 0.05, 0.035);
  bulat(0, 1.3, 0.105, 0.055, 0.015, 0.02, gelap);

  // mahkota tinggi
  cincin(0.15, 0.035, 0, 1.54, -0.05).rotation.x = Math.PI / 2;
  pasang(new THREE.CylinderGeometry(0.09, 0.14, 0.3, 16), 0, 1.7, -0.06);
  for (const [r, y] of [[0.12, 1.66], [0.105, 1.76]]) cincin(r, 0.018, 0, y, -0.06).rotation.x = Math.PI / 2;
  bulat(0, 1.87, -0.06, 0.07, 0.06, 0.07);
  // lingkaran cahaya di belakang kepala
  cincin(0.27, 0.025, 0, 1.45, -0.21);

  // papan keterangan
  const papan = pasang(new THREE.BoxGeometry(0.46, 0.32, 0.03), 0.52, 0.27, 0.55, plakat);
  papan.rotation.set(-0.35, -0.25, 0);
  for (let i = 0; i < 5; i++) {
    const baris = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.005), gelap);
    baris.position.set(0, 0.09 - i * 0.045, 0.019);
    papan.add(baris);
  }

  return grup;
}