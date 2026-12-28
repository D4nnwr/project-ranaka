"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function Derawan3D() {
  const wadah = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#d9f3a8");
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
    camera.position.set(-28, 22, 24);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.set(0, 1, -9);
    kontrol.screenSpacePanning = false; // geser mengikuti tanah
    kontrol.zoomToCursor = true;
    kontrol.minDistance = 6;
    kontrol.maxDistance = 65;
    kontrol.maxPolarAngle = Math.PI / 2.1; // kamera tidak tembus ke bawah laut

    scene.add(new THREE.HemisphereLight("#ffffff", "#3f9d4a", 2));
    const cahaya = new THREE.DirectionalLight("#fde68a", 1.5);
    cahaya.position.set(-10, 20, 10);
    scene.add(cahaya);

    // alat bantu membuat bentuk
    function buat(g: THREE.BufferGeometry, warna: string, x = 0, y = 0, z = 0, induk: THREE.Object3D = scene) {
      const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: warna }));
      m.position.set(x, y, z);
      induk.add(m);
      return m;
    }
    const kotak = (p: number, t: number, l: number) => new THREE.BoxGeometry(p, t, l);
    const bola = (r: number) => new THREE.SphereGeometry(r, 16, 12);
    const tabung = (a: number, b: number, t: number, s = 12) => new THREE.CylinderGeometry(a, b, t, s);
    const kerucut = (r: number, t: number, s: number) => new THREE.ConeGeometry(r, t, s);

    // laut dan pulau
    buat(new THREE.CircleGeometry(120, 48), "#4fc4bd").rotation.x = -Math.PI / 2;
    buat(tabung(21, 22, 0.2, 48), "#8fe0cf", 0, 0.05, -23);
    buat(tabung(18, 19, 0.8, 48), "#fde68a", 0, 0.3, -23); // permukaan pasir di y = 0.7

    // jalan paving kampung
    buat(kotak(2, 0.1, 30), "#b8b5a8", 0, 0.75, -20);
    [-16.5, -26.5].forEach((z) => buat(kotak(22, 0.1, 1.4), "#b8b5a8", 0, 0.74, z));

    function grup(x: number, y: number, z: number, putar = 0) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = putar;
      scene.add(g);
      return g;
    }

    // atap pelana
    const segitiga = new THREE.Shape([new THREE.Vector2(-2.1, 0), new THREE.Vector2(2.1, 0), new THREE.Vector2(0, 1.5)]);
    const atap = () => new THREE.ExtrudeGeometry(segitiga, { depth: 4, bevelEnabled: false }).translate(0, 0, -2);

    // rumah panggung, pintu menghadap arah "putar"
    function rumah(x: number, y: number, z: number, putar: number, dinding = "#c2622d") {
      const r = grup(x, y, z, putar);
      [-1.4, 1.4].forEach((a) => [-1.4, 1.4].forEach((b) => buat(tabung(0.13, 0.13, 1.4), "#431407", a, 0.6, b, r)));
      buat(kotak(3.6, 0.15, 4.4), "#8a5a1c", 0, 1.3, 0.3, r); // lantai teras
      buat(kotak(3.2, 1.8, 3.2), dinding, 0, 2.25, -0.2, r);
      buat(atap(), "#8f2f16", 0, 3.15, 0, r);
      buat(kotak(0.7, 1.2, 0.05), "#431407", 0, 1.95, 1.42, r);
      [-1, 1].forEach((a) => buat(kotak(0.6, 0.55, 0.05), "#fde047", a, 2.35, 1.42, r));
    }

    // perkampungan di dalam pulau
    const warna = ["#c2622d", "#8a4b25", "#e8d3a2", "#b45309"];
    [-12, -21.5, -31].forEach((z, i) => {
      rumah(-5, 0.7, z, Math.PI / 2, warna[i]);
      rumah(5, 0.7, z, -Math.PI / 2, warna[i + 1]);
    });
    rumah(-10.5, 0.7, -21.5, Math.PI / 2, warna[3]);
    rumah(10.5, 0.7, -21.5, -Math.PI / 2, warna[0]);
    rumah(0, 0.7, -37, 0, warna[2]);

    // rumah di atas air, di kiri kanan dermaga
    [0, 7].forEach((z, i) => {
      rumah(-4.3, 0, z, Math.PI / 2, warna[i]);
      rumah(4.3, 0, z, -Math.PI / 2, warna[i + 2]);
    });

    // pohon kelapa
    function kelapa(x: number, z: number) {
      buat(tabung(0.18, 0.3, 5), "#8a5a2b", x, 3.2, z);
      for (let i = 0; i < 7; i++) {
        const sudut = (i / 7) * Math.PI * 2;
        const daun = buat(bola(1.2), "#22a34a", x + Math.cos(sudut) * 1.2, 5.6, z + Math.sin(sudut) * 1.2);
        daun.scale.set(1.2, 0.12, 0.35);
        daun.rotation.y = -sudut;
      }
      buat(bola(0.35), "#8a5a1c", x, 5.4, z);
    }
    [[-10, -12], [10, -11], [-14, -18], [14, -19], [-13, -29], [13, -28],
      [-8, -37], [8, -36], [-8, -16.5], [9, -32], [-2.5, -7.5], [2.8, -26]].forEach(([x, z]) => kelapa(x, z));

    // semak
    [[-2, -16.5], [2.2, -12], [-9, -26], [9, -25], [-2.2, -30], [11, -15], [-12, -14], [4, -38]].forEach(([x, z]) =>
      buat(bola(0.7), "#2f9a45", x, 1.1, z));

    // dermaga kayu dengan pagar
    for (let z = -6; z <= 16; z += 0.7) buat(kotak(2.4, 0.15, 0.6), "#8a5a1c", 0, 1.3, z);
    for (let z = -5; z <= 16; z += 2.1) {
      [-1.2, 1.2].forEach((x) => buat(tabung(0.11, 0.11, 2.4), "#5a2a0c", x, 1, z));
    }

    // gapura selamat datang dan umbul-umbul
    [-1.4, 1.4].forEach((x) => buat(kotak(0.25, 3, 0.25), "#431407", x, 2.2, -6));
    buat(kotak(3.4, 0.7, 0.3), "#14532d", 0, 3.9, -6);
    [1, 6, 11, 15.5].forEach((z, i) => [-1.3, 1.3].forEach((x) => {
      buat(tabung(0.04, 0.04, 3.2), "#ffffff", x, 2.9, z);
      buat(kotak(0.08, 1.6, 0.45), i % 2 ? "#2563eb" : "#dc2626", x, 3.5, z + 0.25);
    }));

    // gazebo di ujung dermaga
    buat(kotak(5, 0.15, 4), "#8a5a1c", 0, 1.3, 18);
    [-2.2, 2.2].forEach((x) => [16.4, 19.6].forEach((z) => buat(tabung(0.13, 0.13, 3.6), "#5a2a0c", x, 1.8, z)));
    buat(kerucut(3.8, 1.6, 4), "#8f2f16", 0, 4.4, 18).rotation.y = Math.PI / 4;

    // perahu
    const perahu = [
      [-7.8, 2, 0, "#dc2626"], [-8.6, 10, 0.3, "#2563eb"], [-4, 14, 0, "#f59e0b"],
      [8, 4, -0.2, "#2563eb"], [4.2, 13.5, 0, "#dc2626"], [11, 12, -0.7, "#15803d"], [-17, -4, 0.8, "#dc2626"],
    ].map(([x, z, putar, cat]) => {
      const p = grup(x as number, 0.35, z as number, putar as number);
      buat(kotak(1.3, 0.5, 2.6), "#ffffff", 0, 0, 0, p);
      const haluan = buat(kerucut(0.9, 1.2, 4), "#ffffff", 0, 0, 1.9, p);
      haluan.rotation.set(Math.PI / 2, Math.PI / 4, 0);
      haluan.scale.z = 0.4;
      buat(kotak(1.35, 0.12, 2.6), cat as string, 0, 0.3, 0, p);
      buat(kotak(1.1, 0.1, 1.4), "#15803d", 0, 1.2, -0.2, p);
      [-0.45, 0.45].forEach((a) => buat(tabung(0.04, 0.04, 0.9), "#231815", a, 0.75, -0.2, p));
      return p;
    });

    // penyu
    const penyu = new THREE.Group();
    scene.add(penyu);
    buat(bola(0.8), "#15803d", 0, 0, 0, penyu).scale.set(1, 0.45, 1.25);
    buat(bola(0.32), "#5db95a", 0, 0.05, 1.2, penyu);
    [[-0.85, 0.6], [0.85, 0.6], [-0.7, -0.7], [0.7, -0.7]].forEach(([x, z]) =>
      buat(bola(0.4), "#5db95a", x, -0.1, z, penyu).scale.set(1.2, 0.2, 0.6));

    // gunung, awan, matahari
    for (let i = 0; i < 9; i++) {
      const s = (i / 9) * Math.PI * 2;
      buat(kerucut(12, 10 + (i % 3) * 3, 7), "#5fae7e", Math.cos(s) * 75, 4, Math.sin(s) * 75);
    }
    const awan = new THREE.Group();
    scene.add(awan);
    for (let i = 0; i < 6; i++) {
      const s = (i / 6) * Math.PI * 2;
      [-1.8, 0, 1.8].forEach((geser, j) =>
        buat(bola(j === 1 ? 2.2 : 1.5), "#ffffff", Math.cos(s) * 40 + geser, 17 + (i % 2) * 3, Math.sin(s) * 40, awan));
    }
    buat(bola(4), "#fcc419", -45, 24, -45);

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
      perahu.forEach((p, i) => { p.position.y = 0.35 + Math.sin(t * 2 + i * 2) * 0.08; });
      penyu.position.set(-13 + Math.cos(t * 0.3) * 3, 0.15, 7 + Math.sin(t * 0.3) * 3);
      penyu.rotation.y = -t * 0.3;
      awan.rotation.y = t * 0.01;
      kontrol.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden rounded-xl" />;
}