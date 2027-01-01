import * as THREE from "three";
import { buatManusia } from "./manusia";

// warga dan wisatawan di Derawan. tinggi(x, z) = tinggi tanah pulau
export function buatWargaDerawan(scene: THREE.Scene, tinggi: (x: number, z: number) => number) {
  const DEK = 2.07; // tinggi lantai dermaga
  const gerak: ((t: number) => void)[] = [];
  const halang: [number, number, number][] = []; // [x, z, radius] supaya pemain tidak menembus
  const baju = ["#c0392b", "#2980b9", "#f08a24", "#27ae60", "#e9e2d0", "#8e44ad"];
  const celana = ["#2b2f3a", "#8a6a42", "#34445c", "#4b5a3a"];

  function benda(induk: THREE.Object3D, g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number) {
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    induk.add(m);
    return m;
  }
  // batang lurus dari titik a ke titik b
  function batang(induk: THREE.Object3D, a: number[], b: number[], r: number, warna: string) {
    const awal = new THREE.Vector3().fromArray(a), arah = new THREE.Vector3().fromArray(b).sub(awal);
    const m = benda(induk, new THREE.CylinderGeometry(r, r, arah.length(), 6), warna, 0, 0, 0);
    m.position.copy(awal).addScaledVector(arah, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
    return m;
  }
  function orang(i: number, x: number, y: number, z: number, hadap: number, induk: THREE.Object3D = scene) {
    const cewek = i % 2 === 1;
    const m = buatManusia(cewek, false, {
      baju: baju[i % 6], celana: celana[i % 4], gaya: !cewek ? "jambul" : i % 4 === 1 ? "bob" : "poni",
    });
    m.grup.position.set(x, y, z);
    m.grup.rotation.y = hadap;
    induk.add(m.grup);
    return m;
  }
  type Orang = ReturnType<typeof orang>;
  function lengan(m: Orang, k: number, bahu: number, siku: number) {
    m.bahu[k].rotation.x = bahu;
    m.siku[k].rotation.x = siku;
  }
  function langkah(m: Orang, t: number, besar: number) {
    for (let k = 0; k < 2; k++) {
      const a = Math.sin(t + k * Math.PI) * besar;
      m.paha[k].rotation.x = a;
      m.lutut[k].rotation.x = Math.max(0, -a);
    }
  }

  // ---------- pemancing ----------
  function pemancing(i: number, x: number, z: number, hadap: number, duduk: boolean) {
    const m = orang(i, x, duduk ? DEK - 0.86 : DEK, z, hadap);
    if (duduk) // duduk di ujung dermaga, kaki menjuntai
      for (let k = 0; k < 2; k++) {
        m.paha[k].rotation.x = -Math.PI / 2;
        m.lutut[k].rotation.x = Math.PI / 2;
      }
    for (let k = 0; k < 2; k++) lengan(m, k, -0.9, -0.5);
    const joran = new THREE.Group();
    joran.position.set(0, 1.18, 0.5);
    m.grup.add(joran);
    batang(joran, [0, -0.1, -0.2], [0, 1, 1.9], 0.025, "#6b4a2b");
    // senar dan pelampung diletakkan di dunia supaya tetap tegak ke air
    const ujung = new THREE.Vector3(0, 2.18, 2.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), hadap).add(m.grup.position);
    const senar = benda(scene, new THREE.CylinderGeometry(0.008, 0.008, 1, 4), "#e8e8e8", ujung.x, ujung.y / 2, ujung.z);
    const pelampung = benda(scene, new THREE.SphereGeometry(0.12, 10, 8), "#e0352b", ujung.x, 0, ujung.z);
    halang.push([x, z, 0.5]);
    gerak.push((t) => {
      const tarik = Math.max(0, Math.sin(t * 0.7 + i * 2) - 0.85) * 4; // sesekali joran disentak
      joran.rotation.x = -tarik * 0.3;
      const y = ujung.y + tarik * 0.5;
      pelampung.position.y = 0.02 + Math.sin(t * 3 + i) * 0.05 + tarik * 0.4;
      senar.scale.y = y - pelampung.position.y;
      senar.position.y = (y + pelampung.position.y) / 2;
    });
  }
  pemancing(0, 6.5, 44.4, 0, false);
  pemancing(3, 10.5, 44.4, 0, false);
  pemancing(2, -1.1, 81.7, 0, true);
  pemancing(5, 1.1, 81.7, 0, true);
  for (const x of [7.5, 11.5]) { // ember ikan
    benda(scene, new THREE.CylinderGeometry(0.28, 0.22, 0.45, 12, 1, true), "#2b6c9c", x, DEK + 0.23, 44.2);
    for (let j = 0; j < 3; j++) benda(scene, new THREE.ConeGeometry(0.07, 0.4, 6), "#c9ccd1", x - 0.08 + j * 0.08, DEK + 0.4, 44.2).rotation.z = (j - 1) * 0.4;
  }

  // ---------- ngobrol di gazebo ----------
  [0, 2.1, 4.2].forEach((a, i) => {
    const x = -3.4 + Math.sin(a) * 1.2, z = 55 + Math.cos(a) * 1.2;
    const m = orang(i + 1, x, DEK - 0.6, z, a + Math.PI);
    for (let k = 0; k < 2; k++) {
      m.paha[k].rotation.x = -2.05;
      m.lutut[k].rotation.x = 1.95;
      lengan(m, k, -0.5, -0.9);
    }
    benda(scene, new THREE.CylinderGeometry(0.25, 0.28, 0.26, 12), "#7a5533", x, DEK + 0.13, z);
    halang.push([x, z, 0.55]);
    gerak.push((t) => { // bergantian bercerita dengan tangan
      const bicara = Math.max(0, Math.sin(t * 0.8 - i * 2.1));
      lengan(m, 1, -0.5 - bicara * (0.6 + Math.sin(t * 5) * 0.2), -0.9);
    });
  });
  benda(scene, new THREE.SphereGeometry(0.22, 12, 10), "#5f9a2e", -3.4, DEK + 0.2, 55); // kelapa muda

  // ---------- wisatawan memotret ----------
  {
    const m = orang(4, 1.55, DEK, 18, -Math.PI / 2);
    for (let k = 0; k < 2; k++) {
      lengan(m, k, -1.2, -1.75);
      m.bahu[k].rotation.z = (k ? -1 : 1) * 0.1;
    }
    benda(m.grup, new THREE.BoxGeometry(0.28, 0.18, 0.1), "#1c1c1e", 0, 1.68, 0.29);
    benda(m.grup, new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), "#555b64", 0, 1.68, 0.37).rotation.x = Math.PI / 2;
    halang.push([1.55, 18, 0.5]);
    gerak.push((t) => (m.grup.rotation.y = -Math.PI / 2 + Math.sin(t * 0.35) * 0.5));
  }

  // ---------- jalan-jalan di dermaga dan pantai ----------
  [{ x: -1.1, z: 12, jauh: 20, dek: true }, { x: 0.6, z: 66, jauh: 12, dek: true }, { x: 19, z: -26, jauh: 5, dek: false }].forEach((r, i) => {
    const m = orang(i + 2, r.x, DEK, r.z, 0);
    gerak.push((t) => {
      const a = t * (1.2 / r.jauh) + i * 2, z = r.z + Math.sin(a) * r.jauh;
      m.grup.position.set(r.x, r.dek ? DEK : tinggi(r.x, z), z);
      m.grup.rotation.y = Math.cos(a) >= 0 ? 0 : Math.PI;
      const laju = Math.min(Math.abs(Math.cos(a)) * 4, 1);
      langkah(m, t * 5 + i, 0.4 * laju);
      for (let k = 0; k < 2; k++) m.bahu[k].rotation.x = -m.paha[k].rotation.x * 0.7;
    });
  });

  // ---------- lempar bola di pantai ----------
  {
    const a = new THREE.Vector3(17.5, 0, -15), b = new THREE.Vector3(21, 0, -21);
    a.y = tinggi(a.x, a.z);
    b.y = tinggi(b.x, b.z);
    const arah = Math.atan2(b.x - a.x, b.z - a.z);
    const pemain = [orang(0, a.x, a.y, a.z, arah), orang(1, b.x, b.y, b.z, arah + Math.PI)];
    const bola = benda(scene, new THREE.SphereGeometry(0.25, 16, 12), "#f2c230", 0, 0, 0);
    halang.push([a.x, a.z, 0.6], [b.x, b.z, 0.6]);
    gerak.push((t) => {
      const u = (t * 0.6) % 2, p = u < 1 ? u : 2 - u; // bolak-balik a ke b
      bola.position.lerpVectors(a, b, 0.08 + p * 0.84);
      bola.position.y += 1.6 + Math.sin(p * Math.PI) * 2;
      pemain.forEach((m, k) => {
        const dekat = Math.max(0, 1 - Math.abs(p - k) * 3);
        for (let j = 0; j < 2; j++) lengan(m, j, -0.8 - dekat * 1.6, -0.6 + dekat * 0.4);
        m.grup.position.y = (k ? b.y : a.y) + dekat * 0.12;
      });
    });
  }

  // ---------- membuat istana pasir ----------
  {
    const x = -19, z = -12, y = tinggi(x, z);
    benda(scene, new THREE.CylinderGeometry(0.6, 0.8, 0.35, 16), "#d9bd84", x, y + 0.17, z);
    for (const [dx, dz] of [[0, 0], [-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) {
      benda(scene, new THREE.CylinderGeometry(0.13, 0.16, dx ? 0.35 : 0.6, 10), "#d9bd84", x + dx, y + (dx ? 0.5 : 0.62), z + dz);
      benda(scene, new THREE.ConeGeometry(0.17, 0.24, 10), "#c9a86b", x + dx, y + (dx ? 0.79 : 1.04), z + dz);
    }
        [-1, 1].forEach((s, i) => { // duduk bersila di kiri dan kanan istana
      const px = x + s * 1.35;
      // pinggul diturunkan sampai menempel pasir
      const m = orang(i + 3, px, tinggi(px, z) - 0.84, z, (-s * Math.PI) / 2);
      const bawah = new THREE.Vector3(0, -1, 0);
      for (let k = 0; k < 2; k++) {
        const sisi = k ? 1 : -1;
        // paha membuka ke depan-samping
        const arahPaha = new THREE.Vector3(sisi * 0.72, -0.1, 0.69).normalize();
        m.paha[k].quaternion.setFromUnitVectors(bawah, arahPaha);
        // betis dilipat ke tengah, satu kaki sedikit di atas kaki lainnya
        const arahBetis = new THREE.Vector3(-sisi * 0.96, k ? 0.12 : 0, -0.29).normalize();
        arahBetis.applyQuaternion(m.paha[k].quaternion.clone().invert());
        m.lutut[k].quaternion.setFromUnitVectors(bawah, arahBetis);
      }
      halang.push([px, z, 0.6]);
      gerak.push((t) => {
        for (let k = 0; k < 2; k++) lengan(m, k, -0.9 - Math.sin(t * 3 + i * 2 + k * 3) * 0.3, -0.5);
      });
    });
    halang.push([x, z, 0.8]);
  }

  // ---------- mendayung sampan ----------
  {
    const sampan = new THREE.Group();
    scene.add(sampan);
    benda(sampan, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#8a5a32", 0, 0.55, 0).scale.set(0.8, 0.8, 2.4);
    benda(sampan, new THREE.BoxGeometry(1.3, 0.08, 0.4), "#6b4a2b", 0, 0.5, 0);
    const m = orang(2, 0, -0.35, 0, 0, sampan);
    for (let k = 0; k < 2; k++) {
      m.paha[k].rotation.x = -Math.PI / 2;
      m.lutut[k].rotation.x = 0.3;
    }
    const dayung = new THREE.Group();
    dayung.position.set(0, 0.8, 0.4);
    sampan.add(dayung);
    batang(dayung, [-1.5, 0, 0], [1.5, 0, 0], 0.03, "#c9a56b");
    for (const s of [-1, 1]) benda(dayung, new THREE.BoxGeometry(0.45, 0.04, 0.22), "#c9a56b", s * 1.6, 0, 0);
    gerak.push((t) => {
      const a = t * 0.09;
      sampan.position.set(-9 + Math.cos(a) * 4, Math.sin(t * 1.4) * 0.06, 28 + Math.sin(a) * 9);
      sampan.rotation.y = Math.atan2(-Math.sin(a) * 4, Math.cos(a) * 9);
      const k = Math.sin(t * 2.4);
      dayung.rotation.set(0, Math.cos(t * 2.4) * 0.35, k * 0.35);
      for (let j = 0; j < 2; j++) lengan(m, j, -0.6 - k * (j ? 0.25 : -0.25), -0.8);
    });
  }

    // ---------- snorkeling ----------
  [[-10, 45], [9, 62], [10, 30]].forEach(([cx, cz], i) => {
    const perenang = new THREE.Group();
    scene.add(perenang);
    const m = orang(i + 1, 0, -0.06, -1, 0, perenang);
    m.grup.rotation.x = Math.PI / 2; // tengkurap, kepala di depan, muka ke air
    benda(m.grup, new THREE.BoxGeometry(0.2, 0.08, 0.05), "#3fb7d9", 0, 1.755, 0.135);
    batang(m.grup, [0.14, 1.68, 0.09], [0.16, 1.86, -0.32], 0.022, "#f2c230"); // snorkel mencuat ke atas
    gerak.push((t) => {
      const a = t * 0.22 + i * 2.2;
      perenang.position.set(cx + Math.cos(a) * 2.5, Math.sin(t * 1.8 + i) * 0.04, cz + Math.sin(a) * 2.5);
      perenang.rotation.y = -a;
      for (let k = 0; k < 2; k++) {
        // tangan gaya bebas, bergantian kiri dan kanan
        const kayuh = t * 3 + k * Math.PI;
        lengan(m, k, kayuh, -0.2 - Math.max(0, Math.sin(kayuh)) * 0.9);
        // kaki menendang kecil dan cepat
        const tendang = Math.sin(t * 8 + k * Math.PI);
        m.paha[k].rotation.x = tendang * 0.3;
        m.lutut[k].rotation.x = 0.15 + Math.max(0, tendang) * 0.25;
      }
    });
  });

  return { halang, update(t: number) { gerak.forEach((f) => f(t)); } };
}