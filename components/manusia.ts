import * as THREE from "three";

let motif: THREE.CanvasTexture | null = null;
function motifDayak() {
  if (motif) return motif;
  const k = document.createElement("canvas");
  k.width = 512;
  k.height = 256;
  const g = k.getContext("2d")!;
  g.fillStyle = "#14121a";
  g.fillRect(0, 0, 512, 256);
  g.lineCap = "round";
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      g.strokeStyle = s < 0 ? "#f1ead8" : "#e2b23c";
      g.lineWidth = 7;
      g.beginPath();
      for (let a = 0; a < 11; a += 0.2) {
        const r = 42 - a * 3.4;
        const x = 64 + i * 128 + s * (28 - Math.cos(a) * r * 0.7), y = 140 + s * Math.sin(a) * r;
        if (a === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  g.fillStyle = "#b3261e";
  g.fillRect(0, 196, 512, 22);
  g.fillStyle = "#e2b23c";
  for (let x = 0; x < 512; x += 16) g.fillRect(x, 224, 9, 24);
  motif = new THREE.CanvasTexture(k);
  motif.colorSpace = THREE.SRGBColorSpace;
  return motif;
}

// manusia berproporsi dewasa (tinggi ±1,9), bersendi di pinggul, lutut, bahu, dan siku
// santai: isi warna baju dan celana untuk pengunjung (tanpa kostum Dayak)
export function buatManusia(cewek: boolean, kipas = false, santai?: { baju: string; celana: string; gaya?: "bob" | "poni" | "jambul" }) {
  const grup = new THREE.Group();
  const kulit = "#c99069", hitam = "#16131a", merah = "#a8231c", kuning = "#e2b23c", putih = "#f3efe4", rambut = "#1a100c";
  function bagian(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = grup, map?: THREE.Texture) {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: warna, map: map ?? null, roughness: 0.75, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.castShadow = true;
    induk.add(m);
    return m;
  }
  const bola = (r: number) => new THREE.SphereGeometry(r, 32, 24);
  const tabung = (a: number, b: number, t: number) => new THREE.CylinderGeometry(a, b, t, 20);
  const bubut = (titik: number[][]) => new THREE.LatheGeometry(titik.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  // bentuk bulat mulus dari garis lengkung [radius, tinggi], urut dari bawah ke atas
  const mulus = (titik: number[][]) => new THREE.LatheGeometry(new THREE.SplineCurve(titik.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(40), 40);
  const sendi = (x: number, y: number, induk: THREE.Object3D) => {
    const s = new THREE.Group();
    s.position.set(x, y, 0);
    induk.add(s);
    return s;
  };

  const paha: THREE.Group[] = [], lutut: THREE.Group[] = [], bahu: THREE.Group[] = [], siku: THREE.Group[] = [];
  const rokPanjang = cewek && !santai;
  const telapak: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const p = sendi(s * 0.095, 0.95, grup);
    const kaki = santai ? santai.celana : cewek ? hitam : kulit; // cewek pakai legging supaya paha tidak kelihatan saat jalan
    const l = sendi(0, -0.45, p);
    let pijak: THREE.Object3D = l, yKaki = 0; // tempat menempelkan telapak
    if (rokPanjang) {
      pijak = sendi(s * 0.085, 0, grup);
      telapak.push(pijak as THREE.Group);
      yKaki = 0.5; // tinggi telapak diukur dari tanah
      bagian(mulus([[0.034, -0.43], [0.037, -0.36], [0.043, -0.29]]), kulit, 0, yKaki, 0, pijak);
    } else {
      bagian(bola(0.084), kaki, 0, 0, 0, p);
      bagian(mulus([[0.055, -0.45], [0.063, -0.36], [0.079, -0.22], [0.09, -0.08], [0.084, 0]]), kaki, 0, 0, 0, p);
      bagian(bola(0.055), kaki, 0, 0, 0, l);
      bagian(mulus([[0.034, -0.43], [0.037, -0.36], [0.058, -0.2], [0.062, -0.12], [0.055, 0]]), kaki, 0, 0, 0, l);
    }
    bagian(bola(0.037), santai ? hitam : kulit, 0, yKaki - 0.43, 0, pijak);
    bagian(new THREE.CapsuleGeometry(0.043, 0.12, 8, 20), santai ? hitam : kulit, 0, yKaki - 0.466, 0.045, pijak).rotation.x = Math.PI / 2;
    if (!santai) bagian(new THREE.TorusGeometry(0.04, 0.01, 10, 28), kuning, 0, yKaki - 0.39, 0, pijak).rotation.x = Math.PI / 2;
    if (!cewek && !santai) bagian(mulus([[0.086, -0.24], [0.096, -0.12], [0.098, 0], [0.07, 0.05]]), hitam, 0, 0, 0, p);
    paha.push(p);
    lutut.push(l);
  }

  // badan
  const badan = bagian(mulus(cewek
    ? [[0.001, 0.88], [0.12, 0.9], [0.168, 0.97], [0.135, 1.07], [0.12, 1.14], [0.14, 1.23], [0.163, 1.32], [0.168, 1.41], [0.135, 1.48], [0.07, 1.535], [0.001, 1.55]]
    : [[0.001, 0.88], [0.11, 0.9], [0.152, 0.97], [0.14, 1.07], [0.142, 1.14], [0.17, 1.25], [0.2, 1.36], [0.205, 1.43], [0.165, 1.49], [0.075, 1.54], [0.001, 1.55]]),
    santai ? santai.baju : cewek ? hitam : kulit, 0, 0, 0);
  badan.scale.z = 0.68;
  if (cewek && !santai) for (const s of [-1, 1]) bagian(bola(0.062), hitam, s * 0.062, 1.33, 0.058).scale.set(1, 0.9, 0.8);
  if (santai) {
    bagian(mulus([[0.001, 0.84], [0.11, 0.86], [0.175, 0.94], [0.17, 0.98], [0.142, 1.03]]), santai.celana, 0, 0, 0).scale.z = 0.72;
  } else if (cewek) {
    const rok = bagian(mulus([[0.29, 0.12], [0.26, 0.4], [0.225, 0.72], [0.19, 0.9], [0.155, 1.02]]), "#ffffff", 0, 0, 0, grup, motifDayak());
    rok.scale.z = 0.85;
    // langkah kecil di bawah rok, mengikuti ayunan pinggul
    const perbaruiMatriks = grup.updateMatrixWorld.bind(grup);
    grup.updateMatrixWorld = (paksa) => {
      for (let k = 0; k < 2; k++) {
        const ayun = THREE.MathUtils.clamp(Math.sin(paha[k].rotation.x), -0.6, 0.6);
        telapak[k].position.z = -ayun * 0.24;
        telapak[k].position.y = Math.max(0, -ayun) * 0.07; // kaki depan sedikit terangkat
      }
      rok.scale.z = 0.85 + Math.min(Math.abs(Math.sin(paha[0].rotation.x)), 0.6) * 0.18;
      perbaruiMatriks(paksa);
    };
  } else {
    for (const a of [0.25, Math.PI + 0.25]) // rompi kiri dan kanan
      bagian(new THREE.LatheGeometry([[0.148, 1.05], [0.152, 1.14], [0.18, 1.25], [0.209, 1.36], [0.214, 1.43], [0.174, 1.492]].map(([r, y]) => new THREE.Vector2(r, y)), 32, a, Math.PI - 0.5), merah, 0, 0, 0).scale.z = 0.71;
    bagian(tabung(0.165, 0.19, 0.2), hitam, 0, 0.9, 0).scale.z = 0.75;
    for (const z of [0.15, -0.15]) bagian(new THREE.PlaneGeometry(0.22, 0.55), "#ffffff", 0, 0.62, z, grup, motifDayak());
  }
  if (!santai) {
    bagian(tabung(0.165, 0.17, 0.07), kuning, 0, 0.99, 0).scale.z = 0.75;
    for (let i = 0; i < 26; i++) { // manik-manik sabuk
      const a = (i / 26) * Math.PI * 2;
      bagian(bola(0.017), [merah, putih, "#1f6f50"][i % 3], Math.sin(a) * 0.175, 0.94, Math.cos(a) * 0.135);
    }
    for (const [r, w] of [[0.1, kuning], [0.14, merah], [0.175, putih]] as const) {
      const kalung = bagian(new THREE.TorusGeometry(r, 0.011, 8, 30), w, 0, 1.46 - r * 0.35, 0.06);
      kalung.rotation.x = -1.05;
    }
  }

  // leher, kepala, wajah
  bagian(tabung(0.052, 0.062, 0.12), kulit, 0, 1.58, 0);
  bagian(bola(0.125), kulit, 0, 1.73, 0).scale.set(0.95, 1.14, 1);
  bagian(bola(0.08), kulit, 0, 1.675, 0.025).scale.set(1, 0.75, 1); // dagu dan rahang
  bagian(new THREE.CapsuleGeometry(0.012, 0.035, 6, 14), kulit, 0, 1.728, 0.12).rotation.x = -0.25;
  bagian(bola(0.017), kulit, 0, 1.708, 0.126);
  bagian(bola(0.028), "#9d3b33", 0, 1.67, 0.11).scale.set(1.5, 0.45, 0.6);
  for (const s of [-1, 1]) {
    bagian(bola(0.019), putih, s * 0.045, 1.752, 0.11).scale.set(1.25, 0.75, 0.6);
    bagian(bola(0.01), rambut, s * 0.045, 1.752, 0.124);
    bagian(new THREE.CapsuleGeometry(0.0045, 0.042, 4, 8), rambut, s * 0.047, 1.782, 0.116).rotation.z = Math.PI / 2 - s * 0.1;
    bagian(bola(0.028), kulit, s * 0.12, 1.73, 0).scale.set(0.5, 1, 0.8);
    if (!santai) bagian(new THREE.TorusGeometry(cewek ? 0.04 : 0.025, 0.007, 8, 18), kuning, s * 0.128, 1.67, 0);
  }
  if (santai?.gaya) {
    const coklat = "#3b2418";
    const kubah = (r: number, mulai: number, lebar: number, turun: number) =>
      bagian(new THREE.SphereGeometry(r, 32, 18, mulai, lebar, 0, turun), coklat, 0, 1.75, -0.006);
    kubah(0.134, 0, Math.PI * 2, Math.PI * 0.27).scale.y = 1.12; // ubun-ubun
    if (santai.gaya === "bob") { // sebahu, belah samping
      bagian(new THREE.LatheGeometry([[0.118, 1.59], [0.148, 1.62], [0.146, 1.72], [0.14, 1.79], [0.11, 1.855], [0.06, 1.89], [0.001, 1.9]]
        .map(([r, y]) => new THREE.Vector2(r, y)), 40, Math.PI * 0.36, Math.PI * 1.28), coklat, 0, 0, -0.008);
    } else if (santai.gaya === "poni") { // poni penuh dan kuncir rendah
      const helm = (titik: number[][], mulai: number, lebar: number) =>
        bagian(new THREE.LatheGeometry(new THREE.SplineCurve(titik.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(30), 40, mulai, lebar), coklat, 0, 0, 0);
      helm([[0.123, 1.79], [0.129, 1.815], [0.122, 1.85], [0.09, 1.88], [0.001, 1.896]], -Math.PI * 0.37, Math.PI * 0.74).scale.z = 1.06; // poni
      helm([[0.07, 1.655], [0.117, 1.668], [0.137, 1.73], [0.137, 1.8], [0.115, 1.855], [0.07, 1.886], [0.001, 1.898]], Math.PI * 0.36, Math.PI * 1.28); // samping dan belakang
      bagian(bola(0.034), coklat, 0, 1.69, -0.128); // ikatan
      bagian(mulus([[0.001, 1.46], [0.024, 1.5], [0.046, 1.58], [0.04, 1.65], [0.022, 1.695]]), coklat, 0, 0, -0.145);
    } else { // pendek, jambul disisir ke atas
      kubah(0.133, Math.PI, Math.PI, Math.PI * 0.58).scale.y = 1.12;
      for (let k = -2; k <= 2; k++) {
        const helai = bagian(bola(0.042), coklat, k * 0.037, 1.868 - Math.abs(k) * 0.012, 0.045);
        helai.scale.set(0.8, 0.65, 1.8);
        helai.rotation.x = -0.35;
      }
    }
  } else {
    bagian(new THREE.SphereGeometry(0.133, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.34), rambut, 0, 1.75, -0.005).scale.y = 1.12;
    bagian(new THREE.SphereGeometry(0.132, 24, 14, Math.PI, Math.PI, 0, Math.PI * 0.68), rambut, 0, 1.74, -0.008).scale.y = 1.1;
    if (cewek) bagian(new THREE.CapsuleGeometry(0.1, 0.34, 6, 14), rambut, 0, 1.5, -0.1).scale.z = 0.5;
  }

  if (!santai) {
    // ikat kepala dan bulu enggang
    bagian(new THREE.CylinderGeometry(0.128, 0.132, 0.055, 28, 1, true), cewek ? kuning : merah, 0, 1.825, 0);
    for (let i = -2; i <= 2; i++) bagian(bola(0.012), cewek ? merah : kuning, Math.sin(i * 0.3) * 0.133, 1.825, Math.cos(i * 0.3) * 0.133);
    for (const s of cewek ? [-1, 0, 1] : [-0.6, 0.6]) {
      const t = cewek ? 0.3 : 0.48;
      bagian(new THREE.ConeGeometry(0.028, t, 8), putih, s * 0.08, 1.86 + t / 2, 0).rotation.z = -s * 0.3;
      bagian(bola(0.02), hitam, s * (0.08 + t * 0.14), 1.87 + t * 0.72, 0).scale.y = 2;
    }
  }

  // lengan, telapak, jari, dan kipas bulu
  for (const s of [-1, 1]) {
    const b = sendi(s * (cewek ? 0.19 : 0.228), 1.43, grup);
    bagian(bola(0.058), kulit, 0, 0, 0, b);
    bagian(mulus([[0.035, -0.3], [0.042, -0.22], [0.051, -0.11], [0.058, 0]]), kulit, 0, 0, 0, b);
    if (santai) {
      bagian(bola(0.064), santai.baju, 0, 0, 0, b);
      bagian(mulus([[0.052, -0.18], [0.057, -0.1], [0.064, 0]]), santai.baju, 0, 0, 0, b);
    }
    const e = sendi(0, -0.3, b);
    bagian(bola(0.035), kulit, 0, 0, 0, e);
    bagian(mulus([[0.024, -0.27], [0.028, -0.21], [0.043, -0.08], [0.035, 0]]), kulit, 0, 0, 0, e);
    if (!santai) bagian(new THREE.TorusGeometry(0.029, 0.008, 10, 24), kuning, 0, -0.23, 0, e).rotation.x = Math.PI / 2;
    bagian(bola(0.037), kulit, 0, -0.3, 0, e).scale.set(0.9, 1.15, 0.48);
    for (let j = 0; j < 4; j++) bagian(new THREE.CapsuleGeometry(0.0085, 0.045, 4, 10), kulit, -0.023 + j * 0.0153, -0.355, 0, e);
    bagian(new THREE.CapsuleGeometry(0.01, 0.033, 4, 10), kulit, -s * 0.035, -0.305, 0.008, e).rotation.z = -s * 0.5;
    if (kipas)
      for (let j = -3; j <= 3; j++) {
        const bulu = new THREE.Group();
        bulu.position.set(0, -0.31, 0.02);
        bulu.rotation.z = Math.PI + j * 0.24;
        e.add(bulu);
        bagian(bola(0.03), putih, 0, 0.19, 0, bulu).scale.set(0.8, 5.5, 0.15);
        bagian(bola(0.022), hitam, 0, 0.26, 0.004, bulu).scale.set(1, 1.6, 0.2);
        bagian(bola(0.02), putih, 0, 0.34, 0, bulu).scale.set(0.8, 2, 0.2);
      }
    b.rotation.z = s * 0.12;
    bahu.push(b);
    siku.push(e);
  }
  return { grup, paha, lutut, bahu, siku };
}