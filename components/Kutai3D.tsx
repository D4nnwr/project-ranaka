"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// posisi kamera, titik pandang, dan keterangan tiap isi wisata
const TUR = [
  { nama: "Gerbang", kamera: [3, 7, 30], lihat: [0, 5, 0], teks: "Pintu masuk dari Jl. Ahmad Yani." },
  { nama: "Enggang", kamera: [0, 6.5, -6.5], lihat: [5.2, 5.6, -12], teks: "Burung enggang, burung berparuh besar yang dihormati masyarakat Dayak." },
  { nama: "Orang utan", kamera: [-6, 8, 23], lihat: [-10, 7.5, 9], teks: "Orang utan Kalimantan, penghuni hutan Kutai." },
  { nama: "Jalur kayu", kamera: [2.5, 6, 0], lihat: [0, 1.5, -20], teks: "Jalur kayu untuk menjelajah hutan." },
  { nama: "Ulin raksasa", kamera: [1, 9, -15], lihat: [16, 7, -28], teks: "Ulin berusia sekitar 1.000 tahun, diameternya sekitar 2,47 meter." },
  { nama: "Jembatan", kamera: [9, 7, -38], lihat: [0, 1.5, -52], teks: "Jembatan gantung di atas Sungai Sangkima." },
  { nama: "Rumah pohon", kamera: [2, 9, -55], lihat: [-14, 7, -68], teks: "Rumah pohon untuk melihat hutan dari atas." },
];

