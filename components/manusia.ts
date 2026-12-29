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
export function buatManusia(cewek: boolean, kipas = false) {
  const grup = new THREE.Group();
  const kulit = "#c99069", hitam = "#16131a", merah = "#a8231c", kuning = "#e2b23c", putih = "#f3efe4", rambut = "#1a100c";
  function bagian(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = grup, map?: THREE.Texture) {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: warna, map: map ?? null, roughness: 0.75, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.castShadow = true;
    induk.add(m);
    return m;
  }
  const bola = (r: number) => new THREE.SphereGeometry(r, 20, 16);
  const tabung = (a: number, b: number, t: number) => new THREE.CylinderGeometry(a, b, t, 20);
  const bubut = (titik: number[][]) => new THREE.LatheGeometry(titik.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const sendi = (x: number, y: number, induk: THREE.Object3D) => {
    const s = new THREE.Group();
    s.position.set(x, y, 0);
    induk.add(s);
    return s;
  };

  const paha: THREE.Group[] = [], lutut: THREE.Group[] = [], bahu: THREE.Group[] = [], siku: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const p = sendi(s * 0.1, 0.95, grup);
    bagian(tabung(0.095, 0.065, 0.46), kulit, 0, -0.22, 0, p);
    const l = sendi(0, -0.45, p);
    bagian(bola(0.067), kulit, 0, 0, 0, l);
    bagian(tabung(0.066, 0.042, 0.44), kulit, 0, -0.22, 0, l);
    bagian(bola(0.06), kulit, 0, -0.46, 0.05, l).scale.set(0.95, 0.6, 2);
    bagian(new THREE.TorusGeometry(0.05, 0.012, 8, 20), kuning, 0, -0.39, 0, l).rotation.x = Math.PI / 2;
    if (!cewek) bagian(tabung(0.11, 0.085, 0.26), hitam, 0, -0.1, 0, p);
    paha.push(p);
    lutut.push(l);
  }

  // badan
  const badan = bagian(bubut(cewek
    ? [[0.001, 0.9], [0.17, 0.93], [0.125, 1.1], [0.16, 1.3], [0.17, 1.42], [0.07, 1.54], [0.001, 1.55]]
    : [[0.001, 0.9], [0.15, 0.93], [0.14, 1.1], [0.2, 1.34], [0.21, 1.45], [0.075, 1.54], [0.001, 1.55]]),
    cewek ? hitam : kulit, 0, 0, 0);
  badan.scale.z = 0.68;
  if (cewek) {
    bagian(bubut([[0.29, 0.12], [0.25, 0.4], [0.2, 0.75], [0.165, 0.98]]), "#ffffff", 0, 0, 0, grup, motifDayak()).scale.z = 0.8;
  } else {
    for (const s of [-1, 1]) bagian(new THREE.BoxGeometry(0.12, 0.45, 0.03), merah, s * 0.11, 1.28, 0.14).rotation.z = -s * 0.08;
    bagian(tabung(0.165, 0.19, 0.2), hitam, 0, 0.9, 0).scale.z = 0.75;
    for (const z of [0.15, -0.15]) bagian(new THREE.PlaneGeometry(0.22, 0.55), "#ffffff", 0, 0.62, z, grup, motifDayak());
  }
  bagian(tabung(0.165, 0.17, 0.07), kuning, 0, 0.99, 0).scale.z = 0.75;
  for (let i = 0; i < 26; i++) { // manik-manik sabuk
    const a = (i / 26) * Math.PI * 2;
    bagian(bola(0.017), [merah, putih, "#1f6f50"][i % 3], Math.sin(a) * 0.175, 0.94, Math.cos(a) * 0.135);
  }
  for (const [r, w] of [[0.1, kuning], [0.14, merah], [0.175, putih]] as const) {
    const kalung = bagian(new THREE.TorusGeometry(r, 0.011, 8, 30), w, 0, 1.46 - r * 0.35, 0.06);
    kalung.rotation.x = -1.05;
  }

  // leher, kepala, wajah
  bagian(tabung(0.052, 0.062, 0.12), kulit, 0, 1.58, 0);
  bagian(bola(0.125), kulit, 0, 1.73, 0).scale.set(0.95, 1.14, 1);
  bagian(new THREE.ConeGeometry(0.022, 0.06, 10), "#bd8460", 0, 1.715, 0.133).rotation.x = 0.35;
  bagian(bola(0.028), "#9d3b33", 0, 1.67, 0.11).scale.set(1.5, 0.45, 0.6);
  for (const s of [-1, 1]) {
    bagian(bola(0.019), putih, s * 0.045, 1.752, 0.11).scale.set(1.25, 0.75, 0.6);
    bagian(bola(0.01), rambut, s * 0.045, 1.752, 0.124);
    bagian(new THREE.BoxGeometry(0.055, 0.009, 0.012), rambut, s * 0.047, 1.782, 0.118).rotation.z = -s * 0.1;
    bagian(bola(0.028), kulit, s * 0.12, 1.73, 0).scale.set(0.5, 1, 0.8);
    bagian(new THREE.TorusGeometry(cewek ? 0.04 : 0.025, 0.007, 8, 18), kuning, s * 0.128, 1.67, 0);
  }
  bagian(new THREE.SphereGeometry(0.133, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.34), rambut, 0, 1.75, -0.005).scale.y = 1.12;
  bagian(new THREE.SphereGeometry(0.132, 24, 14, Math.PI, Math.PI, 0, Math.PI * 0.68), rambut, 0, 1.74, -0.008).scale.y = 1.1;
  if (cewek) bagian(new THREE.CapsuleGeometry(0.1, 0.34, 6, 14), rambut, 0, 1.5, -0.1).scale.z = 0.5;
  // ikat kepala dan bulu enggang
  bagian(new THREE.CylinderGeometry(0.128, 0.132, 0.055, 28, 1, true), cewek ? kuning : merah, 0, 1.825, 0);
  for (let i = -2; i <= 2; i++) bagian(bola(0.012), cewek ? merah : kuning, Math.sin(i * 0.3) * 0.133, 1.825, Math.cos(i * 0.3) * 0.133);
  for (const s of cewek ? [-1, 0, 1] : [-0.6, 0.6]) {
    const t = cewek ? 0.3 : 0.48;
    bagian(new THREE.ConeGeometry(0.028, t, 8), putih, s * 0.08, 1.86 + t / 2, 0).rotation.z = -s * 0.3;
    bagian(bola(0.02), hitam, s * (0.08 + t * 0.14), 1.87 + t * 0.72, 0).scale.y = 2;
  }

  // lengan, telapak, jari, dan kipas bulu
  for (const s of [-1, 1]) {
    const b = sendi(s * (cewek ? 0.2 : 0.235), 1.43, grup);
    bagian(bola(0.058), kulit, 0, 0, 0, b);
    bagian(tabung(0.052, 0.038, 0.3), kulit, 0, -0.15, 0, b);
    const e = sendi(0, -0.3, b);
    bagian(bola(0.039), kulit, 0, 0, 0, e);
    bagian(tabung(0.038, 0.028, 0.27), kulit, 0, -0.135, 0, e);
    bagian(new THREE.TorusGeometry(0.033, 0.009, 8, 16), kuning, 0, -0.23, 0, e).rotation.x = Math.PI / 2;
    bagian(new THREE.BoxGeometry(0.065, 0.07, 0.028), kulit, 0, -0.3, 0, e);
    for (let j = 0; j < 4; j++) bagian(new THREE.CapsuleGeometry(0.008, 0.05, 3, 6), kulit, -0.024 + j * 0.016, -0.365, 0, e);
    bagian(new THREE.CapsuleGeometry(0.01, 0.035, 3, 6), kulit, -s * 0.042, -0.3, 0.01, e).rotation.z = -s * 0.6;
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