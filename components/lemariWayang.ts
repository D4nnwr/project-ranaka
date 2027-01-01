import * as THREE from "three";

function tekstur(l: number, t: number, gambar: (g: CanvasRenderingContext2D) => void) {
  const k = document.createElement("canvas");
  k.width = l;
  k.height = t;
  gambar(k.getContext("2d")!);
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

const emas = "#e8b84a", tua = "#7a4a12", merah = "#b3261e";

// Satu wayang menghadap kanan, kanvas 256 x 640
function gambarWayang(g: CanvasRenderingContext2D, muka: string, kain: string) {
  const bentuk = (titik: number[], isi: string) => {
    g.beginPath();
    g.moveTo(titik[0], titik[1]);
    for (let i = 2; i < titik.length; i += 2) g.lineTo(titik[i], titik[i + 1]);
    g.closePath();
    g.fillStyle = isi;
    g.fill();
    g.strokeStyle = tua;
    g.lineWidth = 3;
    g.stroke();
  };
  const garis = (titik: number[], warna: string, tebal: number) => {
    g.beginPath();
    g.moveTo(titik[0], titik[1]);
    for (let i = 2; i < titik.length; i += 2) g.lineTo(titik[i], titik[i + 1]);
    g.strokeStyle = warna;
    g.lineWidth = tebal;
    g.lineCap = g.lineJoin = "round";
    g.stroke();
  };
  const ukir = (x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, r, 0, 6.29);
    g.fillStyle = emas;
    g.fill();
    g.strokeStyle = tua;
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    g.arc(x, y, r * 0.4, 0, 6.29);
    g.fillStyle = kain;
    g.fill();
  };

  garis([120, 200, 128, 635], "#3a2410", 7); // gapit
  // ornamen punggung dan mahkota bertingkat
  for (const [x, y, r] of [[70, 150, 24], [55, 190, 22], [62, 232, 20], [80, 265, 17]]) ukir(x, y, r);
  bentuk([75, 130, 60, 85, 95, 90, 90, 50, 118, 62, 128, 12, 148, 60, 172, 70, 165, 105, 120, 125], emas);
  for (const [x, y, r] of [[92, 105, 16], [125, 85, 18], [130, 48, 10], [152, 92, 13]]) ukir(x, y, r);
  // leher, wajah, hidung panjang
  bentuk([112, 150, 138, 145, 135, 200, 115, 200], emas);
  bentuk([105, 112, 165, 105, 178, 130, 225, 165, 176, 162, 182, 178, 150, 188, 112, 165], muka);
  garis([140, 132, 160, 134], "#fff3d0", 7);
  garis([152, 174, 174, 170], "#fff3d0", 4);
  ukir(110, 150, 13);
  // badan dan kain
  bentuk([80, 200, 170, 195, 150, 300, 100, 305], emas);
  garis([90, 215, 125, 255, 162, 212], merah, 9);
  ukir(125, 262, 16);
  bentuk([95, 300, 160, 295, 205, 450, 165, 480, 130, 420, 95, 490, 45, 470, 70, 380], kain);
  for (let y = 320; y < 460; y += 27)
    for (let x = 78; x < 180; x += 27) if (g.isPointInPath(x, y)) ukir(x, y, 8);
  garis([95, 300, 162, 296], emas, 14);
  garis([128, 305, 150, 400, 130, 480], merah, 12);
  // kaki dan pijakan
  garis([90, 470, 70, 565, 40, 578], emas, 17);
  garis([165, 465, 175, 565, 220, 578], emas, 17);
  bentuk([20, 582, 235, 582, 228, 602, 28, 602], merah);
  // lengan panjang dan tuding
  garis([95, 215, 55, 320, 75, 420], emas, 14);
  garis([160, 210, 205, 300, 225, 410], emas, 14);
  for (const [x, y] of [[95, 215], [55, 320], [160, 210], [205, 300]]) ukir(x, y, 11);
  garis([75, 420, 100, 630], "#4a2f14", 4);
  garis([225, 410, 190, 630], "#4a2f14", 4);
  // lubang tatahan
  g.globalCompositeOperation = "destination-out";
  for (let y = 40; y < 290; y += 13)
    for (let x = 50 + (y % 26); x < 110; x += 17) {
      g.beginPath();
      g.arc(x, y, 2.5, 0, 6.29);
      g.fill();
    }
  g.globalCompositeOperation = "source-over";
}

// Lemari pajang menghadap sumbu +z, alas di y = 0, punggung di z = 0
export function buatLemariWayang() {
  const grup = new THREE.Group();
  function pasang(g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const bahan = (color: string, lain: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...lain });
  const balok = (l: number, t: number, p: number, m: THREE.Material, x: number, y: number, z: number) =>
    pasang(new THREE.BoxGeometry(l, t, p), m, x, y, z);

  const marun = bahan("#5e1c14"), alu = bahan("#c4c8cc", { metalness: 0.7, roughness: 0.35 });
  const latar = tekstur(256, 64, (g) => {
    g.fillStyle = "#a8431c";
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#8c3415";
    for (let x = 0; x < 256; x += 9) g.fillRect(x, 0, 3, 64);
  });

  balok(4.5, 0.75, 0.55, marun, 0, 0.375, 0.28); // lemari bawah
  balok(4.4, 0.06, 0.52, bahan("#d2601f", { emissive: "#6b2a08" }), 0, 0.78, 0.28);
  balok(4.4, 2.6, 0.05, bahan("#ffffff", { map: latar, emissive: "#ffffff", emissiveMap: latar, emissiveIntensity: 0.25 }), 0, 2.1, 0.04);
  balok(4.5, 0.2, 0.55, marun, 0, 3.5, 0.28);
  // batang pisang tempat menancapkan wayang
  pasang(new THREE.CylinderGeometry(0.1, 0.1, 4.3, 12).rotateZ(Math.PI / 2), bahan("#e6d9ae"), 0, 0.9, 0.27);

  // bingkai aluminium dan lampu
  for (const y of [0.82, 3.38]) balok(4.5, 0.06, 0.06, alu, 0, y, 0.55);
  for (const x of [-2.22, -0.74, 0.74, 2.22]) balok(0.07, 2.6, 0.07, alu, x, 2.1, 0.55);
  const lampu = bahan("#fff2c8", { emissive: "#ffd98a" });
  for (let i = 0; i < 6; i++) pasang(new THREE.SphereGeometry(0.05, 8, 6), lampu, -1.8 + i * 0.72, 3.38, 0.35);

  const muka = ["#e8745a", "#f0a08a", "#e8745a", "#f3d9a0", "#d9482f", "#1c1a20"];
  const kain = ["#8e2a1e", "#2f5d50", "#a8331f", "#35497a", "#6b3a1c", "#9c2b22"];
  for (let i = 0; i < 6; i++) {
    const tx = tekstur(256, 640, (g) => gambarWayang(g, muka[i], kain[i]));
    const m = bahan("#ffffff", { map: tx, emissive: "#ffffff", emissiveMap: tx, emissiveIntensity: 0.3, alphaTest: 0.5, side: THREE.DoubleSide });
    m.addEventListener("dispose", () => tx.dispose());
    const w = pasang(new THREE.PlaneGeometry(0.9, 2.25), m, -1.8 + i * 0.72, 2.07, 0.25 + (i % 2) * 0.04);
    if (i === 5) w.rotation.y = Math.PI; // yang paling kanan berhadapan
  }

  const kaca = bahan("#cfe8f0", { transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false });
  balok(4.4, 2.55, 0.02, kaca, 0, 2.1, 0.55);
  marun.addEventListener("dispose", () => latar.dispose());

  return grup;
}