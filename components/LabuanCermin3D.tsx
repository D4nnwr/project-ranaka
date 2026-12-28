"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buatTepiDanau } from "./tepiDanau";

export default function LabuanCermin3D() {
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#cdeefa");
    scene.fog = new THREE.Fog("#cdeefa", 60, 130);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
    camera.position.set(-9.6, 5.4, 1);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.set(-18, 3.8, 1);
    kontrol.screenSpacePanning = false;
    kontrol.zoomToCursor = true;
    kontrol.minDistance = 6;
    kontrol.maxDistance = 55;
    kontrol.maxPolarAngle = Math.PI / 2.2;

    scene.add(new THREE.HemisphereLight("#ffffff", "#3f9d4a", 2));
    const cahaya = new THREE.DirectionalLight("#fde68a", 1.4);
    cahaya.position.set(-10, 20, 10);
    scene.add(cahaya);

    function buat(g: THREE.BufferGeometry, warna: string, x = 0, y = 0, z = 0, induk: THREE.Object3D = scene) {
      const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: warna }));
      m.position.set(x, y, z);
      induk.add(m);
      return m;
    }
    function grup(x: number, y: number, z: number, putar = 0) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = putar;
      scene.add(g);
      return g;
    }
    const kotak = (p: number, t: number, l: number) => new THREE.BoxGeometry(p, t, l);
    const bola = (r: number) => new THREE.SphereGeometry(r, 12, 10);
    const tabung = (a: number, b: number, t: number) => new THREE.CylinderGeometry(a, b, t, 10);

    // tanah dengan lubang danau (radius 18)
    const tanah = new THREE.Shape().absarc(0, 0, 90, 0, Math.PI * 2, false);
    tanah.holes.push(new THREE.Path().absarc(0, 0, 18, 0, Math.PI * 2, true));
    const g = new THREE.ExtrudeGeometry(tanah, { depth: 4.6, bevelEnabled: false, curveSegments: 48 });
    buat(g, "#3f7d3a", 0, 0.6, 0).rotation.x = Math.PI / 2;

    // air berlapis: dasar, air asin, air tawar
    function lapisan(y: number, warna: string, tembus: number) {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(18, 48),
        new THREE.MeshBasicMaterial({ color: warna, transparent: tembus < 1, opacity: tembus, depthWrite: tembus === 1 })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      scene.add(m);
    }
    lapisan(-4, "#c9c08f", 1);      // dasar danau
    lapisan(-2, "#0b5f73", 0.45);   // batas air asin
    lapisan(0, "#14c2b4", 0.4);     // permukaan air tawar
    for (let i = 0; i < 30; i++) {
      const s = i * 2.4, r = 3 + (i % 7) * 2;
      buat(bola(0.3 + (i % 3) * 0.25), "#8a8a6a", Math.cos(s) * r, -3.9, Math.sin(s) * r);
    }

    // ikan: oranye di air tawar, abu-biru di air asin
    const ikan = Array.from({ length: 18 }, (_, i) => {
      const air = i % 2;
      const badan = grup(0, air ? -3 : -0.9, 0);
      const warna = air ? "#93c5fd" : "#fb923c";
      buat(bola(0.3), warna, 0, 0, 0, badan).scale.set(0.6, 0.8, 1.6);
      buat(new THREE.ConeGeometry(0.28, 0.45, 4), warna, 0, 0, -0.6, badan).rotation.x = Math.PI / 2;
      return { badan, r: 3 + (i % 6) * 2.2, s: i * 1.7, laju: 0.15 + (i % 4) * 0.05 };
    });

    // hutan lebat mengelilingi danau
    const jumlah = 420;
    const benih = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
    const batang = new THREE.InstancedMesh(tabung(0.2, 0.35, 1), new THREE.MeshToonMaterial({ color: "#b8a88a" }), jumlah);
    const tajuk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshToonMaterial(), jumlah * 3);
    const hijau = ["#14532d", "#166534", "#2f7d32", "#4d9a3a", "#6aaa3f"];
    const o = new THREE.Object3D();
    for (let i = 0; i < jumlah; i++) {
      const s = i * 2.39996;
    let r = 19.5 + benih(i) * 17;
      if (Math.cos(s) < -0.8 && r < 28) r += 10; // beri ruang untuk saung
      const x = Math.cos(s) * r, z = Math.sin(s) * r;
      const depan = z > 8; // sisi depan dibuat rendah agar danau terlihat
      const t = depan ? 1.2 + benih(i + 1) : 3 + benih(i + 1) * 5 + (r - 19) * 0.15;
      o.position.set(x, 0.6 + t / 2, z);
      o.scale.set(1, t, 1);
      o.updateMatrix();
      batang.setMatrixAt(i, o.matrix);
      for (let j = 0; j < 3; j++) {
        const u = (depan ? 0.8 : 1.5) + benih(i * 3 + j) * 0.8;
        o.position.set(x + (j - 1) * 0.9, 0.6 + t + (j === 1 ? 0.8 : 0), z + (benih(i + j) - 0.5) * 1.5);
        o.scale.set(u, u * 0.85, u);
        o.updateMatrix();
        tajuk.setMatrixAt(i * 3 + j, o.matrix);
        tajuk.setColorAt(i * 3 + j, new THREE.Color(hijau[Math.floor(benih(i + 7 * j) * 5)]));
      }
    }
    scene.add(batang, tajuk);
    // semak di tepi air
    for (let i = 0; i < 80; i++) {
      const s = (i / 80) * Math.PI * 2;
      buat(bola(0.6 + benih(i) * 0.6), hijau[1 + (i % 4)], Math.cos(s) * 18.3, 0.6, Math.sin(s) * 18.3);
    }

    // kepala dengan wajah dan rambut (wajah menghadap depan)
    function kepala(induk: THREE.Object3D, y: number, wanita: boolean) {
      buat(bola(0.27), "#e8b48a", 0, y, 0, induk);
      [-0.1, 0.1].forEach((a) => buat(bola(0.04), "#231815", a, y + 0.03, 0.255, induk)); // mata
      buat(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), "#9f1239", 0, y - 0.07, 0.255, induk).rotation.z = Math.PI; // senyum
      const rambut = buat(new THREE.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), "#231815", 0, y + 0.02, -0.02, induk);
      rambut.rotation.x = -0.4;
      if (wanita) {
        buat(bola(0.27), "#231815", 0, y - 0.18, -0.16, induk).scale.set(1.15, 1.55, 0.6); // rambut panjang
        buat(bola(0.09), "#ec4899", 0.2, y + 0.24, 0.05, induk); // pita
      }
    }

    // tangan: sudut 0 = lurus ke bawah
    function tangan(induk: THREE.Object3D, sisi: number, y: number, sudut: number) {
      const t = new THREE.Group();
      t.position.set(sisi * 0.27, y, 0);
      t.rotation.z = sisi * sudut;
      induk.add(t);
      buat(tabung(0.08, 0.07, 0.6), "#e8b48a", 0, -0.28, 0, t);
      buat(bola(0.1), "#e8b48a", 0, -0.6, 0, t);
      return t;
    }

    // orang (rompi pelampung)
    function orang(x: number, y: number, z: number, rompi: string, putar = 0, wanita = false) {
      const p = grup(x, y, z, putar);
      [-0.15, 0.15].forEach((a) => buat(tabung(0.1, 0.1, 0.6), wanita ? "#e8b48a" : "#1e3a8a", a, 0.3, 0, p));
      if (wanita) buat(new THREE.ConeGeometry(0.46, 0.65, 14), "#db2777", 0, 0.68, 0, p); // rok
      buat(tabung(0.24, 0.29, 0.7), rompi, 0, 0.95, 0, p);
      tangan(p, -1, 1.22, 0.5);
      tangan(p, 1, 1.22, 0.5);
      kepala(p, 1.58, wanita);
      p.scale.setScalar(1.2);
      return p;
    }

    // dermaga apung dari kubus biru dan oranye
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 13; j++) {
        const tepi = i === 0 || i === 5;
        buat(kotak(0.95, 0.45, 0.95), tepi ? "#f97316" : "#2563eb", -14 + i, 0.15, -3 + j);
      }
    }
    orang(-13, 0.4, -1, "#dc2626", 1);
    orang(-10.5, 0.4, 1, "#f97316", 1.6, true);
    orang(-12, 0.4, 4, "#facc15", 2);
    orang(-9.5, 0.4, 6, "#f97316", 1.2, true);
    orang(-13.5, 0.4, 7, "#7c3aed", 0.5, true);

    buatTepiDanau(scene);

    // perenang dengan pelampung ban
    const perenang = [[-3, 2], [1, 6], [4, -3], [-5, -6], [7, 3]].map(([x, z], i) => {
      const p = grup(x, 0, z, (i - 2) * 0.35);
      buat(new THREE.TorusGeometry(0.65, 0.22, 8, 20), i % 2 ? "#f97316" : "#231815", 0, 0.1, 0, p).rotation.x = Math.PI / 2;
      buat(tabung(0.24, 0.27, 0.45), i % 2 ? "#dc2626" : "#facc15", 0, 0.2, 0, p);
      kepala(p, 0.68, i % 2 === 1);
      tangan(p, -1, 0.38, 1.9);
      const lambai = tangan(p, 1, 0.38, 1.9);
      return { p, lambai };
    });

    // perahu kayu
    const perahu = [[6, -10, 0.8, "#dc2626"], [-11, 12, 1.9, "#15803d"]].map(([x, z, putar, cat]) => {
      const p = grup(x as number, 0.25, z as number, putar as number);
      buat(kotak(1.2, 0.45, 3.6), "#facc15", 0, 0, 0, p);
      buat(kotak(1.3, 0.15, 3.7), cat as string, 0, 0.28, 0, p);
      p.add(orang(0, -0.1, -0.8, "#f97316"), orang(0, -0.1, 0.8, "#dc2626", 0, true));
      return p;
    });

    // awan
    [[-30, 24, -40], [10, 28, -45], [35, 22, -30]].forEach(([x, y, z]) =>
      [-2.5, 0, 2.5].forEach((d, j) => buat(bola(j === 1 ? 3 : 2), "#ffffff", x + d, y, z)));

    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    renderer.setAnimationLoop((ms) => {
      const t = ms / 1000;
      ikan.forEach((f) => {
        const s = f.s + t * f.laju;
        f.badan.position.x = Math.cos(s) * f.r;
        f.badan.position.z = Math.sin(s) * f.r;
        f.badan.rotation.y = -s;
      });
      perenang.forEach(({ p, lambai }, i) => {
        p.position.y = Math.sin(t * 2 + i) * 0.1;
        lambai.rotation.z = 2.2 + Math.sin(t * 4 + i) * 0.35; // melambai
      });
      perahu.forEach((p, i) => { p.position.y = 0.25 + Math.sin(t * 1.5 + i * 3) * 0.06; });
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

  return (
    <div className="relative min-h-0 w-full flex-1">
      <div ref={wadah} className="h-full w-full touch-none overflow-hidden rounded-xl" />
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-xl bg-amber-900/90 p-3 text-xs font-bold text-white sm:text-sm">
        <p><span className="mr-2 inline-block h-3 w-3 rounded-full bg-orange-400" />Lapisan atas: air tawar</p>
        <p><span className="mr-2 inline-block h-3 w-3 rounded-full bg-blue-300" />Lapisan bawah: air asin</p>
      </div>
    </div>
  );
}