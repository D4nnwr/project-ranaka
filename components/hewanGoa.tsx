import * as THREE from "three";

// Model hewan gua. Hewan darat: kepala ke +x, telapak di y = 0.
type V = [number, number, number];

function buat() {
  const bahan = new Map<string, THREE.MeshLambertMaterial>();
  const g = new THREE.Group();
  const mat = (w: string) => {
    let m = bahan.get(w);
    if (!m) bahan.set(w, (m = new THREE.MeshLambertMaterial({ color: w, side: THREE.DoubleSide })));
    return m;
  };
  const oval = (w: string, p: V, s: V, induk: THREE.Object3D = g) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat(w));
    m.position.set(...p);
    m.scale.set(...s);
    induk.add(m);
    return m;
  };
  // ruas meruncing dari titik a ke titik b
  const ruas = (w: string, a: V, b: V, r1: number, r2 = r1, induk: THREE.Object3D = g) => {
    const p = new THREE.Vector3(...a), arah = new THREE.Vector3(...b).sub(p);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, arah.length(), 6), mat(w));
    m.position.copy(p).addScaledVector(arah, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
    induk.add(m);
    return m;
  };
  const rantai = (w: string, titik: V[], r1: number, r2: number, induk: THREE.Object3D = g) => {
    const n = titik.length - 1;
    for (let i = 0; i < n; i++)
      ruas(w, titik[i], titik[i + 1], r1 + ((r2 - r1) * i) / n, r1 + ((r2 - r1) * (i + 1)) / n, induk);
  };
  const datar = (w: string, titik: V[], induk: THREE.Object3D = g) => {
    const v: THREE.Vector3[] = [];
    for (let i = 1; i < titik.length - 1; i++)
      for (const t of [titik[0], titik[i], titik[i + 1]]) v.push(new THREE.Vector3(...t));
    const geo = new THREE.BufferGeometry().setFromPoints(v);
    geo.computeVertexNormals();
    induk.add(new THREE.Mesh(geo, mat(w)));
  };
  return { g, oval, ruas, rantai, datar };
}

export function jangkrik() {
  const { g, oval, rantai, ruas } = buat();
  const tua = "#4a2f1b", muda = "#a7763f";
  // perut beruas belang, punggung bungkuk
  [[-0.34, 0.27, 0.13], [-0.22, 0.31, 0.16], [-0.08, 0.34, 0.18], [0.06, 0.36, 0.19], [0.2, 0.34, 0.17]]
    .forEach(([x, y, r], i) => oval(i % 2 ? muda : tua, [x, y, 0], [0.12, r, r * 0.85]));
  oval(muda, [0.34, 0.25, 0], [0.11, 0.13, 0.11]);
  for (const s of [-1, 1]) {
    oval("#0d0a08", [0.4, 0.29, s * 0.08], [0.035, 0.045, 0.03]);
    // antena sangat panjang
    rantai(muda, [[0.41, 0.33, s * 0.04], [0.75, 0.75, s * 0.2], [0.6, 1.1, s * 0.45], [0.05, 1.15, s * 0.7], [-0.6, 0.85, s * 0.9]], 0.012, 0.004);
    // kaki depan dan tengah
    rantai(muda, [[0.22, 0.22, s * 0.1], [0.42, 0.3, s * 0.32], [0.55, 0, s * 0.45]], 0.03, 0.012);
    rantai(muda, [[0.04, 0.22, s * 0.12], [0.08, 0.34, s * 0.42], [0.14, 0, s * 0.58]], 0.03, 0.012);
    // kaki belakang: paha gemuk, lutut tinggi
    ruas(tua, [-0.08, 0.27, s * 0.14], [-0.5, 0.78, s * 0.36], 0.085, 0.025);
    ruas(muda, [-0.5, 0.78, s * 0.36], [-0.8, 0, s * 0.52], 0.025, 0.014);
    ruas(muda, [-0.8, 0, s * 0.52], [-0.68, 0.01, s * 0.62], 0.014);
    ruas(tua, [-0.42, 0.26, s * 0.05], [-0.68, 0.34, s * 0.14], 0.018, 0.004);
  }
  return g;
}

