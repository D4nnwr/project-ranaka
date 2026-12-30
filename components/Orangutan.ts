import * as THREE from "three";

// orang utan bergelantungan; titik (0,0,0) ada di dahan, tinggi badan ±4,5
export function buatOrangutan() {
  const grup = new THREE.Group();
  const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // kerangka: [titik awal, titik akhir, tebal awal, tebal akhir]
  const tulang: [THREE.Vector3, THREE.Vector3, number, number][] = [];
  const rantai = (titik: THREE.Vector3[], tebal: number[]) => {
    for (let i = 0; i < titik.length - 1; i++) tulang.push([titik[i], titik[i + 1], tebal[i], tebal[i + 1]]);
  };
  rantai([v(0, -2.1, -0.05), v(0, -2.75, 0.05), v(0, -3.25, 0)], [0.58, 0.82, 0.55]); // dada, perut, pinggul
  rantai([v(0, -2, 0), v(0, -1.45, 0.25)], [0.55, 0.5]); // leher dan kepala
  rantai([v(-0.45, -2, 0), v(-1.35, -1.6, 0.1), v(-1.55, -0.85, 0.1), v(-1.4, -0.15, 0)], [0.36, 0.27, 0.22, 0.14]);
  rantai([v(0.45, -2, 0), v(1.5, -1.85, 0.15), v(1.95, -1.05, 0.1), v(2, -0.15, 0)], [0.36, 0.27, 0.22, 0.14]);
  rantai([v(-0.35, -3.25, 0), v(-1.15, -3.45, 0.55), v(-1.05, -4.25, 0.5)], [0.36, 0.25, 0.16]);
  rantai([v(0.35, -3.25, 0), v(1.2, -3.1, 0.6), v(1.45, -3.85, 0.75)], [0.36, 0.25, 0.16]);

  // badan dibentuk dari satu permukaan halus supaya sambungannya tidak kelihatan
  const jarakKe = (p: THREE.Vector3) => {
    let jarak = 9;
    for (const [a, b, ra, rb] of tulang) {
      ab.subVectors(b, a);
      const t = THREE.MathUtils.clamp(ap.subVectors(p, a).dot(ab) / ab.lengthSq(), 0, 1);
      const d = ap.addScaledVector(ab, -t).length() - (ra + (rb - ra) * t);
      const h = Math.max(0.18 - Math.abs(jarak - d), 0) / 0.18;
      jarak = Math.min(jarak, d) - h * h * 0.045; // gabungan lembut
    }
    return jarak;
  };
  const ab = v(0, 0, 0), ap = v(0, 0, 0), p = v(0, 0, 0);
  const N = 80, sisi = 5.2 / (N - 1), sudutAwal = v(-2.6, -4.8, -2.6);
  const nilai = new Float32Array(N * N * N);
  const nomor = (i: number, j: number, k: number) => i + j * N + k * N * N;
  for (let k = 0; k < N; k++)
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) nilai[nomor(i, j, k)] = jarakKe(p.set(i, j, k).multiplyScalar(sisi).add(sudutAwal));

  // satu titik di tiap kotak yang dilewati permukaan (rata-rata titik potong sisinya)
  const titik: number[] = [];
  const diKotak = new Int32Array(N * N * N).fill(-1);
  for (let k = 0; k < N - 1; k++)
    for (let j = 0; j < N - 1; j++)
      for (let i = 0; i < N - 1; i++) {
        let x = 0, y = 0, z = 0, banyak = 0;
        for (let pojok = 0; pojok < 8; pojok++)
          for (const bit of [1, 2, 4]) {
            if (pojok & bit) continue;
            const q = pojok | bit;
            const n0 = nilai[nomor(i + (pojok & 1), j + ((pojok >> 1) & 1), k + (pojok >> 2))];
            const n1 = nilai[nomor(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
            if (n0 < 0 === n1 < 0) continue;
            const t = n0 / (n0 - n1);
            x += (pojok & 1) + (bit === 1 ? t : 0);
            y += ((pojok >> 1) & 1) + (bit === 2 ? t : 0);
            z += (pojok >> 2) + (bit === 4 ? t : 0);
            banyak++;
          }
        if (!banyak) continue;
        diKotak[nomor(i, j, k)] = titik.length / 3;
        titik.push((i + x / banyak) * sisi + sudutAwal.x, (j + y / banyak) * sisi + sudutAwal.y, (k + z / banyak) * sisi + sudutAwal.z);
      }

  // sambungkan empat kotak di sekeliling tiap sisi yang terpotong
  const sudut: number[] = [];
  const langkah = [1, N, N * N];
  for (let k = 1; k < N - 1; k++)
    for (let j = 1; j < N - 1; j++)
      for (let i = 1; i < N - 1; i++) {
        const n = nomor(i, j, k);
        for (let sumbu = 0; sumbu < 3; sumbu++) {
          const dalam = nilai[n] < 0;
          if (dalam === nilai[n + langkah[sumbu]] < 0) continue;
          const u = langkah[(sumbu + 1) % 3], w = langkah[(sumbu + 2) % 3];
          const [a, b, c2, d] = [diKotak[n - u - w], diKotak[n - w], diKotak[n], diKotak[n - u]];
          if (dalam) sudut.push(a, b, c2, a, c2, d);
          else sudut.push(a, c2, b, a, d, c2);
        }
      }

  const jumlah = sudut.length;
  const posisi = new Float32Array(jumlah * 3), normal = new Float32Array(jumlah * 3);
  const arah: number[] = [];
  const e = 0.03;
  for (let i = 0; i < titik.length; i += 3) {
    const beda = (dx: number, dy: number, dz: number) =>
      jarakKe(p.set(titik[i] + dx, titik[i + 1] + dy, titik[i + 2] + dz));
    const g = v(beda(e, 0, 0) - beda(-e, 0, 0), beda(0, e, 0) - beda(0, -e, 0), beda(0, 0, e) - beda(0, 0, -e)).normalize();
    arah.push(g.x, g.y, g.z);
  }
  sudut.forEach((t, i) => {
    for (let a = 0; a < 3; a++) {
      posisi[i * 3 + a] = titik[t * 3 + a];
      normal[i * 3 + a] = arah[t * 3 + a];
    }
  });
  const warna = new Float32Array(jumlah * 3);
  const c = new THREE.Color(), terang = new THREE.Color("#c4611f"), gelap = new THREE.Color("#7a300f");
  for (let i = 0; i < jumlah; i++) {
    const x = posisi[i * 3], y = posisi[i * 3 + 1], z = posisi[i * 3 + 2];
    const guratan = 0.5 + 0.3 * Math.sin(x * 23 + Math.sin(y * 3) * 2) * Math.sin(z * 19) + 0.2 * Math.sin(y * 4 + x * 2);
    c.copy(gelap).lerp(terang, THREE.MathUtils.clamp(guratan, 0, 1)).toArray(warna, i * 3);
  }
  const badan = new THREE.BufferGeometry();
  badan.setAttribute("position", new THREE.BufferAttribute(posisi, 3));
  badan.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  badan.setAttribute("color", new THREE.BufferAttribute(warna, 3));
  const kulitBulu = new THREE.Mesh(badan, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  kulitBulu.castShadow = true;
  grup.add(kulitBulu);

  // bulu halus menjuntai, lebih panjang di lengan dan badan bawah
  const helai = new THREE.ConeGeometry(0.014, 1, 3).translate(0, 0.5, 0);
  const bulu = new THREE.InstancedMesh(helai, new THREE.MeshStandardMaterial({ roughness: 0.95 }), 4200);
  const o = new THREE.Object3D(), atas = v(0, 1, 0);
  for (let i = 0; i < 4200; i++) {
    const s = Math.floor(acak(i + 1) * jumlah);
    o.position.fromArray(posisi, s * 3);
    const n = v(0, 0, 0).fromArray(normal, s * 3);
    const diMuka = o.position.z > 0.45 && Math.abs(o.position.x) < 0.6 && o.position.y > -2.1 && o.position.y < -0.85;
    o.quaternion.setFromUnitVectors(atas, n.multiplyScalar(0.35).add(v(0, -1, 0)).normalize());
    const panjang = diMuka ? 0 : (Math.abs(o.position.x) > 0.8 ? 0.42 : 0.24) * (0.5 + acak(i + 2));
    o.scale.set(panjang ? 1 : 0, panjang, panjang ? 1 : 0);
    o.updateMatrix();
    bulu.setMatrixAt(i, o.matrix);
    bulu.setColorAt(i, c.fromArray(warna, s * 3).multiplyScalar(1.12));
  }
  grup.add(bulu);

  function bagian(g: THREE.BufferGeometry, w: string, x: number, y: number, z: number, kilap = 0.8) {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: w, roughness: kilap }));
    m.position.set(x, y, z);
    m.castShadow = true;
    grup.add(m);
    return m;
  }
  const bola = (rx: number, ry: number, rz: number) => new THREE.SphereGeometry(1, 28, 20).scale(rx, ry, rz);
  const garis = (titik: THREE.Vector3[], r: number, w: string) =>
    bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 24, r, 8), w, 0, 0, 0);

  // membentuk permukaan halus untuk kepala dari fungsi jarak
  function bentuk(jarak: (p: THREE.Vector3) => number, awal: THREE.Vector3, lebar: number, M: number) {
    const q = v(0, 0, 0), s = lebar / (M - 1);
    const val = new Float32Array(M * M * M);
    const id = (i: number, j: number, k: number) => i + j * M + k * M * M;
    for (let k = 0; k < M; k++)
      for (let j = 0; j < M; j++)
        for (let i = 0; i < M; i++) val[id(i, j, k)] = jarak(q.set(i, j, k).multiplyScalar(s).add(awal));
    const titik: number[] = [], sudut: number[] = [], arah: number[] = [];
    const kotak = new Int32Array(M * M * M).fill(-1);
    for (let k = 0; k < M - 1; k++)
      for (let j = 0; j < M - 1; j++)
        for (let i = 0; i < M - 1; i++) {
          let x = 0, y = 0, z = 0, banyak = 0;
          for (let a = 0; a < 8; a++)
            for (const bit of [1, 2, 4]) {
              if (a & bit) continue;
              const b = a | bit;
              const n0 = val[id(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))];
              const n1 = val[id(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))];
              if (n0 < 0 === n1 < 0) continue;
              const t = n0 / (n0 - n1);
              x += (a & 1) + (bit === 1 ? t : 0);
              y += ((a >> 1) & 1) + (bit === 2 ? t : 0);
              z += (a >> 2) + (bit === 4 ? t : 0);
              banyak++;
            }
          if (!banyak) continue;
          kotak[id(i, j, k)] = titik.length / 3;
          titik.push((i + x / banyak) * s + awal.x, (j + y / banyak) * s + awal.y, (k + z / banyak) * s + awal.z);
        }
    const loncat = [1, M, M * M];
    for (let k = 1; k < M - 1; k++)
      for (let j = 1; j < M - 1; j++)
        for (let i = 1; i < M - 1; i++) {
          const n = id(i, j, k);
          for (let m = 0; m < 3; m++) {
            const dalam = val[n] < 0;
            if (dalam === val[n + loncat[m]] < 0) continue;
            const u = loncat[(m + 1) % 3], w = loncat[(m + 2) % 3];
            const [a, b, c, d] = [kotak[n - u - w], kotak[n - w], kotak[n], kotak[n - u]];
            if (dalam) sudut.push(a, b, c, a, c, d);
            else sudut.push(a, c, b, a, d, c);
          }
        }
    const h = 0.008;
    for (let i = 0; i < titik.length; i += 3) {
      const f = (x: number, y: number, z: number) => jarak(q.set(titik[i] + x, titik[i + 1] + y, titik[i + 2] + z));
      const g = v(f(h, 0, 0) - f(-h, 0, 0), f(0, h, 0) - f(0, -h, 0), f(0, 0, h) - f(0, 0, -h)).normalize();
      arah.push(g.x, g.y, g.z);
    }
    return { titik, sudut, arah };
  }

  const muka = "#4a3a35";
  // kepala: satu permukaan halus (tengkorak, bantalan pipi, moncong, kelopak, hidung, bibir, kerutan)
  const pusat = v(0, -1.42, 0.62);
  const haluskan = THREE.MathUtils.smoothstep;
  const lonjong = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) =>
    (Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * Math.min(rx, ry, rz);
  const lebur = (a: number, b: number, k: number) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  const garisMulut = (x: number) => -0.375 + 0.018 * Math.cos(x * 16) - x * x * 0.4; // bentuk bibir
  const jarakKepala = (p: THREE.Vector3) => {
    const x = Math.abs(p.x), y = p.y, z = p.z; // cermin kiri-kanan
    let d = lonjong(x, y, z, 0, 0.12, -0.1, 0.37, 0.47, 0.4); // tengkorak
    d = lebur(d, lonjong(x, y, z, 0.39, -0.13, -0.02 + (x - 0.39) * 0.25, 0.25, 0.39, 0.11), 0.17); // bantalan pipi
    d = lebur(d, lonjong(x, y, z, 0, -0.29, 0.23, 0.275, 0.22, 0.29), 0.17); // moncong
    d = lebur(d, lonjong(x, y, z, 0, -0.45, 0.2, 0.21, 0.115, 0.23), 0.06); // rahang bawah
    d = lebur(d, lonjong(x, y, z, 0.125, 0.125, 0.26, 0.15, 0.06, 0.09), 0.09); // tonjolan alis
    d = lebur(d, lonjong(x, y, z, 0, -0.05, 0.29, 0.05, 0.16, 0.08), 0.1); // batang hidung
    d = lebur(d, lonjong(x, y, z, 0, -0.64, 0.0, 0.34, 0.23, 0.22), 0.17); // kantong leher
    d = Math.max(d, -lonjong(x, y, z, 0.112, 0.025, 0.39, 0.082, 0.058, 0.085)); // rongga mata
    d = lebur(d, lonjong(x, y, z, 0.047, -0.175, 0.475, 0.05, 0.036, 0.045), 0.04); // cuping hidung
    // lubang hidung miring
    const u = (x - 0.04) * 0.82 - (y + 0.175) * 0.57, w = (x - 0.04) * 0.57 + (y + 0.175) * 0.82;
    d = Math.max(d, -lonjong(u, w, z, 0, 0, 0.525, 0.014, 0.03, 0.055));
    // belahan bibir
    const celah = Math.hypot(y - garisMulut(x), Math.max(x - 0.215, 0)) - 0.009;
    d = Math.max(d, -Math.max(celah, 0.34 - z));
    if (z > 0.1 && Math.abs(d) < 0.05) {
      const r = Math.hypot((x - 0.112) * 0.85, y - 0.025);
      d += 0.0045 * Math.sin(r * 130) * haluskan(r, 0.07, 0.1) * (1 - haluskan(r, 0.14, 0.2)); // kerutan mata
      const bibir = 1 - haluskan(Math.abs(y - garisMulut(x)), 0.02, 0.08);
      d += 0.0025 * Math.sin(x * 140 + Math.sin(y * 40)) * bibir * (1 - haluskan(x, 0.16, 0.24)); // kerutan bibir
      d += 0.0025 * Math.sin(x * 61 + y * 23) * Math.sin(y * 67 - z * 31); // tekstur kulit
    }
    return d;
  };
  const kep = bentuk(jarakKepala, v(-0.9, -0.95, -0.65), 1.8, 120);
  const warnaKepala = new Float32Array(kep.titik.length);
  const campur = (w: THREE.Color, hex: string, kuat: number) => w.lerp(new THREE.Color(hex), THREE.MathUtils.clamp(kuat, 0, 1));
  const dekat = (x: number, y: number, rx: number, ry: number, qx: number, qy: number) =>
    1 - haluskan(Math.hypot((qx - x) / rx, (qy - y) / ry), 0.5, 1.35);
  // noise halus untuk bercak kulit
  const bercak = (x: number, y: number, z: number) =>
    Math.sin(x * 31 + Math.sin(y * 27) * 2) * Math.sin(y * 37 + Math.sin(z * 29) * 2) * Math.sin(z * 33 + Math.sin(x * 23) * 2);
  const rambutKepala: number[] = [];
  for (let i = 0; i < kep.titik.length; i += 3) {
    const x = kep.titik[i], y = kep.titik[i + 1], z = kep.titik[i + 2], ax = Math.abs(x);
    const w = new THREE.Color(muka);
    campur(w, "#241a17", haluskan(ax, 0.36, 0.6)); // bantalan pipi gelap
    if (z > 0.1) {
      campur(w, "#1f1412", dekat(0.112, 0.03, 0.13, 0.1, ax, y) * 0.55); // sekitar mata gelap
      campur(w, "#9c735f", dekat(0.112, 0.092, 0.085, 0.035, ax, y) * 0.75); // kelopak atas terang
      campur(w, "#8a6656", dekat(0.112, -0.055, 0.1, 0.045, ax, y) * 0.6); // kantung mata
      campur(w, "#a37c66", dekat(0, -0.3, 0.27, 0.17, x, y) * 0.85); // moncong
      campur(w, "#6b4a41", dekat(0, -0.185, 0.12, 0.07, x, y) * 0.7); // hidung
      campur(w, "#7b4f47", (1 - haluskan(Math.abs(y - garisMulut(ax)), 0.012, 0.045)) * (1 - haluskan(ax, 0.19, 0.24))); // bibir
      if (Math.abs(y - garisMulut(ax)) < 0.013 && ax < 0.23) campur(w, "#1c0f0d", 0.9);
      const u = (ax - 0.04) * 0.82 - (y + 0.175) * 0.57, t = (ax - 0.04) * 0.57 + (y + 0.175) * 0.82;
      campur(w, "#120a09", 1 - haluskan(Math.hypot(u / 0.017, t / 0.034), 0.8, 1.2));
    }
    campur(w, "#6e4a3e", dekat(0, -0.66, 0.34, 0.2, x, y) * 0.6); // leher
    const tepi = bercak(x * 1.7, y * 1.7, z * 1.7) * 0.05;
    const bulu = Math.max(haluskan(y - ax * 0.12 + tepi, 0.2, 0.42), 1 - haluskan(z + tepi, -0.24, -0.04));
    campur(w, "#7e3511", bulu);
    w.multiplyScalar(1 + bercak(x, y, z) * 0.16 + (acak(i) - 0.5) * 0.14);
    w.toArray(warnaKepala, i);
    if (bulu > 0.45) rambutKepala.push(i / 3);
  }
  const geoKepala = new THREE.BufferGeometry();
  geoKepala.setAttribute("position", new THREE.BufferAttribute(new Float32Array(kep.titik), 3));
  geoKepala.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(kep.arah), 3));
  geoKepala.setAttribute("color", new THREE.BufferAttribute(warnaKepala, 3));
  geoKepala.setIndex(kep.sudut);
  const kepala = new THREE.Mesh(geoKepala, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }));
  kepala.position.copy(pusat);
  kepala.castShadow = true;
  grup.add(kepala);

  // mata dalam rongga: bola mata cokelat gelap dengan kelopak berbentuk almond
  for (const s of [-1, 1]) {
    const x = s * 0.112, y = pusat.y + 0.025, z = pusat.z + 0.288;
    bagian(bola(0.058, 0.052, 0.046), "#2b160b", x, y, z, 0.15);
    bagian(bola(0.03, 0.03, 0.008), "#4a240d", x, y, z + 0.044, 0.1);
    bagian(bola(0.015, 0.015, 0.005), "#060302", x, y, z + 0.051, 0.05);
    bagian(bola(0.006, 0.006, 0.003), "#f4eee6", x - 0.011, y + 0.01, z + 0.057, 0.05);
    const kelopak = (tinggi: number, r: number, w: string) => {
      const titik: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 4 - 1, lengkung = 1 - t * t;
        titik.push(v(x + t * 0.068, y + tinggi * lengkung - t * s * 0.004, z + 0.02 + 0.035 * lengkung));
      }
      garis(titik, r, w);
    };
    kelopak(0.028, 0.013, "#4a352d");
    kelopak(0.047, 0.008, "#684c40"); // lipatan atas
    kelopak(-0.028, 0.009, "#584036");
  }

  // rambut kepala, alis tipis, dan janggut
  const sehelai = new THREE.ConeGeometry(0.005, 1, 3).translate(0, 0.5, 0);
  const n3 = v(0, 0, 0);
  // semua helai dijadikan satu InstancedMesh supaya tetap ringan
  const rambut = new THREE.InstancedMesh(sehelai, new THREE.MeshStandardMaterial({ roughness: 0.8 }), 1600);
  const helaian = new THREE.Object3D(), warnaHelai = new THREE.Color();
  let terpakai = 0;
  function tanam(dari: THREE.Vector3, ke: THREE.Vector3, panjang: number, w: string) {
    helaian.position.copy(dari);
    helaian.quaternion.setFromUnitVectors(v(0, 1, 0), ke.normalize());
    helaian.scale.set(1, panjang, 1);
    helaian.updateMatrix();
    rambut.setMatrixAt(terpakai, helaian.matrix);
    rambut.setColorAt(terpakai++, warnaHelai.set(w));
  }
  const oranye = ["#8c3c12", "#a54c18", "#b8601f", "#6f2c0c"];
  for (let i = 0; i < 900 && rambutKepala.length; i++) {
    const t = rambutKepala[Math.floor(acak(i + 40) * rambutKepala.length)] * 3;
    n3.fromArray(kep.arah, t);
    const arahRambut = n3.clone().multiplyScalar(0.55).add(v((acak(i + 42) - 0.5) * 0.7, -0.45, -0.55));
    tanam(v(0, 0, 0).fromArray(kep.titik, t).add(pusat), arahRambut, 0.06 + acak(i + 41) * 0.13, oranye[i % 4]);
  }
  for (let i = 0; i < 260; i++) { // janggut
    const x = (acak(i + 60) + acak(i + 65) - 1) * 0.24, tengah = 1 - Math.abs(x) * 3.5;
    tanam(v(x, pusat.y - 0.47 - acak(i + 61) * 0.11 + x * x, pusat.z + 0.34 - x * x * 1.5), v(x * 0.5 + (acak(i + 64) - 0.5) * 0.6, -1, 0.15),
      0.03 + tengah * acak(i + 62) * 0.19, ["#6f2c0c", "#8c3c12", "#a54c18"][i % 3]);
  }
  // bulu halus di tepi pipi supaya garis luarnya tidak terlalu mulus
  for (let i = 0, ada = 0; i < 6000 && ada < 420; i++) {
    const t = Math.floor(acak(i + 500) * (kep.titik.length / 3)) * 3;
    const [x, y, z] = [kep.titik[t], kep.titik[t + 1], kep.titik[t + 2]];
    if (Math.abs(x) < 0.45 || z > 0.06 || y > 0.3) continue;
    n3.fromArray(kep.arah, t);
    tanam(v(x, y, z).add(pusat), n3.clone().multiplyScalar(0.5).add(v(0, -0.8, -0.25)), 0.07 + acak(i + 501) * 0.1, oranye[3 - (i % 2) * 3]);
    ada++;
  }
  rambut.count = terpakai;
  grup.add(rambut);

  // tangan menggenggam dahan dan telapak kaki
  for (const x of [-1.4, 2]) {
    bagian(bola(0.19, 0.2, 0.17), muka, x, -0.1, 0.12);
    for (let j = -1.5; j <= 1.5; j++) {
      const jari = bagian(new THREE.TorusGeometry(0.27, 0.058, 8, 20, Math.PI * 1.15), muka, x + j * 0.12, 0.02, 0);
      jari.rotation.y = -Math.PI / 2;
    }
  }
  for (const [x, y, z] of [[-1.05, -4.32, 0.52], [1.45, -3.92, 0.78]]) {
    bagian(bola(0.18, 0.22, 0.15), muka, x, y, z);
    for (let j = -1.5; j <= 1.5; j++)
      garis([v(x + j * 0.08, y - 0.08, z + 0.08), v(x + j * 0.11, y - 0.3, z + 0.13), v(x + j * 0.11, y - 0.38, z + 0.02)], 0.042, muka);
  }
  return grup;
}