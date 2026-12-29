"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";

const TUR = [
  { nama: "Dermaga", kamera: [2, 7, 42], lihat: [0, 3, 0], teks: "Dermaga kayu menuju pulau di Kepulauan Derawan, Berau." },
  { nama: "Rumah panggung", kamera: [4, 6, 24], lihat: [-14, 4, 4], teks: "Rumah panggung berdiri di atas air laut yang dangkal." },
  { nama: "Pantai", kamera: [-4, 9, 0], lihat: [6, 2, -30], teks: "Pantai berpasir dengan pohon kelapa dan cemara laut." },
  { nama: "Gazebo", kamera: [13, 8, 36], lihat: [0, 4, 56], teks: "Gazebo di atas dermaga, tempat beristirahat menikmati laut." },
  { nama: "Bungalo", kamera: [-4, 15, 96], lihat: [0, 3, 68], teks: "Deretan penginapan di atas air." },
  { nama: "Penyu", kamera: [22, 9, 36], lihat: [15, 0, 24], teks: "Penyu adalah salah satu daya tarik Kepulauan Derawan." },
  { nama: "Dari atas", kamera: [55, 55, 60], lihat: [0, 0, -20], teks: "Perairan dangkal di sekitar pulau cocok untuk snorkeling." },
];

export default function Derawan3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const jalanJalan = useRef<() => void>(() => {});
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 130, 420);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 900);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 8;
    kontrol.maxDistance = 120;
    kontrol.maxPolarAngle = Math.PI / 2.1;

    scene.add(createRealisticSky({ coverage: 0.6 }));
    scene.add(new THREE.HemisphereLight("#e6f3ff", "#8a7a5c", 1.5));
    const matahari = new THREE.DirectionalLight("#fff0cf", 2);
    matahari.position.set(35, 45, 20);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 });
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = scene) {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      induk.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, warna: string, x: number, y: number, z: number, induk?: THREE.Object3D) =>
      benda(new THREE.BoxGeometry(l, t, p), warna, x, y, z, induk);
    // batang lurus antara dua titik (tiang miring, penyangga, pegangan)
    function batang(a: number[], b: number[], r: number, warna: string) {
      const awal = new THREE.Vector3().fromArray(a), arah = new THREE.Vector3().fromArray(b).sub(awal);
      const m = benda(new THREE.CylinderGeometry(r, r, arah.length(), 6), warna, 0, 0, 0);
      m.position.copy(awal).addScaledVector(arah, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
      return m;
    }

    // pulau pasir yang melandai ke laut
    const jarak = (x: number, z: number) => Math.hypot(x / 45, (z + 40) / 35);
    const tinggi = (x: number, z: number) =>
      THREE.MathUtils.lerp(1.1, -3, THREE.MathUtils.smoothstep(jarak(x, z), 0.75, 1.45)) +
      Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7) * 0.07;
    const tanah = new THREE.PlaneGeometry(260, 260, 220, 220).rotateX(-Math.PI / 2);
    const pos = tanah.attributes.position as THREE.BufferAttribute;
    const warna = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = tinggi(x, z);
      pos.setY(i, y);
      c.set("#6f8f62").lerp(new THREE.Color("#dcc9a0"), THREE.MathUtils.smoothstep(y, -1.6, 0.4));
      c.multiplyScalar(0.9 + acak(i) * 0.2);
      if (y < -0.7 && acak(Math.floor(x / 5) * 71 + Math.floor(z / 5)) > 0.8) c.multiplyScalar(0.6); // karang
      warna.set([c.r, c.g, c.b], i * 3);
    }
    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    tanah.computeVertexNormals();
    const pulau = new THREE.Mesh(tanah, new THREE.MeshLambertMaterial({ vertexColors: true }));
    pulau.receiveShadow = true;
    scene.add(pulau);

    // air jernih: riak, pantulan langit, dan kilau matahari
    const air = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uWaktu: { value: 0 }, uMatahari: { value: matahari.position.clone().normalize() } },
      vertexShader: `varying vec3 p; void main(){ p = (modelMatrix*vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.0); }`,
      fragmentShader: `uniform float uWaktu; uniform vec3 uMatahari; varying vec3 p;
        void main(){
          vec2 g = vec2(0.0);
          for(int i=0;i<6;i++){
            float f = float(i), a = f*2.4;
            vec2 d = vec2(cos(a), sin(a));
            float k = 0.5 + f*0.55;
            g += d * cos(dot(p.xz,d)*k + uWaktu*(1.0+f*0.35)) * 0.06 / (1.0+f*0.3);
          }
          vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
          vec3 v = normalize(cameraPosition - p);
          float fr = pow(1.0 - max(dot(n,v),0.0), 4.0);
          float dalam = smoothstep(0.85, 2.3, length(vec2(p.x/45.0, (p.z+40.0)/35.0)));
          vec3 col = mix(vec3(0.13,0.55,0.50), vec3(0.01,0.09,0.20), dalam);
          col = mix(col, vec3(0.55,0.70,0.86), fr);
          col += vec3(1.0,0.93,0.75) * pow(max(dot(reflect(-uMatahari,n),v),0.0), 180.0);
          float alpha = clamp(mix(0.35, 0.97, dalam) + fr, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }`,
    });
    const laut = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), air);
    scene.add(laut);

    // dermaga kayu
    const kayu = ["#8d7a66", "#7d6b58", "#998570"];
    for (let i = 0, z = 38; z > -14; i++, z -= 0.55)
      balok(4.6 + acak(i) * 0.2, 0.14, 0.48, kayu[i % 3], 0, 2 + acak(i + 3) * 0.03, z);
    for (const x of [-2.3, 2.3]) {
      for (let z = 38; z >= -14; z -= 3.2) {
        batang([x, -2, z], [x, 3.5, z], 0.17, "#6a5a4a");
        benda(new THREE.ConeGeometry(0.22, 0.3, 6), "#5a4b3d", x, 3.65, z);
      }
      for (const y of [2.6, 3.2]) batang([x, y, 38], [x, y, -13], 0.07, "#7a6754");
    }

    // rumah panggung: lantai di y=3, tiang bersilang, atap genteng merah
    function rumah(cx: number, cz: number, lebar: number, panjang: number, teras: number) {
      const L = lebar + teras, P = panjang + teras;
      for (let x = -L / 2; x <= L / 2 + 0.01; x += L / 3)
        for (let z = -P / 2; z <= P / 2 + 0.01; z += P / 5) {
          batang([cx + x, -2.5, cz + z], [cx + x, 3, cz + z], 0.14, "#4f4034");
          if (z + P / 5 <= P / 2 + 0.01) batang([cx + x, -0.5, cz + z], [cx + x, 2.8, cz + z + P / 5], 0.07, "#5c4a3b");
        }
      balok(L, 0.25, P, "#7d6450", cx, 3, cz);
      if (teras) {
        for (const s of [-1, 1]) {
          for (const y of [3.7, 4.2]) {
            balok(0.1, 0.1, P, "#8a3f2e", cx + (s * L) / 2, y, cz);
            balok(L, 0.1, 0.1, "#8a3f2e", cx, y, cz + (s * P) / 2);
          }
          for (let z = -P / 2; z <= P / 2; z += 1.1) balok(0.12, 1.2, 0.12, "#8a3f2e", cx + (s * L) / 2, 3.7, cz + z);
          for (let x = -L / 2; x <= L / 2; x += 1.1) balok(0.12, 1.2, 0.12, "#8a3f2e", cx + x, 3.7, cz + (s * P) / 2);
        }
      }
      balok(lebar, 3, panjang, "#a4553a", cx, 4.6, cz);
      for (const s of [-1, 1]) {
        for (let z = -panjang / 2; z <= panjang / 2; z += 0.6)
          balok(0.04, 3, 0.06, "#8b4430", cx + s * (lebar / 2 + 0.01), 4.6, cz + z); // alur papan
        for (let z = -panjang / 2 + 1.5; z < panjang / 2 - 0.8; z += 2.6) {
          balok(0.08, 1.4, 1.2, "#e9e0cc", cx + s * (lebar / 2 + 0.05), 4.8, cz + z);
          balok(0.1, 1.2, 1, "#26333d", cx + s * (lebar / 2 + 0.06), 4.8, cz + z);
        }
      }
      const bentuk = new THREE.Shape().moveTo(-lebar / 2 - 1.4, 0).lineTo(0, 2.8).lineTo(lebar / 2 + 1.4, 0).lineTo(-lebar / 2 - 1.4, 0);
      const atap = new THREE.ExtrudeGeometry(bentuk, { depth: panjang + 2, bevelEnabled: false });
      benda(atap, "#7e3527", cx, 6, cz - panjang / 2 - 1);
      for (let i = 0; i < 6; i++)
        for (const s of [-1, 1]) {
          const x = (lebar / 2 + 1.4) * (1 - i / 6);
          balok(0.14, 0.09, panjang + 2.1, "#96442f", cx + s * x, 6.05 + (2.8 * i) / 6, cz); // baris genteng
        }
    }
    rumah(-13, 6, 8, 14, 4);
    rumah(13, -4, 7, 18, 0);
    rumah(-15, -24, 7, 9, 0);

    // gerbang selamat datang di ujung dermaga
    for (const x of [-2.8, 2.8]) balok(0.4, 6, 0.4, "#5a3b2a", x, 4, -15);
    const kanvas = document.createElement("canvas");
    kanvas.width = 512;
    kanvas.height = 96;
    const g = kanvas.getContext("2d")!;
    g.fillStyle = "#3c2a20";
    g.fillRect(0, 0, 512, 96);
    g.fillStyle = "#fff4dc";
    g.font = "bold 40px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SELAMAT DATANG", 256, 50);
    const tulisan = new THREE.CanvasTexture(kanvas);
    tulisan.colorSpace = THREE.SRGBColorSpace;
    (balok(6.4, 1.2, 0.3, "#ffffff", 0, 6.4, -15).material as THREE.MeshLambertMaterial).map = tulisan;
    const atapGerbang = benda(new THREE.ConeGeometry(4.6, 1.6, 4).rotateY(Math.PI / 4), "#7e3527", 0, 7.8, -15);
    atapGerbang.scale.z = 0.4;

    // umbul-umbul merah putih dan biru putih
    const umbul: THREE.Mesh[] = [];
    [[-2.5, 8, "#c4272c"], [2.5, 4, "#2b5fae"], [-2.5, -7, "#c4272c"], [2.5, -10, "#c4272c"]].forEach(([x, z, w]) => {
      batang([+x, 2, +z], [+x, 10, +z], 0.07, "#cfc8b8");
      for (let j = 0; j < 7; j++)
        umbul.push(benda(new THREE.PlaneGeometry(1.1 - j * 0.1, 0.8), j % 2 ? "#f4f2ec" : String(w), +x + 0.6 - j * 0.05, 9.6 - j * 0.8, +z));
    });

    // pohon kelapa dan cemara laut
    const pohon: [number, number][] = [];
    for (let i = 0; i < 130; i++) {
      const x = (acak(i + 1) - 0.5) * 76, z = -40 + (acak(i + 2) - 0.5) * 56;
      if (jarak(x, z) > 0.88 || (Math.abs(x) < 6 && z > -32) || (Math.abs(x) < 20 && z > -30)) continue;
      const y = tinggi(x, z), t = 6 + acak(i + 3) * 5;
      pohon.push([x, z]);
      if (i % 3 === 0) {
        const miring = (acak(i + 4) - 0.5) * 3;
        const kurva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + t * 0.6, z), new THREE.Vector3(x + miring, y + t, z));
        benda(new THREE.TubeGeometry(kurva, 8, 0.22, 7), "#8a765c", 0, 0, 0);
        for (let j = 0; j < 9; j++) {
          const sudut = (j / 9) * Math.PI * 2 + i;
          const daun = new THREE.PlaneGeometry(4, 1, 10, 1).translate(2, 0, 0).rotateX(-Math.PI / 2);
          const p = daun.attributes.position;
          for (let k = 0; k < p.count; k++) {
            const u = p.getX(k) / 4;
            p.setZ(k, p.getZ(k) * (1 - u) * (k % 2 ? 1 : 0.6));
            p.setY(k, u * 1.6 - u * u * 3);
          }
          daun.computeVertexNormals();
          benda(daun, j % 2 ? "#3f6f2a" : "#557f30", x + miring, y + t, z).rotation.y = sudut;
        }
      } else {
        benda(new THREE.CylinderGeometry(0.1, 0.3, t, 6), "#6b5a48", x, y + t / 2, z);
        for (let j = 0; j < 9; j++) {
          const r = 1.9 * (1 - j / 10);
          const daun = benda(new THREE.IcosahedronGeometry(1, 1), j % 2 ? "#2f4a32" : "#3d5a3a",
            x + (acak(i * 9 + j) - 0.5), y + t * 0.4 + j * t * 0.09, z + (acak(i * 7 + j) - 0.5));
          daun.scale.set(r, 0.45, r);
        }
      }
    }

    // perahu bermotor
    const perahu = [[14, 14, 0.4], [-24, 30, -0.7], [26, -2, 1.2]].map(([x, z, arah]) => {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      p.rotation.y = arah;
      scene.add(p);
      benda(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#e8e4d8", 0, 0.6, 0, p).scale.set(1.2, 1, 3.6);
      balok(2, 0.1, 4.6, "#2b6c9c", 0, 0.62, 0, p);
      for (const dx of [-0.8, 0.8]) for (const dz of [-1.2, 0.8]) balok(0.08, 1.4, 0.08, "#8a8578", dx, 1.3, dz, p);
      balok(2.1, 0.1, 2.6, "#c4452f", 0, 2.05, -0.2, p);
      return p;
    });

    // penyu hijau berenang berputar
    const penyu = new THREE.Group();
    scene.add(penyu);
    benda(new THREE.SphereGeometry(1, 20, 14), "#4d5a2c", 0, 0, 0, penyu).scale.set(1, 0.35, 1.3);
    for (let i = 0; i < 9; i++)
      benda(new THREE.SphereGeometry(0.22, 8, 6), "#7a6b35", ((i % 3) - 1) * 0.5, 0.3, (Math.floor(i / 3) - 1) * 0.65, penyu).scale.y = 0.3;
    benda(new THREE.SphereGeometry(0.38, 12, 10), "#77804a", 0, 0.05, 1.6, penyu).scale.z = 1.3;
    const sirip = [[-1, 0.7], [1, 0.7], [-1, -0.9], [1, -0.9]].map(([s, z]) => {
      const m = benda(new THREE.SphereGeometry(0.5, 12, 8), "#66713d", s, 0, z, penyu);
      m.scale.set(z > 0 ? 1.6 : 0.9, 0.12, 0.5);
      m.rotation.y = s * 0.5;
      return m;
    });

    // detail: ikan, bintang laut, batu, dan lampu dermaga
    const ikan = Array.from({ length: 70 }, (_, i) => {
      const m = benda(new THREE.ConeGeometry(0.14, 0.6, 5).rotateX(Math.PI / 2), ["#f2a93b", "#3fb7d9", "#e8e4d0"][i % 3], 0, 0, 0);
      m.castShadow = false;
      return m;
    });
    for (let i = 0; i < 90; i++) {
      const x = (acak(i + 700) - 0.5) * 80, z = -40 + (acak(i + 800) - 0.5) * 80, y = tinggi(x, z);
      if (Math.abs(x) < 3 || y > 1.3 || y < -1.5) continue;
      if (i % 3) benda(new THREE.DodecahedronGeometry(0.15 + acak(i) * 0.45), "#8d877b", x, y, z);
      else benda(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 5), "#d9653b", x, y + 0.05, z);
    }
    for (let z = 34; z > -12; z -= 9.6) {
      batang([-2.3, 3.5, z], [-2.3, 4.6, z], 0.07, "#3a2e24");
      balok(0.4, 0.5, 0.4, "#ffd98a", -2.3, 4.8, z);
      benda(new THREE.ConeGeometry(0.42, 0.35, 4).rotateY(Math.PI / 4), "#3a2e24", -2.3, 5.2, z);
    }

    // perpanjangan dermaga dengan jalur cabang
    const lantaiKayu = (x1: number, x2: number, z1: number, z2: number) => {
      const lebar = x2 - x1, panjang = z2 - z1, sepanjangX = lebar > panjang;
      const n = Math.ceil((sepanjangX ? lebar : panjang) / 0.55);
      for (let i = 0; i < n; i++) {
        if (sepanjangX) balok(0.48, 0.14, panjang, kayu[i % 3], x1 + (i + 0.5) * (lebar / n), 2, (z1 + z2) / 2);
        else balok(lebar, 0.14, 0.48, kayu[i % 3], (x1 + x2) / 2, 2, z1 + (i + 0.5) * (panjang / n));
      }
      for (const x of [x1 + 0.3, x2 - 0.3])
        for (let z = z1 + 0.4; z <= z2; z += 3) {
          batang([x, -2.5, z], [x, 1.95, z], 0.15, "#5a4b3d");
          if (z + 3 <= z2) batang([x, -0.8, z], [x, 1.8, z + 3], 0.07, "#5c4a3b");
        }
    };
    const pagar = (a: number[], b: number[]) => {
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6));
      for (let i = 0; i <= n; i++) {
        const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n;
        batang([x, 1.9, z], [x, 3.4, z], 0.14, "#6a5a4a");
      }
      for (const y of [2.65, 3.2]) batang([a[0], y, a[1]], [b[0], y, b[1]], 0.07, "#7a6754");
    };
    lantaiKayu(-2.3, 2.3, 38, 82);
    lantaiKayu(2.3, 38, 42.8, 45.2); // cabang ke bungalo timur
    lantaiKayu(-8.5, -2.3, 72.8, 75.2);
    lantaiKayu(2.3, 8.5, 72.8, 75.2);
    lantaiKayu(-5.8, -2.3, 49, 61); // pelataran gazebo
    lantaiKayu(2.3, 5.8, 49, 61);
    for (const s of [-1, 1]) {
      for (const [z1, z2] of [[61, 72.8], [75.2, 82]]) pagar([s * 2.3, z1], [s * 2.3, z2]);
      pagar([s * 5.8, 49], [s * 5.8, 61]);
      for (const z of [49, 61]) pagar([s * 2.3, z], [s * 5.8, z]);
    }
    pagar([-2.3, 38], [-2.3, 49]);
    pagar([2.3, 38], [2.3, 42.8]);
    pagar([2.3, 45.2], [2.3, 49]);
    for (const z of [42.8, 45.2]) pagar([2.3, z], [38, z]);

    // gazebo beratap susun
    for (const x of [-5.2, -2.6, 2.6, 5.2]) for (const z of [50, 55, 60]) balok(0.3, 3.4, 0.3, "#6b3f2a", x, 3.7, z);
    for (const [r, t, y] of [[9.4, 2.2, 6.4], [5.6, 1.8, 8.5]]) {
      benda(new THREE.CylinderGeometry(r * 0.3, r, t, 4, 1, true).rotateY(Math.PI / 4), "#8a6a52", 0, y, 55);
      for (const s of [-1, 1]) {
        balok(r * 1.42, 0.22, 0.22, "#9a4a30", 0, y - t / 2, 55 + s * r * 0.707);
        balok(0.22, 0.22, r * 1.42, "#9a4a30", s * r * 0.707, y - t / 2, 55);
      }
    }
    benda(new THREE.CylinderGeometry(0.1, 0.2, 2, 8), "#7e3f2a", 0, 10.2, 55);

    // bungalo di atas air
    const bungalo: [number, number][] = [[-12, 68], [-12, 79], [12, 68], [12, 79], [17, 35], [28, 35], [-30, 52], [-30, 64]];
    bungalo.forEach(([x, z]) => rumah(x, z, 7, 8, 0));

    // dermaga panjang di kejauhan
    for (let x = -90; x < -38; x += 3) {
      balok(3, 0.15, 1.6, "#7d6b58", x, 1.8, 20);
      batang([x, -3, 20], [x, 1.8, 20], 0.15, "#4f4034");
    }

    // area yang bisa dilalui karakter
    const rumahDiTanah = [[-13, 6, 7, 10], [13, -4, 4.5, 10], [-15, -24, 4.5, 5.5]];
    const lantai = (x: number, z: number, y: number) => {
      const diKayu = [[-2.05, 2.05, -14, 81.6], [2, 37.5, 43.1, 44.9], [-8.2, 8.2, 73.1, 74.9], [-5.5, 5.5, 49.3, 60.7]];
      if (y > 1.6 && diKayu.some(([x1, x2, z1, z2]) => x >= x1 && x <= x2 && z >= z1 && z <= z2)) return 2.07; // dermaga
      if (Math.abs(x) < 2.05 && z >= -17 && z < -14) return THREE.MathUtils.lerp(tinggi(x, -17), 2.07, (z + 17) / 3); // tanjakan
      const h = tinggi(x, z);
      if (h < -0.45) return null; // air terlalu dalam
      if (rumahDiTanah.some(([rx, rz, l, p]) => Math.abs(x - rx) < l && Math.abs(z - rz) < p)) return null;
      if (pohon.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.55)) return null;
      return h;
    };
    for (let i = 0; i < 6; i++) balok(4.4, 0.14, 0.5, "#8d7a66", 0, 1.98 - i * 0.16, -14.25 - i * 0.5);
    const karakter = buatPemain(scene, camera, kontrol, lantai, [0, 2.07, 30], jenis);
    pemain.current = karakter;

    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    const tujuan = new THREE.Vector3(), pandang = new THREE.Vector3();
    let bergerak = false;
    terbang.current = (i) => {
      tujuan.fromArray(TUR[i].kamera);
      pandang.fromArray(TUR[i].lihat);
      bergerak = true;
      karakter.berhenti();
      kontrol.minDistance = 8;
      setAktif(i);
    };
    jalanJalan.current = () => {
      bergerak = false;
      kontrol.minDistance = 4;
      karakter.mulai();
      setAktif(-1);
    };
    let sebelum = 0;
    kontrol.addEventListener("start", () => { bergerak = false; });

    renderer.setAnimationLoop((ms) => {
      const t = ms / 1000;
      karakter.update(Math.min(t - sebelum, 0.05));
      sebelum = t;
      ikan.forEach((m, i) => {
        const kel = i % 5, a = t * 0.35 + kel * 1.3 + (i % 14) * 0.06;
        const [cx, cz] = [[9, 26], [-8, 30], [7, 12], [-26, 14], [30, -20]][kel];
        m.position.set(cx + Math.cos(a) * (3 + (i % 4) * 0.4), -0.5 - (i % 3) * 0.15, cz + Math.sin(a) * (3 + (i % 4) * 0.4));
        m.rotation.y = -a;
      });
      air.uniforms.uWaktu.value = t;
      penyu.position.set(15 + Math.cos(t * 0.25) * 5, -0.25, 24 + Math.sin(t * 0.25) * 5);
      penyu.rotation.y = -t * 0.25;
      sirip.forEach((s, i) => { s.rotation.z = Math.sin(t * 2.5) * 0.35 * (i % 2 ? 1 : -1); });
      perahu.forEach((p, i) => { p.position.y = Math.sin(t * 1.3 + i) * 0.1; p.rotation.z = Math.sin(t + i) * 0.03; });
      umbul.forEach((m, i) => { m.rotation.y = Math.sin(t * 2 + i * 0.5) * 0.3; });
      if (bergerak) {
        camera.position.lerp(tujuan, 0.05);
        kontrol.target.lerp(pandang, 0.05);
        if (camera.position.distanceTo(tujuan) < 0.1) bergerak = false;
      }
      kontrol.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      karakter.lepasKontrol();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      tulisan.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0 ? "Jalan: WASD atau panah. Lari: Shift. Geser mouse untuk memutar kamera." : TUR[aktif].teks}
        </p>
        {aktif < 0 && (
          <div className="grid grid-cols-3 gap-1">
            {[["", ""], ["KeyW", "▲"], ["", ""], ["KeyA", "◀"], ["KeyS", "▼"], ["KeyD", "▶"]].map(([kode, ikon], i) =>
              kode ? (
                <button key={kode} aria-label={kode} className="h-10 w-10 touch-none select-none rounded-lg bg-black/60 text-white"
                  onPointerDown={() => pemain.current?.tekan(kode, true)}
                  onPointerUp={() => pemain.current?.tekan(kode, false)}
                  onPointerLeave={() => pemain.current?.tekan(kode, false)}
                  onPointerCancel={() => pemain.current?.tekan(kode, false)}>
                  {ikon}
                </button>
              ) : <span key={i} />
            )}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-1.5">
          <button onClick={() => jalanJalan.current()}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${aktif < 0 ? "bg-lime-600" : "bg-amber-700"}`}>
            Jalan-jalan
          </button>
          {TUR.map((t, i) => (
            <button key={t.nama} onClick={() => terbang.current(i)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${i === aktif ? "bg-lime-600" : "bg-green-800"}`}>
              {t.nama}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}