export function labaLaba() {
  const { g, oval, rantai } = buat();
  const tua = "#2a1d17", muda = "#6d4c36";
  oval(tua, [-0.34, 0.37, 0], [0.32, 0.23, 0.25]);
  oval(muda, [-0.34, 0.58, 0], [0.18, 0.035, 0.07]);
  oval(muda, [0.08, 0.31, 0], [0.2, 0.13, 0.17]);
  for (const s of [-1, 1]) {
    for (const [z, y] of [[0.035, 0.39], [0.09, 0.37]]) oval("#c8301c", [0.26, y, s * z], [0.025, 0.025, 0.025]);
    rantai(tua, [[0.23, 0.29, s * 0.06], [0.37, 0.23, s * 0.07], [0.37, 0.09, s * 0.05]], 0.045, 0.012);
    // 4 pasang kaki berlutut tinggi
    [[0.18, 0.75, 0.55], [0.1, 0.35, 0.85], [0.02, -0.2, 0.9], [-0.06, -0.7, 0.65]].forEach(([x0, x1, z]) => {
      const dx = x1 - x0;
      rantai(tua, [[x0, 0.28, s * 0.13], [x0 + dx * 0.45, 0.66, s * z * 0.62], [x0 + dx * 0.8, 0.36, s * z * 0.95], [x1, 0, s * z * 1.15]], 0.048, 0.012);
    });
  }
  return g;
}

export function kepiting() {
  const { g, oval, rantai, ruas } = buat();
  const karapas = "#e8874f", kaki = "#c9633a";
  // karapas lebar, muka menghadap +x
  oval(karapas, [0, 0.24, 0], [0.25, 0.13, 0.38]);
  oval("#f6c9a4", [0, 0.18, 0], [0.22, 0.09, 0.33]);
  for (const s of [-1, 1]) {
    ruas(karapas, [0.19, 0.3, s * 0.08], [0.27, 0.42, s * 0.1], 0.022);
    oval("#140d0a", [0.27, 0.43, s * 0.1], [0.038, 0.038, 0.038]);
    // capit besar
    rantai(kaki, [[0.14, 0.22, s * 0.3], [0.3, 0.26, s * 0.54], [0.45, 0.2, s * 0.38]], 0.06, 0.05);
    oval(karapas, [0.52, 0.2, s * 0.34], [0.13, 0.09, 0.09]);
    ruas("#fbe3cf", [0.6, 0.23, s * 0.34], [0.77, 0.21, s * 0.27], 0.038, 0.006);
    ruas("#fbe3cf", [0.59, 0.15, s * 0.33], [0.74, 0.14, s * 0.27], 0.03, 0.006);
    // 4 pasang kaki jalan menyamping
    for (const [x, ujung] of [[0.1, 0.28], [0, 0.07], [-0.1, -0.17], [-0.18, -0.42]])
      rantai(kaki, [[x, 0.21, s * 0.31], [(x + ujung) / 2, 0.37, s * 0.6], [ujung, 0, s * 0.82]], 0.04, 0.01);
  }
  return g;
}

export function lipan() {
  const { g, oval, rantai, ruas } = buat();
  const n = 16;
  const lekuk = (i: number) => Math.sin(i * 0.55) * 0.13;
  for (let i = 0; i < n; i++) {
    const x = 0.95 - i * 0.14, z = lekuk(i);
    oval(i % 2 ? "#8d2f16" : "#b0471d", [x, 0.16, z], [0.095, 0.07, 0.13]);
    for (const s of [-1, 1])
      rantai("#e3a23a", [[x, 0.14, z + s * 0.1], [x - 0.04, 0.22, z + s * 0.27], [x - 0.1, 0, z + s * 0.38]], 0.022, 0.006);
  }
  const depan = lekuk(0), belakang = lekuk(n - 1), xb = 0.95 - (n - 1) * 0.14;
  oval("#5e1d0e", [1.09, 0.17, depan], [0.12, 0.08, 0.12]);
  for (const s of [-1, 1]) {
    rantai("#e3a23a", [[1.16, 0.19, depan + s * 0.06], [1.38, 0.3, depan + s * 0.22], [1.6, 0.18, depan + s * 0.42]], 0.018, 0.005);
    rantai("#3a1208", [[1.12, 0.13, depan + s * 0.11], [1.29, 0.11, depan + s * 0.14], [1.33, 0.1, depan + s * 0.03]], 0.035, 0.006);
    ruas("#e3a23a", [xb, 0.15, belakang + s * 0.07], [xb - 0.4, 0.04, belakang + s * 0.22], 0.028, 0.006);
  }
  return g;
}

