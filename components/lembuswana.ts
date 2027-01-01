import * as THREE from "three";

type Titik = [number, number, number];

// Patung Lembuswana, menghadap sumbu +x, kaki di y = 0
export function buatLembuswana() {
  const grup = new THREE.Group();
  const emas = new THREE.MeshStandardMaterial({ color: "#d9bd6a", metalness: 0.65, roughness: 0.38, emissive: "#2e2408" });
  const gelap = new THREE.MeshStandardMaterial({ color: "#3a2a08", roughness: 0.6 });

  function pasang(g: THREE.BufferGeometry, x = 0, y = 0, z = 0, m = emas) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.castShadow = b.receiveShadow = true;
    grup.add(b);
    return b;
  }
  const bulat = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, m = emas) => {
    const b = pasang(new THREE.SphereGeometry(1, 18, 14), x, y, z, m);
    b.scale.set(rx, ry, rz);
    return b;
  };
  // tabung melengkung yang mengecil dari radius r0 ke r1
  function lengkung(titik: Titik[], r0: number, r1: number) {
    const kurva = new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(kurva, 32, 1, 10);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i <= 32; i++) {
      const pusat = kurva.getPointAt(i / 32);
      const r = r0 + (r1 - r0) * (i / 32);
      for (let j = 0; j <= 10; j++) {
        const n = i * 11 + j;
        v.fromBufferAttribute(p, n).sub(pusat).multiplyScalar(r).add(pusat);
        p.setXYZ(n, v.x, v.y, v.z);
      }
    }
    pasang(g);
    bulat(...titik[0], r0);
    bulat(...titik[titik.length - 1], r1);
  }

  // badan, dada, pinggul, leher
  bulat(0, 0.95, 0, 0.75, 0.37, 0.33);
  bulat(0.45, 1.05, 0, 0.38, 0.42, 0.33);
  bulat(-0.55, 1, 0, 0.36, 0.38, 0.31);
  lengkung([[0.45, 1.15, 0], [0.66, 1.4, 0], [0.75, 1.68, 0]], 0.26, 0.17);
  // bulu leher
  for (let i = 0; i < 18; i++) {
    const a = (i % 6) / 5 - 0.5;
    const baris = Math.floor(i / 6);
    const bulu = pasang(new THREE.ConeGeometry(0.06, 0.22, 6), 0.73 + baris * 0.03 - Math.abs(a) * 0.12, 1.5 - baris * 0.14, a * 0.44);
    bulu.rotation.z = Math.PI - 0.35;
  }

  // kepala dan mulut terbuka
  bulat(0.8, 1.74, 0, 0.25, 0.23, 0.22);
  lengkung([[0.9, 1.74, 0], [1.12, 1.72, 0], [1.32, 1.74, 0]], 0.15, 0.075);
  lengkung([[0.84, 1.57, 0], [1.02, 1.47, 0], [1.2, 1.48, 0]], 0.09, 0.045);
  // belalai menggulung
  lengkung([[1.3, 1.75, 0], [1.5, 1.65, 0], [1.47, 1.35, 0], [1.45, 1.08, 0], [1.6, 0.94, 0], [1.74, 1.06, 0], [1.66, 1.18, 0], [1.58, 1.1, 0]], 0.075, 0.025);

  for (const s of [-1, 1]) {
    // gigi, mata, gading, tanduk, telinga
    for (let i = 0; i < 4; i++) {
      pasang(new THREE.ConeGeometry(0.018, 0.075, 6), 0.98 + i * 0.07, 1.61, s * 0.06).rotation.z = Math.PI;
    }
    bulat(0.93, 1.82, s * 0.18, 0.065);
    bulat(0.955, 1.825, s * 0.235, 0.028, 0.028, 0.02, gelap);
    lengkung([[1.12, 1.68, s * 0.1], [1.34, 1.74, s * 0.16], [1.48, 2.02, s * 0.18]], 0.045, 0.006);
    lengkung([[0.72, 1.9, s * 0.16], [0.52, 1.98, s * 0.22], [0.4, 2.14, s * 0.24]], 0.07, 0.008);
    bulat(0.66, 1.76, s * 0.25, 0.13, 0.07, 0.04).rotation.z = -0.4;

    // sayap: rangka depan dan dua lapis bulu
    const z = s * 0.36;
    lengkung([[0.4, 1.15, z], [0.28, 1.6, z], [-0.25, 1.95, z], [-0.92, 2.32, z]], 0.07, 0.02);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const dari = new THREE.Vector2(0.36 - t * 0.5, 1.45 - t * 0.42);
      const ke = new THREE.Vector2(-0.92 + t * 0.47, 2.32 - t * 1.05);
      const arah = ke.clone().sub(dari);
      const tengah = dari.clone().add(ke).multiplyScalar(0.5);
      bulat(tengah.x, tengah.y, z + s * i * 0.004, arah.length() / 2, 0.065, 0.025).rotation.z = arah.angle();
      bulat(dari.x + arah.x * 0.25, dari.y + arah.y * 0.25, z + s * 0.045, arah.length() / 4, 0.05, 0.025).rotation.z = arah.angle();
    }

    // sisik di sisi badan
    for (let baris = 0; baris < 4; baris++)
      for (let i = 0; i < 8; i++) {
        const x = -0.42 + i * 0.12 + (baris % 2) * 0.06;
        const y = 0.72 + baris * 0.11;
        const sisa = 1 - (x / 0.75) ** 2 - ((y - 0.95) / 0.37) ** 2;
        if (sisa <= 0.05) continue;
        pasang(new THREE.TorusGeometry(0.055, 0.012, 6, 10, Math.PI), x, y, s * 0.33 * Math.sqrt(sisa)).rotation.z = Math.PI;
      }

    // kaki depan dan belakang
    lengkung([[0.48, 0.95, s * 0.22], [0.6, 0.5, s * 0.25], [0.53, 0.07, s * 0.25]], 0.13, 0.065);
    bulat(-0.55, 0.9, s * 0.23, 0.24, 0.3, 0.13);
    lengkung([[-0.5, 0.8, s * 0.24], [-0.42, 0.55, s * 0.25], [-0.72, 0.3, s * 0.25], [-0.62, 0.07, s * 0.25]], 0.11, 0.055);
    // cakar dan taji
    for (const x of [0.53, -0.62]) {
      for (const d of [-0.09, 0, 0.09]) {
        lengkung([[x, 0.07, s * 0.25], [x + 0.13, 0.07, s * 0.25 + d], [x + 0.24, 0.015, s * 0.25 + d * 1.3]], 0.045, 0.006);
      }
      lengkung([[x, 0.17, s * 0.25], [x + 0.16, 0.2, s * 0.25], [x + 0.25, 0.3, s * 0.25]], 0.035, 0.005);
    }
  }

  // mahkota
  pasang(new THREE.CylinderGeometry(0.12, 0.155, 0.22, 16), 0.78, 2.03, 0);
  for (const y of [1.95, 2.14]) pasang(new THREE.TorusGeometry(y > 2 ? 0.12 : 0.155, 0.022, 8, 20), 0.78, y, 0).rotation.x = Math.PI / 2;
  bulat(0.78, 2.19, 0, 0.1, 0.06, 0.1);
  bulat(0.78, 2.28, 0, 0.045);

  // ekor panjang menjuntai sampai alas
  lengkung([[-0.82, 1.12, 0], [-1.02, 1.34, 0], [-1.16, 1.22, 0], [-1.17, 0.7, 0], [-1.15, 0.05, 0]], 0.075, 0.04);
  for (const y of [0.1, 0.18]) pasang(new THREE.TorusGeometry(0.075, 0.025, 8, 14), -1.15, y, 0).rotation.x = Math.PI / 2;

  return grup;
}