export default function Kutai3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);

  const terbang = useRef<(i: number) => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const jalanJalan = useRef<() => void>(() => {});
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#b9cdbf", 0.0085);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 500);
    camera.position.set(3, 7, 30);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.set(0, 5, 0);
    kontrol.enablePan = false;
    kontrol.minDistance = 4;
    kontrol.maxDistance = 45;
    kontrol.maxPolarAngle = Math.PI / 1.9;

    scene.add(createRealisticSky({ coverage: 0.5 }));
    scene.add(new THREE.HemisphereLight("#dff0ff", "#36502a", 1.6));
    const matahari = new THREE.DirectionalLight("#ffe9bd", 2.4);
    matahari.position.set(20, 40, 25);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    Object.assign(matahari.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35 });
    matahari.shadow.bias = -0.0008;
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const bahan = (warna: string) => new THREE.MeshLambertMaterial({ color: warna, flatShading: true });
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = scene) {
      const m = new THREE.Mesh(g, KAYU.has(warna) ? bahanKayu(warna) : bahan(warna));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      induk.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, warna: string, x: number, y: number, z: number) =>
      benda(new THREE.BoxGeometry(l, t, p), warna, x, y, z);

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const peta: THREE.Texture[] = [];
    function lukis(ukuran: number, gambar: (g: CanvasRenderingContext2D) => void) {
      const k = document.createElement("canvas");
      k.width = k.height = ukuran;
      gambar(k.getContext("2d")!);
      const t = new THREE.CanvasTexture(k);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      peta.push(t);
      return t;
    }
    const bintik = (dasar: string, warna: string[], ulangX: number, ulangY: number) => {
      const t = lukis(256, (g) => {
        g.fillStyle = dasar;
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 5000; i++) {
          g.fillStyle = warna[i % warna.length];
          g.fillRect(acak(i + 1) * 256, acak(i + 2) * 256, 2 + acak(i + 3) * 3, 2 + acak(i + 4) * 3);
        }
      });
      t.repeat.set(ulangX, ulangY);
      return t;
    };

    // serat kayu dan kulit pohon (terang, supaya warna aslinya tetap keluar)
    const serat = (tegak: boolean, ulangX: number, ulangY: number) => {
      const t = lukis(256, (g) => {
        g.fillStyle = "#d9d4cc";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1500; i++) {
          g.fillStyle = ["#8f867a", "#ffffff", "#6d6459", "#b9c2a4"][i % 4];
          const pj = 8 + acak(i + 3) * 42, lb = 1 + acak(i + 4) * 2.5;
          g.fillRect(acak(i + 1) * 256, acak(i + 2) * 256, tegak ? lb : pj, tegak ? pj : lb);
        }
      });
      t.repeat.set(ulangX, ulangY);
      return t;
    };
    const teksPapan = serat(false, 1, 1), teksKulit = serat(true, 3, 7);
    const KAYU = new Set(["#7a5533", "#8a6440", "#4f3823", "#6b4a2b", "#80593a", "#5a3f28", "#6e5236", "#a9794a", "#5d3b24", "#4d4034", "#5a4630"]);
    const bahanKayu = (warna: string) => new THREE.MeshStandardMaterial({ color: warna, map: teksPapan, bumpMap: teksPapan, bumpScale: 2, roughness: 0.95 });
    const bahanKulit = (warna: string) => new THREE.MeshStandardMaterial({ color: warna, map: teksKulit, bumpMap: teksKulit, bumpScale: 4, roughness: 1 });
    const halus = THREE.MathUtils.smoothstep;
    const bukit = (x: number, z: number) => halus(Math.hypot(x, z + 30), 80, 140) * (17 + Math.sin(x * 0.06) * 6 + Math.cos(z * 0.08) * 5);

    // tanah dan jalan masuk
    const tanah = new THREE.PlaneGeometry(320, 320, 160, 160).rotateX(-Math.PI / 2);
    const titikTanah = tanah.attributes.position;
    for (let i = 0; i < titikTanah.count; i++) titikTanah.setY(i, bukit(titikTanah.getX(i), titikTanah.getZ(i)));
    tanah.computeVertexNormals();
    (benda(tanah, "#ffffff", 0, 0, 0).material as THREE.MeshLambertMaterial).map =
      bintik("#728a35", ["#8a9e3f", "#5f7a2b", "#9a9a4c", "#66812f"], 45, 45);
    (balok(7, 0.1, 80, "#ffffff", 0, 0.03, -5).material as THREE.MeshLambertMaterial).map =
      bintik("#a5784a", ["#8b5f38", "#c29a66", "#6f4c2e", "#b98d5c"], 2, 20);

    // gerbang: pilar hijau miring di kiri dan kanan
    for (const sisi of [-1, 1]) {
      [[5.4, 9], [7.3, 7]].forEach(([x, t]) => {
        const pilar = balok(1.2, t, 0.8, "#3f9a45", sisi * x, t / 2, 6);
        pilar.rotation.z = -sisi * 0.22;
        const isi = benda(new THREE.BoxGeometry(0.7, t * 0.92, 0.1), sisi < 0 ? "#6b5a45" : "#c9c6bb", 0, 0, 0.42, pilar);
        isi.castShadow = false;
      });
      // pagar besi dan pagar samping
      for (let i = 0; i < 9; i++) balok(0.1, 2.2, 0.1, "#22251f", sisi * (2 + i * 0.35), 1.1, 6);
      balok(3, 0.6, 0.12, "#e4e4dc", sisi * 3.4, 1.8, 6);
      for (let i = 0; i < 30; i++) balok(0.25, 2, 0.2, "#6e5236", sisi * (8.5 + i * 0.7), 1.2, 6);
      balok(21, 0.5, 0.5, "#3f9a45", sisi * 18.7, 0.25, 6);
    }

    // gapura kayu dengan papan nama
    for (const x of [-4, 4]) balok(0.8, 6, 0.8, "#5a3f28", x, 3, 0);
    const kanvas = document.createElement("canvas");
    kanvas.width = 1024;
    kanvas.height = 128;
    const k = kanvas.getContext("2d")!;
    k.fillStyle = "#6b4a2b";
    k.fillRect(0, 0, 1024, 128);
    k.fillStyle = "#fff3d6";
    k.font = "bold 64px sans-serif";
    k.textAlign = "center";
    k.textBaseline = "middle";
    k.fillText("TAMAN NASIONAL KUTAI", 512, 66);
    const tekstur = new THREE.CanvasTexture(kanvas);
    tekstur.colorSpace = THREE.SRGBColorSpace;
    const papan = balok(9.6, 1.2, 0.5, "#ffffff", 0, 6.2, 0);
    (papan.material as THREE.MeshLambertMaterial).map = tekstur;

    // hutan hujan: batang tinggi dan tajuk berlapis
    const jumlah = 420, daunPerPohon = 24;
    const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 1, 1, 10), bahanKulit("#8d7a62"), jumlah);
    const gambarDaun = lukis(256, (g) => {
      for (let i = 0; i < 160; i++) {
        const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 108;
        g.fillStyle = ["#ffffff", "#d8e8c8", "#b4c8a0", "#eef6d8"][i % 4];
        g.beginPath();
        const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = acak(i + 7) * 3.14;
        g.ellipse(x, y, 19, 7.5, s, 0, 6.29);
        g.fill();
        g.strokeStyle = "#90a878";
        g.beginPath();
        g.moveTo(x - Math.cos(s) * 17, y - Math.sin(s) * 17);
        g.lineTo(x + Math.cos(s) * 17, y + Math.sin(s) * 17);
        g.stroke();
      }
    });
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(2.3, 2.3).rotateX(-0.5).rotateY((i * Math.PI) / 3)));
    const arahAtas = kartu.attributes.normal;
    for (let i = 0; i < arahAtas.count; i++) arahAtas.setXYZ(i, 0, 1, 0); // cahaya daun jadi lembut
    const waktu = { value: 0 };
    function berangin<T extends THREE.Material>(m: T): T {
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uWaktu = waktu;
        sh.vertexShader = "uniform float uWaktu;\n" + sh.vertexShader.replace("#include <begin_vertex>",
          `#include <begin_vertex>
          float fase = instanceMatrix[3].x*0.35 + instanceMatrix[3].z*0.27;
          transformed.x += sin(uWaktu*1.4 + fase + position.y*2.0)*0.07;
          transformed.z += cos(uWaktu*1.1 + fase)*0.05;`);
        // sisi belakang daun tetap kena cahaya, tidak jadi hitam
        sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif");
      };
      return m;
    }
    const bahanDaun = berangin(new THREE.MeshLambertMaterial({ map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#0d1a06" }));
    const daun = new THREE.InstancedMesh(kartu, bahanDaun, jumlah * daunPerPohon);
    const o = new THREE.Object3D(), c = new THREE.Color();
    const hijau = ["#2f5c22", "#44762a", "#5e8c33", "#7fa644"];
    const batangKena: [number, number][] = [];
    for (let i = 0; i < jumlah; i++) {
      let x = (acak(i + 1) - 0.5) * 140;
      let z = -90 + acak(i + 2) * 125;
      if (z > 4) { z = 25 + (z - 4) * 0.5; x = (x < 0 ? -1 : 1) * (28 + Math.abs(x) * 0.6); }
      if (Math.abs(x) < 9) x = (x < 0 ? -1 : 1) * (9 + acak(i + 3) * 8); // jalan tetap terbuka
      const lapang = (x > 6 && x < 27 && z > -40 && z < -14) || (z > -59 && z < -45) || (x > -23 && x < -6 && z > -77 && z < -59);
      const t = lapang ? 0 : 8 + acak(i + 4) * 11;
      const r = 0.2 + acak(i + 5) * 0.3;
      o.position.set(x, t / 2, z);
      o.scale.set(r, t, r);
      o.updateMatrix();
      batang.setMatrixAt(i, o.matrix);
      if (t) batangKena.push([x, z]);
      for (let j = 0; j < daunPerPohon; j++) {
        const n = i * daunPerPohon + j;
        const rambat = j > 19; // tanaman rambat menempel di batang
        const lebar = rambat ? 0.8 : 6.5;
        o.position.set(x + (acak(n + 7) - 0.5) * lebar, rambat ? 1.5 + acak(n + 8) * (t - 3) : t + 1 - acak(n + 8) * 5, z + (acak(n + 9) - 0.5) * lebar);
        const s = t ? (rambat ? 0.35 : 0.7) + acak(n + 10) * (rambat ? 0.35 : 0.9) : 0;
        o.scale.setScalar(s);
        o.updateMatrix();
        daun.setMatrixAt(n, o.matrix);
        daun.setColorAt(n, c.set(hijau[Math.floor(acak(n + 11) * 4)]));
      }
    }
    // semak di lantai hutan
    const semak = new THREE.InstancedMesh(kartu, bahanDaun, 1800);
    for (let i = 0; i < 1800; i++) {
      let x = (acak(i + 20) - 0.5) * 110;
      if (Math.abs(x) < 4.5) x += x < 0 ? -5 : 5;
      let z = -70 + acak(i + 21) * 105;
      if (z > 6) { z = 22 + (z - 6) * 0.4; if (Math.abs(x) < 26) x += x < 0 ? -26 : 26; }
      const s = z > -58 && z < -46 ? 0 : 0.25 + acak(i + 22) * 0.7;
      o.position.set(x, s * 0.4, z);
      o.scale.set(s * 0.9, s * 0.75, s * 0.9);
      o.updateMatrix();
      semak.setMatrixAt(i, o.matrix);
      semak.setColorAt(i, c.set(hijau[Math.floor(acak(i + 23) * 4)]));
    }
    batang.castShadow = daun.castShadow = true;
    semak.receiveShadow = true;
    scene.add(batang, daun, semak);

    // Jl. Ahmad Yani: tekstur beton berbintik dan retak
    const beton = document.createElement("canvas");
    beton.width = beton.height = 512;
    const g = beton.getContext("2d")!;
    g.fillStyle = "#99978f";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = acak(i) > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)";
      g.fillRect(acak(i + 1) * 512, acak(i + 2) * 512, 2, 2);
    }
    g.strokeStyle = "rgba(40,38,34,0.55)";
    for (let i = 0; i < 9; i++) {
      let x = acak(i + 60) * 512, y = acak(i + 70) * 512;
      g.beginPath();
      g.moveTo(x, y);
      for (let j = 0; j < 7; j++) g.lineTo((x += (acak(i * 9 + j) - 0.5) * 40), (y += acak(i * 11 + j) * 22));
      g.stroke();
    }
    g.fillStyle = "rgba(45,42,38,0.18)"; // bekas ban
    for (const y of [90, 190, 310, 410]) g.fillRect(0, y, 512, 24);
    g.fillStyle = "#5f5d57"; // sambungan
    g.fillRect(0, 0, 4, 512);
    const aspal = new THREE.CanvasTexture(beton);
    aspal.colorSpace = THREE.SRGBColorSpace;
    aspal.wrapS = THREE.RepeatWrapping;
    aspal.repeat.set(20, 1);
    aspal.anisotropy = 8;
    const jalan = balok(160, 0.1, 10, "#ffffff", 0, 0.12, 14);
    (jalan.material as THREE.MeshLambertMaterial).map = aspal;
    for (const z of [13.85, 14.15]) balok(160, 0.02, 0.14, "#e8b923", 0, 0.19, z);
    for (const z of [9.6, 18.4]) balok(160, 0.02, 0.18, "#f1f1ea", 0, 0.19, z);
    for (const z of [8.3, 19.7]) balok(160, 0.08, 1.4, "#8b6a4c", 0, 0.08, z); // bahu tanah
    for (let i = 0; i < 900; i++) {
      const x = (acak(i + 300) - 0.5) * 150, z = i % 2 ? 7.6 + acak(i) * 1.2 : 19.4 + acak(i) * 1.4;
      if (Math.abs(x) < 3.8) continue;
      if (i % 3) benda(new THREE.ConeGeometry(0.12, 0.3 + acak(i + 5) * 0.4, 4), "#557a2c", x, 0.3, z);
      else benda(new THREE.DodecahedronGeometry(0.08 + acak(i + 6) * 0.12), "#8c877d", x, 0.18, z);
    }
    // patok tepi jalan dan sepeda motor di depan warung
    for (let x = -60; x <= 60; x += 6) {
      if (Math.abs(x) < 8) continue;
      balok(0.22, 0.9, 0.22, "#f4f4ee", x, 0.5, 8.6);
      balok(0.24, 0.22, 0.24, "#222222", x, 0.95, 8.6);
    }
    for (const x of [-16, -14.4]) {
      for (const dx of [-0.6, 0.6]) benda(new THREE.TorusGeometry(0.38, 0.11, 8, 16), "#171717", x + dx, 0.6, 20);
      balok(1.1, 0.4, 0.3, "#a8252a", x, 0.9, 20);
      balok(0.7, 0.15, 0.32, "#1c1c1c", x - 0.2, 1.17, 20);
    }

    // jalur kayu dengan pegangan
    for (let z = 4; z > -45; z -= 0.75) balok(4.2, 0.16, 0.65, z % 1.5 === 0 ? "#7a5533" : "#8a6440", 0, 0.3, z);
    for (const x of [-2.2, 2.2]) {
      for (let z = 4; z >= -44; z -= 4) balok(0.22, 1.4, 0.22, "#4f3823", x, 1, z);
      balok(0.14, 0.14, 48, "#6b4a2b", x, 1.65, -20);
    }
    // papan informasi
    for (const x of [3.2, 5.6]) balok(0.18, 2, 0.18, "#4f3823", x, 1, -8);
    balok(3, 1.6, 0.16, "#e8dcb8", 4.4, 2.4, -8);
    balok(3.4, 0.2, 0.7, "#3f6b34", 4.4, 3.35, -8);

    // Sungai Sangkima dan jembatan gantung
    balok(170, 0.06, 12, "#8a7a55", 0, 0.03, -52); // dasar sungai berpasir
    for (let i = 0; i < 420; i++)
      benda(new THREE.DodecahedronGeometry(0.08 + acak(i + 40) * 0.22), ["#6f6a58", "#a3957a", "#5a5a42"][i % 3],
        (acak(i + 41) - 0.5) * 80, 0.06, -57.5 + acak(i + 42) * 11).scale.y = 0.35;
    const air = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uWaktu: { value: 0 }, uMatahari: { value: matahari.position.clone().normalize() } },
      vertexShader: `varying vec3 p; void main(){ p = (modelMatrix*vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.0); }`,
      fragmentShader: `uniform float uWaktu; uniform vec3 uMatahari; varying vec3 p;
        void main(){
          vec2 q = p.xz + vec2(uWaktu*1.3, 0.0); // arus mengalir
          vec2 g = vec2(0.0);
          for(int i=0;i<6;i++){
            float f = float(i), a = f*2.4;
            vec2 d = vec2(cos(a), sin(a));
            float k = 1.2 + f*0.9;
            g += d * cos(dot(q,d)*k + uWaktu*(1.2+f*0.4)) * 0.07 / (1.0+f*0.35);
          }
          vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
          vec3 v = normalize(cameraPosition - p);
          float fr = pow(1.0 - max(dot(n,v),0.0), 3.0);
          float tepi = abs(p.z + 52.0) / 6.0;
          vec3 col = mix(vec3(0.02,0.16,0.14), vec3(0.16,0.34,0.24), smoothstep(0.3,1.0,tepi));
          col = mix(col, vec3(0.55,0.70,0.86), clamp(fr + g.x*1.2, 0.0, 1.0));
          col += vec3(1.0,0.93,0.75) * pow(max(dot(reflect(-uMatahari,n),v),0.0), 120.0);
          float buih = smoothstep(0.86,1.0,tepi) * (0.5 + 0.5*sin(q.x*5.0 + sin(q.x*1.7)*3.0));
          col = mix(col, vec3(0.9,0.95,0.92), buih*0.6);
          gl_FragColor = vec4(col, clamp(mix(0.82, 0.45, smoothstep(0.4,1.0,tepi)) + fr + buih*0.3, 0.0, 1.0));
          #include <colorspace_fragment>
        }`,
    });
    const sungai = new THREE.Mesh(new THREE.PlaneGeometry(170, 12).rotateX(-Math.PI / 2), air);
    sungai.position.set(0, 0.16, -52);
    scene.add(sungai);
    for (let i = 0; i < 40; i++)
      benda(new THREE.DodecahedronGeometry(0.3 + acak(i + 8) * 0.6), "#7b776c", (acak(i + 9) - 0.5) * 70, 0.2, i % 2 ? -46.2 : -57.8);
    const lengkung = (z: number) => 2.2 - Math.sin(((z + 45) / -14) * Math.PI) * 0.8;
    for (let z = -45; z >= -59; z -= 0.6) {
      balok(2.6, 0.14, 0.48, "#80593a", 0, lengkung(z), z);
      for (const x of [-1.35, 1.35]) {
        balok(0.07, 1.2, 0.07, "#c8b68a", x, lengkung(z) + 0.6, z);
        balok(0.12, 0.12, 0.65, "#c8b68a", x, lengkung(z) + 1.2, z);
      }
    }
    for (const z of [-44.6, -59.4]) for (const x of [-1.6, 1.6]) balok(0.45, 4.4, 0.45, "#4f3823", x, 2.2, z);

    // ulin raksasa dengan akar banir, dahan, tajuk, dan pagar pengaman
    const kulitUlin = bahanKulit("#7a6250");
    function kayuBulat(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, m: THREE.Material) {
      const arah = b.clone().sub(a);
      const k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, arah.length(), 14), m);
      k.position.copy(a).addScaledVector(arah, 0.5);
      k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
      k.castShadow = k.receiveShadow = true;
      scene.add(k);
    }
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    kayuBulat(V(16, 0, -28), V(16, 21, -28), 2.5, 1.7, kulitUlin);
    const sirip = new THREE.Shape().moveTo(0, 0).lineTo(3.4, 0).quadraticCurveTo(1, 0.8, 0.3, 5.5).lineTo(0, 5.5);
    const geoSirip = new THREE.ExtrudeGeometry(sirip, { depth: 0.3, bevelEnabled: false }).translate(1.6, 0, -0.15);
    for (let i = 0; i < 9; i++) {
      const akar = new THREE.Mesh(geoSirip, kulitUlin);
      akar.position.set(16, 0, -28);
      akar.rotation.y = (i / 9) * Math.PI * 2;
      akar.castShadow = akar.receiveShadow = true;
      scene.add(akar);
    }
    const tajukUlin = new THREE.InstancedMesh(kartu, bahanDaun, 9 * 90);
    for (let i = 0; i < 9; i++) {
      const sudut = (i / 9) * Math.PI * 2, jauhnya = i ? 4 + acak(i + 80) * 3 : 0;
      const ujung = V(16 + Math.cos(sudut) * jauhnya, 21 + acak(i + 81) * 5, -28 + Math.sin(sudut) * jauhnya);
      kayuBulat(V(16, 15 + acak(i + 82) * 5, -28), ujung, 0.6, 0.15, kulitUlin);
      for (let j = 0; j < 90; j++) {
        const n = i * 90 + j;
        o.position.set(ujung.x + (acak(n + 83) - 0.5) * 6, ujung.y + (acak(n + 84) - 0.5) * 3, ujung.z + (acak(n + 85) - 0.5) * 6);
        o.scale.setScalar(0.7 + acak(n + 86) * 0.8);
        o.rotation.set(0, acak(n + 87) * 6.28, 0);
        o.updateMatrix();
        tajukUlin.setMatrixAt(n, o.matrix);
        tajukUlin.setColorAt(n, c.set(["#24491d", "#35662f", "#4a7529"][n % 3]));
      }
    }
    scene.add(tajukUlin);
    for (let i = 0; i < 20; i++) {
      const sudut = (i / 20) * Math.PI * 2, lanjut = ((i + 1) / 20) * Math.PI * 2;
      const tiang = V(16 + Math.cos(sudut) * 5.6, 0, -28 + Math.sin(sudut) * 5.6);
      balok(0.2, 1.2, 0.2, "#8a6440", tiang.x, 0.6, tiang.z);
      kayuBulat(V(tiang.x, 1, tiang.z), V(16 + Math.cos(lanjut) * 5.6, 1, -28 + Math.sin(lanjut) * 5.6), 0.05, 0.05, bahanKayu("#8a6440"));
    }

    // rumah pohon
    for (const x of [-17, -11]) for (const z of [-71, -65]) balok(0.5, 6, 0.5, "#4f3823", x, 3, z);
    balok(8, 0.35, 8, "#8a6440", -14, 6, -68);
    balok(4.5, 3, 4.5, "#a9794a", -15, 7.7, -69);
    balok(1.2, 2.1, 0.1, "#3d2a1a", -14.5, 7.25, -66.7);
    benda(new THREE.ConeGeometry(4.2, 2.6, 4), "#5d3b24", -15, 10.5, -69).rotation.y = Math.PI / 4;
    for (let i = 0; i <= 12; i++) balok(1.6, 0.14, 0.3, "#8a6440", -10.5, i * 0.5, -61 - i * 0.25);

    // tiang dan kabel listrik
    for (const x of [-48, -24, 24, 48]) {
      balok(0.35, 12, 0.35, "#4d4034", x, 6, 20);
      balok(0.2, 0.2, 2.4, "#4d4034", x, 11.6, 20);
    }
    for (const z of [19, 21]) balok(96, 0.04, 0.04, "#1d1d1d", 0, 11.7, z);

    // warung beratap biru di seberang jalan
    for (const x of [-25, -17]) for (const z of [21, 25]) balok(0.25, 3, 0.25, "#5a3f28", x, 1.5, z);
    balok(9.4, 0.2, 5.6, "#2f64b5", -21, 3.3, 23).rotation.x = -0.18;
    balok(8, 1.2, 0.3, "#6e5236", -21, 0.8, 21);
    balok(6.5, 0.8, 0.1, "#e9e4d4", -21, 2.5, 20.8);

    // orang utan Kalimantan: rambut panjang jingga, lengan panjang, pipi lebar
    const dahan = benda(new THREE.CylinderGeometry(0.28, 0.4, 10, 8), "#5a4630", -10, 11, 9);
    dahan.rotation.z = Math.PI / 2;
    benda(new THREE.CylinderGeometry(0.45, 0.75, 13, 8), "#5a4630", -15, 6.5, 9);
    const utan = new THREE.Group();
    utan.position.set(-10, 11, 9);
    utan.scale.setScalar(1.4);
    scene.add(utan);
    const bulu = "#a84a17", muka = "#3b2d2a", moncong = "#8d6e60";
    const helai: THREE.Matrix4[] = [];
    const bantu = new THREE.Object3D();
    const atas = new THREE.Vector3(0, 1, 0);
    let benih = 0;
    function rambut(pusat: THREE.Vector3, jari: THREE.Vector3, banyak: number, panjang: number) {
      for (let i = 0; i < banyak; i++) {
        benih += 3;
        const arah = new THREE.Vector3(acak(benih) - 0.5, acak(benih + 1) - 0.5, acak(benih + 2) - 0.5).normalize();
        const p = arah.clone().multiply(jari).add(pusat);
        const turun = arah.multiplyScalar(0.45).add(new THREE.Vector3(0, -1, 0)).normalize();
        const l = panjang * (0.6 + acak(benih + 3) * 0.8);
        bantu.position.copy(p).addScaledVector(turun, l / 2);
        bantu.quaternion.setFromUnitVectors(atas, turun);
        bantu.scale.set(1, l, 1);
        bantu.updateMatrix();
        helai.push(bantu.matrix.clone());
      }
    }
    function bulat(x: number, y: number, z: number, rx: number, ry: number, rz: number, warna: string) {
      const m = benda(new THREE.SphereGeometry(1, 20, 16), warna, x, y, z, utan);
      m.scale.set(rx, ry, rz);
      (m.material as THREE.MeshLambertMaterial).flatShading = false;
      return m;
    }
    function tungkai(titik: number[][], tebal: number, panjangRambut: number) {
      const kurva = new THREE.CatmullRomCurve3(titik.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      benda(new THREE.TubeGeometry(kurva, 24, tebal, 10), bulu, 0, 0, 0, utan);
      const r = new THREE.Vector3(tebal, tebal, tebal);
      for (let i = 0; i <= 14; i++) rambut(kurva.getPoint(i / 15), r, 22, panjangRambut);
      // telapak dan jari-jari gelap
      const ujung = kurva.getPoint(1);
      bulat(ujung.x, ujung.y, ujung.z, 0.22, 0.26, 0.2, muka);
      for (let j = -1.5; j <= 1.5; j++) {
        const jari = benda(new THREE.CapsuleGeometry(0.055, 0.3, 3, 6), muka, ujung.x + j * 0.11, ujung.y + 0.2, ujung.z + 0.12, utan);
        jari.rotation.x = 0.7;
      }
    }
    // badan dan perut
    bulat(0, -2.7, 0, 0.82, 1.05, 0.68, bulu);
    rambut(new THREE.Vector3(0, -2.6, 0), new THREE.Vector3(0.85, 1, 0.66), 650, 0.55);
    // lengan sangat panjang menggenggam dahan, kaki pendek tertekuk
    tungkai([[-0.65, -2.1, 0], [-1.45, -1.6, 0.15], [-1.5, -0.7, 0.1], [-1.35, 0, 0]], 0.24, 0.75);
    tungkai([[0.65, -2.1, 0], [1.6, -1.9, 0.2], [2, -0.9, 0.1], [2.1, 0, 0]], 0.24, 0.75);
    tungkai([[-0.45, -3.4, 0.1], [-1.15, -3.5, 0.6], [-1.1, -4.3, 0.55]], 0.25, 0.4);
    tungkai([[0.45, -3.4, 0.1], [1.25, -3.1, 0.6], [1.5, -3.8, 0.8]], 0.25, 0.4);
    // kepala, bantalan pipi, wajah, moncong menonjol
    bulat(0, -1.35, 0.35, 0.55, 0.66, 0.5, bulu);
    rambut(new THREE.Vector3(0, -1.2, 0.2), new THREE.Vector3(0.55, 0.6, 0.45), 220, 0.3);
    for (const s of [-1, 1]) bulat(s * 0.52, -1.45, 0.62, 0.3, 0.55, 0.14, muka).rotation.z = s * 0.2;
    bulat(0, -1.35, 0.7, 0.42, 0.5, 0.2, muka);
    bulat(0, -1.67, 0.86, 0.33, 0.25, 0.24, moncong);
    bulat(0, -1.16, 0.84, 0.34, 0.09, 0.1, muka); // tonjolan alis
    for (const s of [-1, 1]) {
      bulat(s * 0.13, -1.29, 0.9, 0.065, 0.055, 0.04, "#160e0a");
      bulat(s * 0.115, -1.27, 0.94, 0.017, 0.017, 0.01, "#ffffff");
      bulat(s * 0.07, -1.55, 1.09, 0.035, 0.025, 0.02, "#2a1b16"); // lubang hidung
    }
    bulat(0, -1.76, 1.08, 0.21, 0.018, 0.03, "#3a241d"); // mulut
    bulat(0, -2.05, 0.55, 0.36, 0.3, 0.2, moncong); // kantong leher
    rambut(new THREE.Vector3(0, -1.9, 0.65), new THREE.Vector3(0.3, 0.12, 0.12), 80, 0.45); // janggut

    const kerucut = new THREE.ConeGeometry(0.03, 1, 4);
    const lebat = new THREE.InstancedMesh(kerucut, bahan("#ffffff"), helai.length);
    const jingga = ["#8e3a10", "#b4521b", "#cb6a26"], w = new THREE.Color();
    helai.forEach((m, i) => {
      lebat.setMatrixAt(i, m);
      lebat.setColorAt(i, w.set(jingga[Math.floor(acak(i + 31) * 3)]));
    });
    lebat.castShadow = true;
    utan.add(lebat);

    // rumput, bunga, dan batu
    const helaiRumput = mergeGeometries([-1, 0, 1].map((s) => {
      const g = new THREE.ConeGeometry(0.035, 0.7, 3).translate(0, 0.35, 0).rotateZ(-s * 0.35);
      return g.translate(s * 0.07, 0, s * 0.04);
    }));
    const tegak = helaiRumput.attributes.normal;
    for (let i = 0; i < tegak.count; i++) tegak.setXYZ(i, 0, 1, 0);
    const rumput = new THREE.InstancedMesh(helaiRumput, new THREE.MeshLambertMaterial(), 26000);
    for (let i = 0; i < 26000; i++) {
      const x = (acak(i + 900) - 0.5) * 90, z = -85 + acak(i + 901) * 122;
      const kosong = Math.abs(x) < 3.7 || (z > 7.5 && z < 20.5) || (z > -59 && z < -45);
      o.position.set(x, 0, z);
      o.rotation.set(0, acak(i + 902) * 6.28, 0);
      o.scale.setScalar(kosong ? 0 : 0.6 + acak(i + 903));
      o.updateMatrix();
      rumput.setMatrixAt(i, o.matrix);
      rumput.setColorAt(i, c.set(["#8fae42", "#a9c255", "#c9c873", "#6f9434"][i % 4]));
    }
    rumput.receiveShadow = true;
    scene.add(rumput);
    for (let i = 0; i < 260; i++) {
      const x = (acak(i + 950) - 0.5) * 70, z = -80 + acak(i + 951) * 112;
      if (Math.abs(x) < 4 || (z > 7 && z < 21)) continue;
      if (i % 2) benda(new THREE.DodecahedronGeometry(0.15 + acak(i) * 0.35), "#8a8a86", x, 0.1, z);
      else benda(new THREE.SphereGeometry(0.09, 8, 6), i % 4 ? "#f4f1e4" : "#f2c230", x, 0.55, z);
    }

    // tanjakan menuju jembatan
    for (let i = 0; i <= 6; i++) {
      balok(2.6, 0.14, 0.7, "#80593a", 0, 0.45 + i * 0.29, -41 - i * 0.65);
      balok(2.6, 0.14, 0.7, "#80593a", 0, 0.1 + i * 0.35, -63.2 + i * 0.65);
    }
    // ---------- hutan jauh di perbukitan ----------
    const jauh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), 2800);
    for (let i = 0; i < 2800; i++) {
      const a = acak(i + 1100) * 6.28, d = 76 + acak(i + 1101) * 72, x = Math.cos(a) * d, z = -30 + Math.sin(a) * d;
      const sk = Math.abs(z - 14) < 9 && Math.abs(x) < 90 ? 0 : 2 + acak(i + 1102) * 2.5;
      o.position.set(x, bukit(x, z) + sk, z);
      o.rotation.set(0, acak(i) * 6.28, 0);
      o.scale.set(sk, sk * (1 + acak(i + 1103)), sk);
      o.updateMatrix();
      jauh.setMatrixAt(i, o.matrix);
      jauh.setColorAt(i, c.set(hijau[i % 4]));
    }
    scene.add(jauh);

    // ---------- pakis di kiri kanan jalur ----------
    const pelepah = mergeGeometries(Array.from({ length: 9 }, (_, i) => {
      const d = new THREE.PlaneGeometry(2.2, 0.5, 10, 2).translate(1.1, 0, 0).rotateX(-Math.PI / 2);
      const p = d.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const u = p.getX(k) / 2.2;
        p.setZ(k, p.getZ(k) * Math.sin(Math.PI * Math.min(u * 0.9 + 0.08, 1)));
        p.setY(k, u * 1.8 - u * u * 1.6);
      }
      return d.rotateY((i / 9) * Math.PI * 2);
    }));
    pelepah.computeVertexNormals();
    const pakis = new THREE.InstancedMesh(pelepah, berangin(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: "#0b1605" })), 700);
    for (let i = 0; i < 700; i++) {
      const x = (acak(i + 1200) < 0.5 ? -1 : 1) * (3.2 + acak(i + 1201) * 22), z = -85 + acak(i + 1202) * 90;
      const kosong = (z > -61 && z < -43) || Math.hypot(x - 16, z + 28) < 6;
      o.position.set(x, 0.1, z);
      o.rotation.set(0, acak(i + 1203) * 6.28, 0);
      o.scale.setScalar(kosong ? 0 : 0.35 + acak(i + 1204) * 0.7);
      o.updateMatrix();
      pakis.setMatrixAt(i, o.matrix);
      pakis.setColorAt(i, c.set(["#578a2b", "#76a838", "#3f7326"][i % 3]));
    }
    scene.add(pakis);

    // ---------- liana, batang tumbang, dan jamur ----------
    const bahanLiana = new THREE.MeshLambertMaterial({ color: "#4d4a2c" });
    batangKena.filter(([x]) => Math.abs(x) < 16).slice(0, 30).forEach(([x, z], i) => {
      const sisi = x < 0 ? 1 : -1;
      const kurva = new THREE.CatmullRomCurve3([V(x, 9, z), V(x + sisi * 1.2, 5, z + 0.5), V(x + sisi * 2, 6.5 + acak(i), z + 1.5), V(x + sisi * 0.5, 0, z + 2)]);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(kurva, 24, 0.05 + acak(i + 5) * 0.06, 5), bahanLiana));
    });
    for (const [x, z, a] of [[-7, -18, 0.6], [7.5, -4, -0.9], [-8, -36, 0.2]]) {
      const ax = Math.cos(a) * 2.5, az = Math.sin(a) * 2.5;
      kayuBulat(V(x - ax, 0.45, z - az), V(x + ax, 0.45, z + az), 0.55, 0.4, bahanKulit("#6f5a42"));
      for (let i = 0; i < 8; i++) {
        const u = (acak(i + x + 50) - 0.5) * 1.6;
        benda(new THREE.SphereGeometry(0.1 + acak(i + 9) * 0.14, 8, 5, 0, 6.29, 0, 1.57), i % 2 ? "#d9822b" : "#e9dfc6", x + ax * u, 0.92, z + az * u).scale.y = 0.6;
      }
    }

    // ---------- suasana: sinar matahari, kabut, daun gugur ----------
    const gradasi = lukis(128, (g) => {
      const gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, "rgba(255,240,190,0)"); gr.addColorStop(0.5, "rgba(255,240,190,1)"); gr.addColorStop(1, "rgba(255,240,190,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const bahanSinar = new THREE.MeshBasicMaterial({ map: gradasi, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < 12; i++) {
      const sinar = new THREE.Mesh(new THREE.PlaneGeometry(1.5 + acak(i + 1300) * 2.5, 26), bahanSinar);
      sinar.position.set((acak(i + 1301) - 0.5) * 34, 10, -75 + acak(i + 1302) * 70);
      sinar.rotation.set(-0.3, acak(i + 1303) - 0.5, -0.45);
      scene.add(sinar);
    }
    const asap = lukis(128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(230,240,232,0.8)"); gr.addColorStop(1, "rgba(230,240,232,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    const kabut = Array.from({ length: 16 }, (_, i) => {
      const kb = new THREE.Sprite(new THREE.SpriteMaterial({ map: asap, transparent: true, opacity: 0.18, depthWrite: false }));
      kb.position.set((acak(i + 1400) - 0.5) * 70, 1 + acak(i + 1401) * 2, -59 + acak(i + 1402) * 14);
      kb.scale.set(10 + acak(i + 1403) * 10, 3.5, 1);
      scene.add(kb);
      return kb;
    });
    const gugur = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 5).scale(1, 0.55, 1),
      new THREE.MeshLambertMaterial({ color: "#c6a43e", side: THREE.DoubleSide }), 140);
    gugur.frustumCulled = false;
    scene.add(gugur);

    // ---------- kupu-kupu ----------
    const geoSayap = new THREE.CircleGeometry(1, 12).scale(0.5, 0.5, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2);
    function sayapKepak(induk: THREE.Object3D, lebar: number, dalam: number, warna: string) {
      return [1, -1].map((sisi) => {
        const poros = new THREE.Group();
        const m = new THREE.Mesh(geoSayap, new THREE.MeshLambertMaterial({ color: warna, side: THREE.DoubleSide }));
        m.scale.set(lebar, 1, dalam);
        poros.add(m);
        poros.scale.x = sisi;
        induk.add(poros);
        return poros;
      });
    }
    const kupu = Array.from({ length: 16 }, (_, i) => {
      const g = new THREE.Group();
      scene.add(g);
      return { g, sayap: sayapKepak(g, 0.25, 0.3, ["#f2b824", "#4db6e8", "#ffffff", "#e8702a"][i % 4]),
        x: (acak(i + 1500) - 0.5) * 10, y: 1.2 + acak(i + 1501) * 2.5, z: 2 - acak(i + 1502) * 44 };
    });

    // ---------- burung enggang: paruh besar, tanduk, ekor putih bergaris hitam ----------
    function enggang(skala: number, terbangDia: boolean) {
      const g = new THREE.Group();
      g.scale.setScalar(skala);
      scene.add(g);
      const hitam = "#161514";
      const lonjong = (w: string, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
        const m = benda(new THREE.SphereGeometry(1, 16, 12), w, x, y, z, g);
        m.scale.set(rx, ry, rz);
        return m;
      };
      lonjong(hitam, 0, 0, 0, 0.34, 0.36, 0.7);
      lonjong("#f2eee4", 0, -0.18, -0.25, 0.25, 0.22, 0.4); // perut putih
      lonjong(hitam, 0, 0.38, 0.5, 0.17, 0.3, 0.19).rotation.x = 0.5; // leher
      lonjong(hitam, 0, 0.62, 0.68, 0.21, 0.2, 0.23);
      for (const sisi of [-1, 1]) lonjong("#c62f1e", sisi * 0.17, 0.66, 0.78, 0.05, 0.05, 0.05); // mata
      const lengkungParuh = (y: number, r: number, w: string, pj: number) => {
        const bentuk = new THREE.ConeGeometry(r, pj, 10, 6).rotateX(Math.PI / 2);
        const p = bentuk.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getZ(i) / pj + 0.5;
          p.setY(i, p.getY(i) - u * u * 0.22);
        }
        bentuk.computeVertexNormals();
        benda(bentuk, w, 0, y, 0.84 + pj / 2, g);
      };
      lengkungParuh(0.6, 0.13, "#f4c531", 0.85);
      lengkungParuh(0.74, 0.11, "#e8701c", 0.5); // tanduk di atas paruh
      for (const [w, z, pj] of [["#f2eee4", -0.95, 0.5], [hitam, -1.32, 0.28], ["#f2eee4", -1.6, 0.3]] as const)
        benda(new THREE.BoxGeometry(0.34, 0.05, pj), w, 0, -0.02, z, g);
      let sayap: THREE.Group[] = [];
      if (terbangDia) {
        sayap = sayapKepak(g, 2, 0.8, hitam);
      } else {
        for (const sisi of [-1, 1]) {
          lonjong("#232220", sisi * 0.31, 0.03, -0.1, 0.07, 0.24, 0.62);
          benda(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 6), "#6b6252", sisi * 0.13, -0.42, 0.05, g); // kaki
        }
      }
      return { g, sayap };
    }
    // sepasang enggang bertengger dekat jalur
    kayuBulat(V(11, 5.6, -13), V(3.8, 4.9, -11.6), 0.3, 0.14, bahanKulit("#6f5a42"));
    kayuBulat(V(11.3, 0, -13.2), V(11, 9, -13), 0.55, 0.4, bahanKulit("#8d7a62"));
    const bertengger = [[4.6, 5.53, -11.75, 0.9, -0.9], [6.3, 5.66, -12.1, 0.75, 0.5]].map(([x, y, z, sk, arah]) => {
      const e = enggang(sk, false);
      e.g.position.set(x, y, z);
      e.g.rotation.y = arah;
      return e;
    });
    const terbangEnggang = [0, 1, 2].map(() => enggang(1.2, true));

    const lantai = (x: number, z: number) => {
      if (Math.abs(x) > 42 || z < -90 || z > 32) return null;
      if (Math.abs(x) < 1.2 && z <= -41 && z >= -63) {
        if (z > -45) return THREE.MathUtils.lerp(0.45, 2.27, (-41 - z) / 4);
        if (z < -59) return THREE.MathUtils.lerp(0.1, 2.27, (z + 63) / 4);
        return 2.27 - Math.sin(((z + 45) / -14) * Math.PI) * 0.8;
      }
      if (z < -45.5 && z > -58.5) return null; // sungai
      if (z > 5.5 && z < 6.5 && Math.abs(x) > 1.8) return null; // pagar
      if (Math.hypot(x - 16, z + 28) < 5.8) return null; // ulin
      if (batangKena.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.7)) return null;
      return Math.abs(x) < 2.1 && z < 4.3 && z > -45 ? 0.38 : 0.1;
    };
    const karakter = buatPemain(scene, camera, kontrol, lantai, [0, 0.38, 2], jenis);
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
      setAktif(i);
    };
    kontrol.addEventListener("start", () => { bergerak = false; });

    jalanJalan.current = () => {
      bergerak = false;
      karakter.mulai();
      setAktif(-1);
    };
    let sebelum = 0;

    renderer.setAnimationLoop((ms) => {
      air.uniforms.uWaktu.value = ms / 1000;
      karakter.update(Math.min((ms - sebelum) / 1000, 0.05));
      sebelum = ms;
      if (bergerak) {
        camera.position.lerp(tujuan, 0.05);
        kontrol.target.lerp(pandang, 0.05);
        if (camera.position.distanceTo(tujuan) < 0.1) bergerak = false;
      }
      utan.rotation.z = Math.sin(ms / 900) * 0.05;
      const t = ms / 1000;
      waktu.value = t;
      for (let i = 0; i < 140; i++) {
        const v = 0.5 + acak(i + 1600);
        o.position.set((acak(i + 1601) - 0.5) * 30 + Math.sin(t * v + i), 14 - ((acak(i + 1602) * 14 + t * v) % 14), 4 - acak(i + 1603) * 70 + Math.cos(t * 0.7 + i));
        o.rotation.set(t * v + i, t + i, i);
        o.scale.setScalar(1);
        o.updateMatrix();
        gugur.setMatrixAt(i, o.matrix);
      }
      gugur.instanceMatrix.needsUpdate = true;
      kupu.forEach((k, i) => {
        const a = t * 0.6 + i * 2;
        k.g.position.set(k.x + Math.cos(a) * 1.4, k.y + Math.sin(t * 2 + i) * 0.35, k.z + Math.sin(a * 1.3) * 1.4);
        k.g.rotation.y = -a;
        k.sayap.forEach((s, j) => (s.rotation.z = (j ? -1 : 1) * Math.sin(t * 14 + i) * 0.9));
      });
      terbangEnggang.forEach((e, i) => {
        const a = t * 0.2 + i * 0.45;
        e.g.position.set(Math.cos(a) * 24, 19 + Math.sin(t * 0.7 + i) * 1.2 + i * 1.3, -22 + Math.sin(a) * 30);
        e.g.rotation.y = Math.atan2(-Math.sin(a) * 24, Math.cos(a) * 30);
        e.sayap.forEach((s, j) => (s.rotation.z = (j ? -1 : 1) * Math.sin(t * 4 + i) * 0.55));
      });
      bertengger.forEach((e, i) => (e.g.rotation.x = Math.max(0, Math.sin(t * 0.9 + i * 2)) * 0.12));
      kabut.forEach((kb, i) => (kb.position.x += Math.sin(t * 0.15 + i) * 0.008));
      kontrol.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      pengamat.disconnect();
      kontrol.dispose();
      karakter.lepasKontrol();
      peta.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
          obj.geometry.dispose();
          ([] as THREE.Material[]).concat(obj.material).forEach((m) => m.dispose());
        }
      });
      tekstur.dispose();
      aspal.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">{aktif < 0 ? "Jalan: WASD atau panah. Lari: Shift. Geser mouse untuk memutar kamera." : TUR[aktif].teks}</p>
        {aktif < 0 && (
          <div className="flex gap-1">
            {[["KeyA", "◀"], ["KeyW", "▲"], ["KeyS", "▼"], ["KeyD", "▶"]].map(([kode, ikon]) => (
              <button key={kode} aria-label={kode} className="h-10 w-10 touch-none select-none rounded-lg bg-black/60 text-white"
                onPointerDown={() => pemain.current?.tekan(kode, true)}
                onPointerUp={() => pemain.current?.tekan(kode, false)}
                onPointerLeave={() => pemain.current?.tekan(kode, false)}
                onPointerCancel={() => pemain.current?.tekan(kode, false)}>
                {ikon}
              </button>
            ))}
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