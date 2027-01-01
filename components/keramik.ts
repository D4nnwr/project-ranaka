import * as THREE from "three";

const biru = "#1f3f8f", putih = "#e8edf0";

function kanvas(l: number, t: number, gambar: (g: CanvasRenderingContext2D) => void) {
  const k = document.createElement("canvas");
  k.width = l;
  k.height = t;
  gambar(k.getContext("2d")!);
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

function bunga(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.fillStyle = g.strokeStyle = biru;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.6, r * 0.32, a, 0, 6.29);
    g.fill();
  }
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x + r * 2, y, r * 1.2, 1.5, 4.8);
  g.stroke();
}

// motif badan guci: garis pinggir, sulur bunga, dan kelopak bawah
const motif = (g: CanvasRenderingContext2D) => {
  g.fillStyle = putih;
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = biru;
  for (const y of [8, 22, 58, 196, 210, 244]) g.fillRect(0, y, 512, 5);
  for (let x = 0; x < 512; x += 32) {
    for (const [dasar, puncak] of [[244, 214], [27, 56]]) {
      g.beginPath();
      g.moveTo(x + 4, dasar);
      g.quadraticCurveTo(x + 16, puncak - (dasar > 128 ? 10 : -6), x + 28, dasar);
      g.fill();
    }
  }
  for (let x = 30; x < 512; x += 85) {
    bunga(g, x, 110, 17);
    bunga(g, x + 40, 162, 12);
  }
};

const motifPiring = (g: CanvasRenderingContext2D) => {
  g.fillStyle = putih;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = biru;
  for (const [r, w] of [[122, 10], [98, 4], [60, 4]]) {
    g.lineWidth = w;
    g.beginPath();
    g.arc(128, 128, r, 0, 6.29);
    g.stroke();
  }
  for (let i = 0; i < 12; i++) bunga(g, 128 + Math.cos(i * 0.524) * 80, 128 + Math.sin(i * 0.524) * 80, 7);
  bunga(g, 115, 128, 18);
};

// Tiga benda pajangan, alas di y = 0. nomor 0, 1, atau 2
export function buatKeramik(nomor: number) {
  const grup = new THREE.Group();
  const porselen = (tx: THREE.Texture) => {
    const m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.2, metalness: 0.05, side: THREE.DoubleSide });
    m.addEventListener("dispose", () => tx.dispose());
    return m;
  };
  const badan = porselen(kanvas(512, 256, motif));
  const piringM = porselen(kanvas(256, 256, motifPiring));
  const polos = new THREE.MeshStandardMaterial({ color: biru, roughness: 0.25 });
  const kayu = new THREE.MeshStandardMaterial({ color: "#4a2a16", roughness: 0.7 });

  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x: number, y = 0, z = 0) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  // benda putar dari profil [radius, tinggi]
  const putar = (profil: number[][], x: number) =>
    pasang(new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 32), badan, x);
  const pipa = (titik: number[][], r: number, x: number) =>
    pasang(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map(([a, b]) => new THREE.Vector3(a, b, 0))), 24, r, 8), badan, x);

  const guci = (x: number) =>
    putar([[0.01, 0], [0.2, 0], [0.18, 0.08], [0.36, 0.32], [0.31, 0.56], [0.12, 0.8], [0.09, 1.02], [0.18, 1.2]], x);

  const teko = (x: number) => {
    putar([[0.01, 0], [0.2, 0], [0.18, 0.08], [0.33, 0.3], [0.25, 0.58], [0.09, 0.8], [0.08, 1.05], [0.16, 1.22]], x);
    pipa([[-0.28, 0.3], [-0.46, 0.55], [-0.47, 0.9], [-0.58, 1.12]], 0.028, x);
    pipa([[0.08, 1.05], [0.38, 0.98], [0.44, 0.68], [0.27, 0.46]], 0.028, x);
    pipa([[-0.47, 0.88], [-0.09, 0.94]], 0.014, x);
  };

  const tempayan = (x: number) => {
    putar([[0.01, 0], [0.24, 0], [0.4, 0.22], [0.41, 0.48], [0.22, 0.66], [0.23, 0.72]], x);
    putar([[0.27, 0.72], [0.25, 0.78], [0.1, 0.88], [0.01, 0.9]], x);
    pasang(new THREE.SphereGeometry(0.06, 12, 8), polos, x, 0.93);
  };

  const mangkuk = (x: number) =>
    putar([[0.01, 0.03], [0.17, 0.03], [0.17, 0], [0.22, 0.05], [0.4, 0.22], [0.44, 0.36]], x);

  const piring = (x: number) => {
    const depan = pasang(new THREE.CircleGeometry(0.46, 40), piringM, x, 0.52, -0.08);
    depan.rotation.x = -0.15;
    const pinggir = pasang(new THREE.TorusGeometry(0.46, 0.025, 8, 40), polos, x, 0.52, -0.08);
    pinggir.rotation.x = -0.15;
    pasang(new THREE.BoxGeometry(0.5, 0.08, 0.24), kayu, x, 0.04, -0.04);
  };

  const susunan = [
    [teko, piring, guci],
    [guci, tempayan, mangkuk],
    [tempayan, piring, teko],
  ][nomor] ?? [guci, piring, mangkuk];
  susunan.forEach((buat, i) => buat((i - 1) * 0.98));

  return grup;
}