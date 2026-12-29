import * as THREE from "three";
import { buatManusia } from "./manusia";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// lantai(x, z, ySekarang) mengembalikan tinggi pijakan, atau null kalau tidak bisa dilewati
type Lantai = (x: number, z: number, y: number) => number | null;

export function buatPemain(scene: THREE.Scene, camera: THREE.Camera, kontrol: OrbitControls, lantai: Lantai, awal: [number, number, number], jenis: string = "cewek") {
  const grup = new THREE.Group();
  grup.position.set(...awal);
  grup.rotation.y = Math.PI;
  scene.add(grup);

  const tubuh = buatManusia(jenis === "cewek");
  grup.add(tubuh.grup);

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
      tubuh.paha.forEach((k, i) => { k.rotation.x = i ? -ayun : ayun; });
      tubuh.lutut.forEach((k, i) => { k.rotation.x = jalan ? Math.max(0, Math.sin(langkah + (i ? 0 : Math.PI) + 1.6)) * 1.1 : 0; });
      tubuh.bahu.forEach((t, i) => { t.rotation.x = (i ? ayun : -ayun) * 0.8; });
      tubuh.siku.forEach((t) => { t.rotation.x = jalan ? -0.45 : -0.1; });
    },
    lepasKontrol() {
      window.removeEventListener("keydown", turun);
      window.removeEventListener("keyup", naik);
      window.removeEventListener("blur", lepas);
    },
  };
}