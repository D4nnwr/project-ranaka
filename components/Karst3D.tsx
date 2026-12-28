"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";

export default function Karst3D() {
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 110, 420); // sama dengan warna horizon langit
    const camera = new THREE.PerspectiveCamera(55, 1, 1, 1200);
    camera.position.set(34, 34, 78);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.set(-8, 12, -5);
    kontrol.enablePan = false;
    kontrol.minDistance = 35;
    kontrol.maxDistance = 150;
    kontrol.maxPolarAngle = Math.PI / 2.15;

    scene.add(new THREE.HemisphereLight("#e8f4ff", "#1f3d24", 1.4));
    const matahari = new THREE.DirectionalLight("#ffe6a3", 2.4); // cahaya sore dari samping
    matahari.position.set(70, 32, 30);
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

    // puncak-puncak runcing sepanjang punggung bukit
    const puncak = Array.from({ length: 190 }, (_, i) => {
      const z = -150 + acak(i) * 220;
      const x = -28 + (acak(i + 500) - 0.5) * 30 + Math.sin(z * 0.03) * 6;
      return { x, z, t: 6 + acak(i + 900) * 11, r: 4 + acak(i + 1300) * 5 };
    });
    puncak.push({ x: -26, z: -12, t: 22, r: 12 }); // puncak tertinggi

    // noise acak halus agar bentuk dan warna tidak berulang
    const hash2 = (x: number, z: number) => acak(x * 1.37 + z * 57.31);
    const noise = (x: number, z: number) => {
      const ix = Math.floor(x), iz = Math.floor(z);
      const fx = x - ix, fz = z - iz;
      const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
      return THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(hash2(ix, iz), hash2(ix + 1, iz), u),
        THREE.MathUtils.lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), u), v);
    };
    const fbm = (x: number, z: number) =>
      noise(x, z) * 0.57 + noise(x * 2.1, z * 2.1) * 0.29 + noise(x * 4.3, z * 4.3) * 0.14;

    function tinggi(x: number, z: number) {
      const dasarHutan = fbm(x * 0.05, z * 0.05) * 2.4 - 1.2;
      const ujung = THREE.MathUtils.clamp((80 - z) / 25, 0, 1) * THREE.MathUtils.clamp((z + 170) / 30, 0, 1);
      const tengah = x + 28 - Math.sin(z * 0.03) * 6;
      if (Math.abs(tengah) > 45 || ujung === 0) return dasarHutan;
      // benteng karst: badan tebal dengan sisi curam
      const badan = 13 * Math.exp(-((tengah / 17) ** 4)) * (0.7 + fbm(z * 0.08, 3) * 0.6);
      // koordinat sedikit digeser supaya puncak tidak berbentuk kerucut mulus
      const gx = x + (fbm(x * 0.22, z * 0.22) - 0.5) * 6;
      const gz = z + (fbm(z * 0.22, x * 0.22) - 0.5) * 6;
      let runcing = 0;
      for (const p of puncak) {
        const d = Math.hypot(gx - p.x, gz - p.z);
        if (d < p.r) runcing = Math.max(runcing, p.t * Math.pow(1 - d / p.r, 0.8));
      }
      const kuat = THREE.MathUtils.clamp((badan + runcing) / 10, 0, 1);
      const alur = (1 - Math.abs(noise(x * 0.45, z * 0.3) * 2 - 1)) * 4; // celah dan rekahan
      const kasar = (fbm(x * 0.7, z * 0.7) - 0.5) * 3;
      return dasarHutan + (badan + runcing + (alur + kasar - 2) * kuat) * ujung;
    }
    const curam = (x: number, z: number) =>
      Math.hypot(tinggi(x + 0.6, z) - tinggi(x - 0.6, z), tinggi(x, z + 0.6) - tinggi(x, z - 0.6)) / 1.2;

    // daratan: titik dipadatkan di sekitar tebing supaya detailnya tajam
    const tanah = new THREE.PlaneGeometry(2, 2, 360, 360).rotateX(-Math.PI / 2);
    const pos = tanah.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i), v = pos.getZ(i);
      const x = -28 + 290 * u * (0.25 + 0.75 * u * u);
      const z = -45 + 290 * v * (0.45 + 0.55 * v * v);
      pos.setXYZ(i, x, tinggi(x, z), z);
    }
    tanah.computeVertexNormals();
    const n = tanah.attributes.normal;
    const warna = new Float32Array(pos.count * 3);
    const c = new THREE.Color(), c2 = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const bercak = fbm(x * 0.18, z * 0.18);
      if (y > 3) c.set("#3f5f24").lerp(c2.set("#93a23c"), THREE.MathUtils.smoothstep(bercak, 0.3, 0.7));
      else c.set("#1c3019").lerp(c2.set("#34481f"), bercak);
      // batu kapur muncul di lereng curam, dengan guratan tegak
      const batu = THREE.MathUtils.smoothstep(0.75 - n.getY(i) + (fbm(x * 0.3, z * 0.3) - 0.5) * 0.7, 0, 0.2);
      if (y > 5 && batu > 0) {
        const garis = noise(x * 1.6 + z * 1.1, y * 0.15);
        c2.set("#6f6a5c").lerp(new THREE.Color("#cfc6ae"), garis);
        c.lerp(c2, batu);
      }
      warna.set([c.r, c.g, c.b], i * 3);
    }
    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    scene.add(new THREE.Mesh(tanah, new THREE.MeshLambertMaterial({ vertexColors: true })));

    // tajuk pohon bergerigi, bukan bola rapi
    const tajuk = new THREE.IcosahedronGeometry(1, 0);
    const t = tajuk.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < t.count; i++) {
      const k = 0.65 + acak(t.getX(i) * 7 + t.getY(i) * 13 + t.getZ(i) * 19) * 0.7;
      t.setXYZ(i, t.getX(i) * k, t.getY(i) * k, t.getZ(i) * k);
    }
    tajuk.computeVertexNormals();

    const diTebing = 18000, jumlah = diTebing + 45000; // kurangi kalau laptop terasa berat
    const pohon = new THREE.InstancedMesh(tajuk, new THREE.MeshLambertMaterial(), jumlah);
    const o = new THREE.Object3D();
    for (let i = 0; i < jumlah; i++) {
      const lereng = i < diTebing;
      const x = lereng ? -58 + acak(i + 0.1) * 60 : -160 + acak(i + 0.1) * 330;
      const z = lereng ? -150 + acak(i + 0.2) * 225 : -230 + acak(i + 0.2) * 350;
      const y = tinggi(x, z);
      const gundul = y > 5 && curam(x, z) > 1.5; // dinding curam dibiarkan terbuka
      const u = gundul ? 0 : (y > 4 ? 0.3 + acak(i + 0.3) * 0.55 : 0.55 + acak(i + 0.3) * 0.85);
      o.position.set(x, y + u * 0.35, z);
      o.rotation.set(0, acak(i + 0.5) * 6.28, 0);
      o.scale.set(u, u * (0.8 + acak(i + 0.6) * 0.8), u);
      o.updateMatrix();
      pohon.setMatrixAt(i, o.matrix);
      const rumpun = THREE.MathUtils.smoothstep(fbm(x * 0.09, z * 0.09), 0.3, 0.7);
      if (y > 4) c.set("#355a22").lerp(c2.set("#9aaa3a"), rumpun);
      else c.set("#172c17").lerp(c2.set("#3c5424"), rumpun);
      pohon.setColorAt(i, c.multiplyScalar(0.75 + acak(i + 0.7) * 0.5));
    }
    scene.add(pohon);

    // langit dan awan realistis
    scene.add(createRealisticSky({ coverage: 0.55 }));

    function benda(g: THREE.BufferGeometry, warnaBenda: string, x: number, y: number, z: number) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warnaBenda, fog: false }));
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    }

    // pegunungan biru di kejauhan, termasuk bukit berpuncak datar
    for (let i = 0; i < 40; i++) {
      const s = (i / 40) * Math.PI * 2;
      const gunung = benda(new THREE.ConeGeometry(40 + acak(i) * 25, 16 + acak(i + 7) * 18, 7), i % 2 ? "#8faecb" : "#7d9fc2",
        Math.cos(s) * 330, 4, Math.sin(s) * 330);
      gunung.rotation.y = acak(i) * 3;
    }
    benda(new THREE.CylinderGeometry(15, 21, 38, 6), "#6f93ba", 90, 19, -290);

    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    renderer.setAnimationLoop(() => {
      kontrol.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden rounded-xl" />;
}