export function kakiSeribu() {
  const { g, oval, ruas, rantai } = buat();
  const n = 26;
  const titik = (i: number): V => [0.75 - i * 0.062, 0.17, Math.sin(i * 0.28) * 0.11];
  for (let i = 0; i < n; i++) {
    const [x, y, z] = titik(i);
    const r = i > n - 5 ? 0.11 - (i - (n - 5)) * 0.015 : 0.11;
    // badan bulat seperti silinder beruas rapat
    oval(i % 2 ? "#2b211c" : "#6a4a34", [x, y, z], [0.05, r, r]);
    for (const s of [-1, 1])
      for (const dx of [0.015, -0.018])
        ruas("#d9a066", [x + dx, 0.09, z + s * 0.07], [x + dx, 0, z + s * 0.15], 0.009);
  }
  const [x, , z] = titik(0);
  oval("#3b2a20", [x + 0.08, 0.17, z], [0.08, 0.095, 0.1]);
  for (const s of [-1, 1]) {
    oval("#050302", [x + 0.12, 0.22, z + s * 0.07], [0.02, 0.02, 0.02]);
    rantai("#d9a066", [[x + 0.13, 0.2, z + s * 0.04], [x + 0.24, 0.27, z + s * 0.1], [x + 0.31, 0.18, z + s * 0.16]], 0.018, 0.012);
  }
  return g;
}

// ikan gua: pucat, tanpa mata, bersirip dan bersungut; kepala ke +x
export function ikanButa() {
  const { g, oval, datar, rantai } = buat();
  const kulit = "#f2cfc6", sirip = "#e9a9a0";
  oval(kulit, [0.05, 0, 0], [0.34, 0.11, 0.09]);
  oval(kulit, [-0.23, 0, 0], [0.2, 0.06, 0.045]);
  datar(sirip, [[-0.38, 0, 0], [-0.62, 0.15, 0], [-0.54, 0, 0], [-0.62, -0.15, 0]]);
  datar(sirip, [[0.1, 0.09, 0], [-0.06, 0.22, 0], [-0.17, 0.07, 0]]);
  datar(sirip, [[-0.05, -0.09, 0], [-0.14, -0.18, 0], [-0.22, -0.05, 0]]);
  for (const s of [-1, 1]) {
    datar(sirip, [[0.16, -0.04, s * 0.08], [-0.02, -0.11, s * 0.23], [0.02, -0.03, s * 0.09]]);
    rantai(sirip, [[0.37, -0.02, s * 0.03], [0.48, -0.05, s * 0.12], [0.46, -0.1, s * 0.21]], 0.008, 0.003);
  }
  return g;
}

// walet atau kelelawar terbang; kepala ke +z
export function penerbang(walet: boolean) {
  const { g, oval, datar, ruas } = buat();
  const sayap = [-1, 1].map((s) => {
    const poros = new THREE.Group();
    g.add(poros);
    const titik = (walet
      ? [[0, 0.07], [0.24, 0.12], [0.5, 0.03], [0.78, -0.27], [0.43, -0.09], [0.2, -0.08], [0, -0.09]]
      : [[0, 0.09], [0.27, 0.2], [0.68, 0.06], [0.52, -0.02], [0.49, -0.21], [0.34, -0.1], [0.25, -0.25], [0.13, -0.11], [0, -0.14]]
    ).map(([x, z]) => [s * x, 0, z] as V);
    datar(walet ? "#2f241d" : "#4a3540", titik, poros);
    if (!walet)
      for (const i of [2, 4, 6]) ruas("#1b1216", titik[1], titik[i], 0.014, 0.006, poros);
    return poros;
  });
  if (walet) {
    oval("#3a2c22", [0, 0, 0], [0.08, 0.075, 0.19]);
    oval("#a89782", [0, -0.035, 0.01], [0.06, 0.05, 0.13]);
    oval("#3a2c22", [0, 0.02, 0.18], [0.07, 0.065, 0.075]);
    ruas("#111111", [0, 0.01, 0.24], [0, 0, 0.3], 0.018, 0.002);
    // ekor bercabang
    for (const s of [-1, 1]) datar("#2f241d", [[0, 0, -0.14], [s * 0.13, 0, -0.42], [s * 0.01, 0, -0.26]]);
  } else {
    oval("#3b2b2f", [0, 0, 0], [0.1, 0.09, 0.17]);
    oval("#4a363a", [0, 0.04, 0.18], [0.085, 0.08, 0.08]);
    for (const s of [-1, 1]) {
      // telinga besar
      datar("#6b4a52", [[s * 0.02, 0.09, 0.18], [s * 0.13, 0.26, 0.15], [s * 0.09, 0.08, 0.16]]);
      oval("#000000", [s * 0.04, 0.06, 0.25], [0.014, 0.014, 0.014]);
    }
  }
  return { g, sayap };
}