import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// lantai(x, z, ySekarang) mengembalikan tinggi pijakan, atau null kalau tidak bisa dilewati
type Lantai = (x: number, z: number, y: number) => number | null;

export function buatPemain(scene: THREE.Scene, camera: THREE.Camera, kontrol: OrbitControls, lantai: Lantai, awal: [number, number, number], jenis: string = "cewek") {
  const grup = new THREE.Group();
  grup.position.set(...awal);
  grup.rotation.y = Math.PI;
  scene.add(grup);

  function bagian(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = grup) {
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna }));
    m.position.set(x, y, z);
    m.castShadow = true;
    induk.add(m);
    return m;
  }
  const kapsul = (r: number, t: number) => new THREE.CapsuleGeometry(r, t, 4, 10);
  const sendi = (x: number, y: number) => {
    const s = new THREE.Group();
    s.position.set(x, y, 0);
    grup.add(s);
    return s;
  };
  const cewek = jenis === "cewek";
  const kulit = "#e8b489", hitam = "#151a2b", rambut = "#2a1a16", kuning = "#facc15", merah = "#dc2626", putih = "#ffffff";
  const bola = (r: number) => new THREE.SphereGeometry(r, 20, 14);
  const tabung = (a: number, b: number, t: number) => new THREE.CylinderGeometry(a, b, t, 24);
  // gelombang kuning melingkar, seperti motif di baju karakter
  function motif(jari: number, y: number) {
    const titik = Array.from({ length: 72 }, (_, i) => {
      const s = (i / 72) * Math.PI * 2;
      return new THREE.Vector3(Math.sin(s) * jari, y + Math.sin(s * 10) * 0.035, Math.cos(s) * jari);
    });
    bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik, true), 144, 0.02, 6, true), kuning, 0, 0, 0);
  }

  // kaki dan tangan berporos di pinggul dan bahu supaya bisa diayun
  const kaki = [-1, 1].map((s) => {
    const p = sendi(s * 0.14, 0.7);
    bagian(kapsul(0.09, 0.45), kulit, 0, -0.33, 0, p);
    bagian(bola(0.11), kulit, 0, -0.63, 0.04, p).scale.set(1, 0.6, 1.4);
    if (!cewek) {
      bagian(tabung(0.13, 0.12, 0.38), hitam, 0, -0.16, 0, p);
      bagian(new THREE.TorusGeometry(0.07, 0.018, 6, 14, Math.PI), kuning, 0, -0.27, 0.125, p);
    }
    return p;
  });
  const tangan = [-1, 1].map((s) => {
    const p = sendi(s * 0.33, 1.26);
    bagian(kapsul(0.075, 0.42), kulit, s * 0.07, -0.25, 0, p).rotation.z = s * 0.28;
    bagian(bola(0.09), kulit, s * 0.15, -0.53, 0, p);
    return p;
  });

  // badan: gaun untuk cewek, rompi untuk cowok
  if (cewek) {
    bagian(tabung(0.25, 0.46, 0.75), hitam, 0, 0.78, 0);
    motif(0.425, 0.53);
  } else bagian(tabung(0.3, 0.3, 0.3), hitam, 0, 0.73, 0);
  bagian(tabung(0.27, 0.27, 0.45), hitam, 0, 1.13, 0);
  bagian(tabung(cewek ? 0.3 : 0.315, cewek ? 0.31 : 0.315, 0.12), merah, 0, 0.9, 0);
  // kalung kuning bentuk V dan liontin merah
  for (const s of [-1, 1]) bagian(new THREE.BoxGeometry(0.055, 0.27, 0.03), kuning, s * 0.085, 1.24, 0.275).rotation.z = s * 0.75;
  bagian(bola(0.08), putih, 0, 1.13, 0.275).scale.set(0.8, 1.2, 0.4);
  bagian(bola(0.05), merah, 0, 1.13, 0.305).scale.set(0.8, 1.2, 0.4);

  // kepala dan wajah
  bagian(bola(0.38), kulit, 0, 1.7, 0);
  for (const s of [-1, 1]) {
    bagian(bola(0.042), rambut, s * 0.13, 1.71, 0.36);
    bagian(bola(0.055), "#ef8f7a", s * 0.23, 1.6, 0.31).scale.z = 0.25;
  }
  bagian(new THREE.TorusGeometry(0.11, 0.02, 8, 18, Math.PI), "#7c2d12", 0, 1.6, 0.34).rotation.z = Math.PI;
  bagian(new THREE.SphereGeometry(0.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.34), rambut, 0, 1.71, -0.015);
  bagian(new THREE.SphereGeometry(0.395, 24, 14, Math.PI, Math.PI, 0, Math.PI * (cewek ? 0.68 : 0.55)), rambut, 0, 1.71, -0.02);
  if (cewek) {
    bagian(kapsul(0.3, 0.45), rambut, 0, 1.42, -0.2).scale.z = 0.45;
    for (const s of [-1, 1]) bagian(kapsul(0.09, 0.45), rambut, s * 0.34, 1.48, -0.04);
  }
  // ikat kepala kuning bertitik merah dan tiga bulu enggang
  bagian(new THREE.CylinderGeometry(0.385, 0.39, 0.11, 28, 1, true), kuning, 0, 1.91, -0.015);
  for (let i = -2; i <= 2; i++) bagian(bola(0.028), merah, Math.sin(i * 0.32) * 0.39, 1.91, Math.cos(i * 0.32) * 0.39 - 0.015);
  for (const s of [-1, 0, 1]) {
    const x = s * 0.2, y = 2.2 - Math.abs(s) * 0.05;
    bagian(kapsul(0.065, 0.3), putih, x, y, 0, grup).rotation.z = -s * 0.35;
    bagian(bola(0.075), hitam, x + s * 0.075, y + 0.2, 0);
  }

  const ditekan = new Set<string>();
  const dipakai = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "ShiftLeft", "ShiftRight"];
  let aktif = false, langkah = 0;
  const turun = (e: KeyboardEvent) => {
    if (!aktif || !dipakai.includes(e.code)) return;
    e.preventDefault();
    ditekan.add(e.code);
  };
  const naik = (e: KeyboardEvent) => ditekan.delete(e.code);
  const lepas = () => ditekan.clear();
  window.addEventListener("keydown", turun);
  window.addEventListener("keyup", naik);
  window.addEventListener("blur", lepas);

  const maju = new THREE.Vector3(), samping = new THREE.Vector3(), gerak = new THREE.Vector3(), lama = new THREE.Vector3();
  const ada = (...k: string[]) => (k.some((x) => ditekan.has(x)) ? 1 : 0);

  return {
    mulai() {
      aktif = true;
      const p = grup.position;
      kontrol.target.set(p.x, p.y + 1.6, p.z);
      camera.position.set(p.x, p.y + 4, p.z + 7);
    },
    berhenti() { aktif = false; lepas(); },
    tekan(kode: string, on: boolean) { if (on) ditekan.add(kode); else ditekan.delete(kode); },
    update(dt: number) {
      camera.getWorldDirection(maju).setY(0).normalize();
      samping.set(-maju.z, 0, maju.x);
      gerak.set(0, 0, 0)
        .addScaledVector(maju, ada("KeyW", "ArrowUp") - ada("KeyS", "ArrowDown"))
        .addScaledVector(samping, ada("KeyD", "ArrowRight") - ada("KeyA", "ArrowLeft"));
      const jalan = aktif && gerak.lengthSq() > 0;
      const lari = ada("ShiftLeft", "ShiftRight") === 1;
      if (jalan) {
        gerak.normalize().multiplyScalar((lari ? 9 : 4.5) * dt);
        lama.copy(grup.position);
        const p = grup.position;
        // sumbu x dan z dicek terpisah supaya karakter bisa menyusur pinggiran
        for (const [dx, dz] of [[gerak.x, 0], [0, gerak.z]]) {
          const y = lantai(p.x + dx, p.z + dz, p.y);
          if (y !== null && Math.abs(y - p.y) < 0.45) p.set(p.x + dx, y, p.z + dz);
        }
        const selisih = Math.atan2(gerak.x, gerak.z) - grup.rotation.y;
        grup.rotation.y += Math.atan2(Math.sin(selisih), Math.cos(selisih)) * Math.min(1, dt * 12);
        lama.subVectors(p, lama);
        camera.position.add(lama);
        kontrol.target.add(lama);
        langkah += dt * (lari ? 13 : 8);
      }
      const ayun = jalan ? Math.sin(langkah) * (lari ? 0.9 : 0.6) : 0;
      kaki.forEach((k, i) => { k.rotation.x = i ? -ayun : ayun; });
      tangan.forEach((t, i) => { t.rotation.x = i ? ayun : -ayun; });
    },
    lepasKontrol() {
      window.removeEventListener("keydown", turun);
      window.removeEventListener("keyup", naik);
      window.removeEventListener("blur", lepas);
    },
  };
}