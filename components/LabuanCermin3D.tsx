"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";

const TUR = [
  { nama: "Danau", kamera: [20, 17, 36], lihat: [-8, 1, -4], teks: "Danau Labuan Cermin di Biduk-Biduk, Berau, terkenal karena airnya yang sangat jernih." },
  { nama: "Dermaga apung", kamera: [-5, 7, 22], lihat: [-21, 1, 4], teks: "Pengunjung bersiap berenang di dermaga apung." },
  { nama: "Hutan", kamera: [2, 6, 8], lihat: [10, 8, -28], teks: "Hutan lebat mengelilingi danau dan terpantul di permukaan air." },
  { nama: "Enggang", kamera: [-19, 11.5, 7], lihat: [-23.5, 10.2, -0.6], teks: "Burung enggang, burung berparuh besar yang dihormati masyarakat Dayak." },
  { nama: "Lapisan air", kamera: [4, 24, 14], lihat: [0, -3, -2], teks: "Lapisan atas berair tawar, lapisan bawah berair asin." },
];

export default function LabuanCermin3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const jalanJalan = useRef<() => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const [aktif, setAktif] = useState(0); // -1 = mode jalan kaki

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#cfe0e8", 90, 260);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 600);
    camera.position.fromArray(TUR[0].kamera);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // HD
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 8;
    kontrol.maxDistance = 100;
    kontrol.maxPolarAngle = Math.PI / 2.15;

    scene.add(createRealisticSky({ coverage: 0.65 }));
    scene.add(new THREE.HemisphereLight("#eaf6ff", "#4a6a36", 2));
    const matahari = new THREE.DirectionalLight("#fff0c4", 2.6);
    matahari.position.set(20, 45, 28);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(4096, 4096);
    matahari.shadow.bias = -0.0005;
    matahari.shadow.normalBias = 0.04;
    Object.assign(matahari.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, far: 160 });
    scene.add(matahari);

    const acak = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const o = new THREE.Object3D(), c = new THREE.Color();
    function benda(g: THREE.BufferGeometry, warna: string, x: number, y: number, z: number, induk: THREE.Object3D = scene) {
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: warna }));
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      induk.add(m);
      return m;
    }
    const balok = (l: number, t: number, p: number, w: string, x: number, y: number, z: number, induk?: THREE.Object3D) =>
      benda(new THREE.BoxGeometry(l, t, p), w, x, y, z, induk);
    const bola = (r: number) => new THREE.SphereGeometry(r, 20, 14);
    function batang(a: number[], b: number[], r: number, w: string) {
      const awal = new THREE.Vector3().fromArray(a), arah = new THREE.Vector3().fromArray(b).sub(awal);
      const m = benda(new THREE.CylinderGeometry(r * 0.7, r, arah.length(), 12), w, 0, 0, 0);
      m.position.copy(awal).addScaledVector(arah, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.normalize());
    }

    // daratan: dasar danau, tepian, jalan setapak keliling, lalu bukit
    const jarak = (x: number, z: number) => Math.hypot(x / 32, z / 26);
    const tepiLapang = (x: number, z: number) => x > -47 && x < -29 && z > -5 && z < 13;
    function tinggi(x: number, z: number) {
      const e = jarak(x, z);
      if (tepiLapang(x, z) && e > 1) return 0.8;
      return THREE.MathUtils.lerp(-5, 0.8, THREE.MathUtils.smoothstep(e, 0.72, 1.06)) + Math.max(0, e - 1.5) * 9;
    }
    const tanah = new THREE.PlaneGeometry(260, 260, 320, 320).rotateX(-Math.PI / 2);
    const pos = tanah.attributes.position as THREE.BufferAttribute;
    const warna = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = tinggi(x, z), e = jarak(x, z);
      pos.setY(i, y);
      const jalur = Math.abs(e - 1.25) < 0.045;
      c.set(y < -0.3 ? "#b9b48a" : jalur ? "#a98455" : e < 1.08 ? "#766a4c" : "#456a27").multiplyScalar(0.85 + acak(i) * 0.3);
      warna.set([c.r, c.g, c.b], i * 3);
    }
    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    tanah.computeVertexNormals();
    const daratan = new THREE.Mesh(tanah, new THREE.MeshLambertMaterial({ vertexColors: true }));
    daratan.receiveShadow = true;
    scene.add(daratan);
    // batu tepian, batu dasar, dan kayu tenggelam
    for (let i = 0; i < 520; i++) {
      const a = acak(i + 1) * Math.PI * 2, e = i < 320 ? 1 + acak(i + 2) * 0.07 : acak(i + 2) * 0.85;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      if (tepiLapang(x, z)) continue;
      benda(new THREE.DodecahedronGeometry(0.25 + acak(i + 3) * 0.8, 1), ["#8a8770", "#a39d80", "#656e50"][i % 3], x, tinggi(x, z), z).scale.y = 0.6;
    }
    for (let i = 0; i < 7; i++) {
      const x = (acak(i + 30) - 0.5) * 40, z = (acak(i + 31) - 0.5) * 30;
      batang([x, -4.6, z], [x + 5, -3.8, z + 2], 0.3, "#5a4a32");
    }

    // air cermin: pantulan asli yang beriak dan tembus pandang
    const air = new Reflector(new THREE.CircleGeometry(1, 128), {
      textureWidth: 2048,
      textureHeight: 2048,
      multisample: 4,
      shader: {
        name: "AirCermin",
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uWaktu: { value: 0 } },
        vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 p;
          void main(){ vUv = textureMatrix*vec4(position,1.0); p = (modelMatrix*vec4(position,1.0)).xyz;
          gl_Position = projectionMatrix*viewMatrix*vec4(p,1.0); }`,
        fragmentShader: `uniform sampler2D tDiffuse; uniform float uWaktu; varying vec4 vUv; varying vec3 p;
          void main(){
            vec2 g = vec2(0.0);
            for(int i=0;i<6;i++){
              float f = float(i), a = f*2.4; vec2 d = vec2(cos(a), sin(a)); float k = 0.7+f*0.8;
              g += d*cos(dot(p.xz,d)*k + uWaktu*(0.8+f*0.35))*0.035/(1.0+f*0.4);
            }
            vec4 uv = vUv; uv.xy += g*uv.w*0.18;
            vec3 pantul = texture2DProj(tDiffuse, uv).rgb;
            vec3 v = normalize(cameraPosition - p);
            vec3 n = normalize(vec3(-g.x,1.0,-g.y));
            float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
            float tengah = 1.0 - smoothstep(0.55, 1.0, length(vec2(p.x/32.0, p.z/26.0)));
            vec3 toska = mix(vec3(0.03,0.36,0.29), vec3(0.0,0.24,0.32), tengah);
            vec3 col = mix(toska, pantul, clamp(0.3 + fr, 0.0, 0.85));
            col += vec3(1.0,0.95,0.8) * pow(max(dot(reflect(-normalize(vec3(20.0,45.0,28.0)),n),v),0.0), 160.0);
            gl_FragColor = vec4(col, clamp(0.42 + 0.25*tengah + fr, 0.0, 0.96));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      },
    });
    air.rotation.x = -Math.PI / 2;
    air.scale.set(33.6, 27.3, 1);
    const bahanAir = air.material as THREE.ShaderMaterial;
    bahanAir.transparent = true;
    scene.add(air);

    // hutan lebat: batang tinggi, tajuk daun, semak, dan pakis
    const kanvas = document.createElement("canvas");
    kanvas.width = kanvas.height = 512;
    const g = kanvas.getContext("2d")!;
    for (let i = 0; i < 320; i++) {
      const a = acak(i + 5) * 6.28, r = Math.sqrt(acak(i + 6)) * 220;
      g.fillStyle = ["#ffffff", "#d8e8c8", "#bcd0a6", "#eef6d8"][i % 4];
      g.beginPath();
      g.ellipse(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 32, 13, acak(i + 7) * 3.14, 0, 6.29);
      g.fill();
    }
    const gambarDaun = new THREE.CanvasTexture(kanvas);
    gambarDaun.colorSpace = THREE.SRGBColorSpace;
    gambarDaun.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const kartu = mergeGeometries([0, 1, 2].map((i) => new THREE.PlaneGeometry(2.2, 2.2).rotateX(-0.45).rotateY((i * Math.PI) / 3)));
    const atas = kartu.attributes.normal;
    for (let i = 0; i < atas.count; i++) atas.setXYZ(i, 0, 1, 0);
    const hijau = ["#3f7326", "#578a2b", "#76a838", "#9cbf48", "#4a7d30"];
    const bahanDaun = new THREE.MeshLambertMaterial({ map: gambarDaun, alphaTest: 0.5, side: THREE.DoubleSide, emissive: "#14240a" });
    const daun = new THREE.InstancedMesh(kartu, bahanDaun, 15000);
    const kayu = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 1, 1, 10), new THREE.MeshLambertMaterial({ color: "#8f7f68" }), 520);
    const pohonKena: [number, number][] = [];
    let n = 0;
    function rimbun(x: number, y: number, z: number, s: number) {
      if (n >= 15000) return;
      o.position.set(x, y, z);
      o.rotation.set(0, acak(n) * 6.28, 0);
      o.scale.setScalar(s);
      o.updateMatrix();
      daun.setMatrixAt(n, o.matrix);
      daun.setColorAt(n, c.set(hijau[Math.floor(acak(n + 9) * 5)]));
      n++;
    }
    // semak di tepi air
    for (let i = 0; i < 1400; i++) {
      const a = (i / 1400) * Math.PI * 2, e = 1.04 + acak(i + 40) * 0.1;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      if (!tepiLapang(x, z)) rimbun(x, tinggi(x, z) + acak(i + 41), z, 0.45 + acak(i + 42) * 0.5);
    }
    for (let i = 0; i < 520; i++) {
      const a = acak(i + 50) * Math.PI * 2, e = 1.15 + acak(i + 51) * 0.85;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      const lapang = tepiLapang(x, z) || (x < -30 && z > -10 && z < 20) || Math.abs(e - 1.25) < 0.08;
      const t = lapang ? 0 : 7 + acak(i + 52) * 12;
      const y = tinggi(x, z);
      o.position.set(x, y + t / 2, z);
      o.rotation.set(0, 0, 0);
      o.scale.set(t ? 0.3 : 0, t, t ? 0.3 : 0);
      o.updateMatrix();
      kayu.setMatrixAt(i, o.matrix);
      if (!t) continue;
      pohonKena.push([x, z]);
      for (let j = 0; j < 24; j++) {
        const k = i * 24 + j, bawah = j > 18; // daun rambat di batang
        rimbun(x + (acak(k + 1) - 0.5) * (bawah ? 1 : 4.5), y + (bawah ? acak(k + 2) * t : t - acak(k + 2) * 3.5),
          z + (acak(k + 3) - 0.5) * (bawah ? 1 : 4.5), bawah ? 0.5 : 0.8 + acak(k + 4) * 0.9);
      }
    }
    daun.count = n;
    kayu.castShadow = daun.castShadow = true;
    scene.add(kayu, daun);

    // hutan jauh sampai ke ujung map
    const jauh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ flatShading: true }), 5000);
    for (let i = 0; i < 5000; i++) {
      const a = acak(i + 500) * Math.PI * 2, e = 1.9 + acak(i + 501) * 2.1;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      const s = 2 + acak(i + 502) * 2.5;
      o.position.set(x, tinggi(x, z) + s, z);
      o.rotation.set(0, acak(i) * 6.28, 0);
      o.scale.set(s, s * 1.5, s);
      o.updateMatrix();
      jauh.setMatrixAt(i, o.matrix);
      jauh.setColorAt(i, c.set(hijau[i % 5]).multiplyScalar(0.8));
    }
    scene.add(jauh);

    const pelepah = mergeGeometries(Array.from({ length: 7 }, (_, i) => {
      const d = new THREE.PlaneGeometry(2.6, 0.55, 8, 1).translate(1.3, 0, 0).rotateX(-Math.PI / 2);
      const p = d.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const u = p.getX(k) / 2.6;
        p.setZ(k, p.getZ(k) * (1 - u));
        p.setY(k, u * 1.8 - u * u * 1.9);
      }
      return d.rotateY((i / 7) * Math.PI * 2);
    }));
    pelepah.computeVertexNormals();
    const pakis = new THREE.InstancedMesh(pelepah, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 900);
    for (let i = 0; i < 900; i++) {
      const a = acak(i + 70) * Math.PI * 2, e = i < 420 ? 1.05 + acak(i + 71) * 0.1 : 1.34 + acak(i + 71) * 0.5;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      o.position.set(x, tinggi(x, z) + 0.2, z);
      o.rotation.set(0, acak(i) * 6.28, 0);
      o.scale.setScalar(tepiLapang(x, z) ? 0 : 0.4 + acak(i + 72) * 0.6);
      o.updateMatrix();
      pakis.setMatrixAt(i, o.matrix);
      pakis.setColorAt(i, c.set(["#6fa334", "#8fbc44", "#c2b366"][i % 7 ? i % 2 : 2]));
    }
    scene.add(pakis);
    // rumput
    const rumput = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.6, 3).translate(0, 0.3, 0), new THREE.MeshLambertMaterial(), 16000);
    for (let i = 0; i < 16000; i++) {
      const a = acak(i + 900) * Math.PI * 2, e = 1.08 + acak(i + 901) * 0.6;
      const x = Math.cos(a) * 32 * e, z = Math.sin(a) * 26 * e;
      o.position.set(x, tinggi(x, z), z);
      o.rotation.set((acak(i) - 0.5) * 0.5, 0, (acak(i + 1) - 0.5) * 0.5);
      o.scale.setScalar(tepiLapang(x, z) || Math.abs(e - 1.25) < 0.05 ? 0 : 0.5 + acak(i + 902));
      o.updateMatrix();
      rumput.setMatrixAt(i, o.matrix);
      rumput.setColorAt(i, c.set(["#8fae42", "#a9c255", "#c9c873", "#6f9434"][i % 4]));
    }
    scene.add(rumput);
    // pohon besar dengan dahan menaungi dermaga
    batang([-36, 0.5, -7], [-31, 9, -4], 1.1, "#8d8470");
    batang([-31, 9, -4], [-19, 9.5, 1], 0.55, "#8d8470");
    batang([-31, 9, -4], [-27, 14, 3], 0.45, "#8d8470");
    for (let i = 0; i < 260; i++) {
      const m = benda(new THREE.CircleGeometry(0.55, 8), hijau[i % 5],
        -31 + acak(i + 80) * 14, 11.5 + acak(i + 81) * 3, -5 + acak(i + 82) * 9);
      m.scale.y = 0.5;
      m.rotation.set(-Math.PI / 2 + (acak(i) - 0.5), 0, acak(i + 1) * 6.28);
      (m.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
    }

    // burung enggang: paruh lengkung, tanduk, ekor putih bergaris hitam
    function enggang(skala: number, terbangDia: boolean) {
      const e = new THREE.Group();
      e.scale.setScalar(skala);
      scene.add(e);
      const hitam = "#161514", putih = "#f2eee4";
      const lonjong = (w: string, x: number, y: number, z: number, rx: number, ry: number, rz: number) =>
        benda(bola(1).scale(rx, ry, rz), w, x, y, z, e);
      lonjong(hitam, 0, 0, 0, 0.34, 0.36, 0.72);
      lonjong(putih, 0, -0.18, -0.25, 0.25, 0.22, 0.4);
      lonjong(hitam, 0, 0.36, 0.52, 0.17, 0.3, 0.19).rotation.x = 0.5;
      lonjong(hitam, 0, 0.62, 0.68, 0.21, 0.2, 0.23);
      for (const s of [-1, 1]) lonjong("#c62f1e", s * 0.18, 0.67, 0.78, 0.05, 0.05, 0.05);
      const paruh = (y: number, r: number, w: string, pj: number, lentik: number) => {
        const bentuk = new THREE.ConeGeometry(r, pj, 14, 10).rotateX(Math.PI / 2);
        const p = bentuk.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getZ(i) / pj + 0.5;
          p.setY(i, p.getY(i) + u * u * lentik);
        }
        bentuk.computeVertexNormals();
        benda(bentuk, w, 0, y, 0.82 + pj / 2, e);
      };
      paruh(0.6, 0.14, "#f4c531", 0.95, -0.25);
      paruh(0.77, 0.12, "#e8701c", 0.6, 0.2);
      for (const [w, z, pj] of [[putih, -0.95, 0.5], [hitam, -1.32, 0.26], [putih, -1.62, 0.34]] as const)
        balok(0.4, 0.05, pj, w, 0, -0.02, z, e);
      let sayap: THREE.Group[] = [];
      if (terbangDia) {
        const bulu = new THREE.Shape().moveTo(0, -0.45).quadraticCurveTo(1.2, -0.75, 2.3, -0.3)
          .lineTo(2.85, -0.15).lineTo(2.3, -0.02).lineTo(2.75, 0.18).lineTo(2.15, 0.22).lineTo(2.5, 0.52)
          .lineTo(1.85, 0.45).quadraticCurveTo(1, 0.8, 0, 0.5);
        const pita = new THREE.Shape().moveTo(0, 0.18).lineTo(1.9, 0.12).lineTo(1.85, 0.38).quadraticCurveTo(1, 0.6, 0, 0.42);
        sayap = [1, -1].map((s) => {
          const poros = new THREE.Group();
          poros.scale.x = s;
          e.add(poros);
          [[bulu, hitam, 0.12], [pita, putih, 0.135]].forEach(([bentuk, w, y]) => {
            const m = benda(new THREE.ShapeGeometry(bentuk as THREE.Shape).rotateX(-Math.PI / 2), w as string, 0.15, y as number, 0, poros);
            (m.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
          });
          return poros;
        });
      } else {
        for (const s of [-1, 1]) {
          lonjong("#232220", s * 0.31, 0.03, -0.1, 0.07, 0.24, 0.64);
          benda(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 6), "#6b6252", s * 0.13, -0.42, 0.05, e);
        }
      }
      return { e, sayap };
    }
    // sepasang bertengger di dahan, lima terbang mengelilingi danau
    enggang(1.1, false).e.position.set(-23, 10.4, -0.7);
    enggang(0.9, false).e.position.set(-25, 10.25, -1.5);
    const kawanan = [0, 1, 2, 3, 4].map((i) => enggang(i < 2 ? 1.6 : 1.2, true));

    // dermaga apung dari kotak plastik biru dan oranye
    for (let x = -29; x < -12; x += 1)
      for (let z = -2; z < 10; z += 1) {
        const pinggir = x < -28 || x > -14 || z < -1 || z > 8;
        balok(0.95, 0.45, 0.95, pinggir ? "#ee6a1f" : "#2455c4", x + 0.5, 0.15, z + 0.5);
        if ((x + z) % 2 === 0) benda(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), "#b9c2cf", x + 0.5, 0.4, z + 0.5);
      }
    // jembatan kayu berpegangan kuning
    for (let i = 0; i <= 22; i++) {
      const x = -39.5 + i * 0.5, y = THREE.MathUtils.lerp(0.95, 0.4, i / 22);
      balok(0.45, 0.14, 2.4, "#7a5a38", x, y, 3);
      if (i % 4 === 0) for (const z of [1.8, 4.2]) balok(0.18, 1.3, 0.18, "#d9a821", x, y + 0.65, z);
    }
    for (const z of [1.8, 4.2]) batang([-39.5, 2.2, z], [-28.5, 1.65, z], 0.1, "#e8b923");

    // pengunjung
    const baju = ["#c0392b", "#2980b9", "#8e44ad", "#27ae60", "#d35400", "#34495e"];
    function orang(x: number, y: number, z: number, i: number, duduk: boolean, pelampung: boolean) {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      p.rotation.y = acak(i + 3) * 2 + 0.6;
      scene.add(p);
      const h = duduk ? 0 : 0.55;
      for (const s of [-1, 1]) {
        const kaki = benda(new THREE.CapsuleGeometry(0.12, 0.6, 4, 10), "#2b2f3a", s * 0.16, h ? 0.4 : 0.12, h ? 0 : 0.35, p);
        if (duduk) kaki.rotation.x = Math.PI / 2;
        benda(new THREE.CapsuleGeometry(0.08, 0.5, 4, 10), "#c98d63", s * 0.38, 0.55 + h, 0, p).rotation.z = s * 0.3;
      }
      benda(new THREE.CapsuleGeometry(0.25, 0.35, 6, 14), baju[i % 6], 0, 0.6 + h, 0, p);
      if (pelampung) balok(0.56, 0.5, 0.46, "#f08a24", 0, 0.66 + h, 0, p);
      benda(bola(0.22), "#c98d63", 0, 1.2 + h, 0, p);
      benda(bola(0.23), "#1b120e", 0, 1.27 + h, -0.05, p).scale.y = 0.8;
    }
    [[-14, 0], [-13.5, 2.5], [-14, 5], [-14.5, 8], [-18, 8.5], [-22, -1], [-25, 8.2], [-19, -1.2]].forEach(([x, z], i) =>
      orang(x, 0.4, z, i, i < 6, i % 2 === 0));
    for (let i = 0; i < 18; i++) // tas dan perlengkapan
      balok(0.4 + acak(i) * 0.5, 0.25 + acak(i + 1) * 0.3, 0.4, baju[(i + 1) % 6], -27 + acak(i + 2) * 8, 0.55, -0.5 + acak(i + 3) * 2);
    for (let i = 0; i < 4; i++) // ban dalam
      benda(new THREE.TorusGeometry(0.75, 0.3, 14, 28), "#1c1c1e", -27.5 + i * 0.5, 0.75 + i * 0.3, 7).rotation.x = Math.PI / 2;
    const perenang = [[-7, 1], [-3, 8], [3, -3], [9, 6], [-9, 12], [6, 13], [14, -8]].map(([x, z], i) => {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      scene.add(p);
      benda(bola(0.28), "#c98d63", 0, 0.3, 0, p);
      benda(bola(0.29), "#1b120e", 0, 0.38, -0.05, p).scale.y = 0.75;
      benda(bola(0.42), i % 2 ? "#f08a24" : baju[i % 6], 0, -0.1, 0, p).scale.set(1.2, 0.6, 0.9);
      for (const s of [-1, 1]) benda(new THREE.CapsuleGeometry(0.09, 0.6, 4, 10), "#c98d63", s * 0.6, 0.02, 0.2, p).rotation.z = s * 1.4;
      if (i % 3 === 0) benda(new THREE.TorusGeometry(0.65, 0.25, 14, 28), "#1c1c1e", 0, 0.05, 0, p).rotation.x = Math.PI / 2;
      return p;
    });
    // perahu
    for (const [x, z] of [[-24, -10], [-17, -14]]) {
      const lambung = benda(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#2e8b57", x, 0.55, z);
      lambung.scale.set(1.2, 0.8, 3.4);
      (lambung.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
      balok(2, 0.1, 4, "#e9e2cc", x, 0.45, z);
    }
    // ikan
    const ikan = Array.from({ length: 80 }, (_, i) => {
      const m = benda(new THREE.ConeGeometry(0.16, 0.8, 8).rotateX(Math.PI / 2), ["#d9d4b8", "#c99a3c", "#6fb7c9"][i % 3], 0, 0, 0);
      m.castShadow = false;
      return m;
    });

    // karakter: dermaga, jembatan, dan keliling danau
    const lantai = (x: number, z: number) => {
      if (x >= -28.8 && x <= -12.2 && z >= -1.8 && z <= 9.8) return 0.4;
      if (x >= -39.8 && x < -28.8 && z >= 2.1 && z <= 3.9) return THREE.MathUtils.lerp(0.95, 0.4, (x + 39.5) / 11);
      const e = jarak(x, z);
      if (e < 1.08 || e > 1.75) return null;
      if (pohonKena.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.6)) return null;
      return tinggi(x, z);
    };
    const karakter = buatPemain(scene, camera, kontrol, lantai, [-17, 0.4, 4], jenis);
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
    let bergerak = false, sebelum = 0;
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
    kontrol.addEventListener("start", () => { bergerak = false; });

    renderer.setAnimationLoop((ms) => {
      const t = ms / 1000;
      karakter.update(Math.min(t - sebelum, 0.05));
      sebelum = t;
      bahanAir.uniforms.uWaktu.value = t;
      perenang.forEach((p, i) => {
        p.position.y = Math.sin(t * 2 + i) * 0.07;
        p.rotation.y = Math.sin(t * 0.4 + i) * 2;
      });
      ikan.forEach((m, i) => {
        const kel = i % 4, a = t * 0.3 + kel * 1.7 + (i % 20) * 0.05, r = 3 + (i % 5) * 0.6;
        const [cx, cz] = [[-6, -4], [10, 4], [-4, 12], [-16, 12]][kel];
        m.position.set(cx + Math.cos(a) * r, -1.2 - (i % 4) * 0.35, cz + Math.sin(a) * r);
        m.rotation.y = -a;
      });
      kawanan.forEach(({ e, sayap }, i) => {
        const a = t * 0.18 + i * 1.25, rx = 18 + i * 4, rz = 14 + i * 3;
        e.position.set(Math.cos(a) * rx, 14 + i * 1.8 + Math.sin(t * 0.8 + i), Math.sin(a) * rz);
        e.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz);
        sayap.forEach((s, j) => (s.rotation.z = (j ? -1 : 1) * Math.sin(t * 4.5 + i) * 0.55));
      });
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
      air.dispose();
      gambarDaun.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div ref={wadah} className="min-h-0 w-full flex-1 touch-none overflow-hidden" />
      <div className="pointer-events-none absolute left-2 top-2 rounded-xl bg-amber-900/85 px-3 py-2 text-xs font-bold text-white sm:text-sm">
        <p><span className="text-orange-300">●</span> Lapisan atas: air tawar</p>
        <p><span className="text-sky-300">●</span> Lapisan bawah: air asin</p>
      </div>
      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0 ? "Jalan: WASD atau panah. Lari: Shift. Lewati jembatan untuk keliling danau." : TUR[aktif].teks}
        </p>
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