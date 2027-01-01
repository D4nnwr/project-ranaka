"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createRealisticSky } from "./realisticSky";
import { buatPemain } from "./pemain";
import { buatGerbang, rintanganGerbang } from "./gerbangDerawan";
import { buatWargaDerawan } from "./npcDerawan";

const TUR = [
  { nama: "Dermaga", kamera: [2, 7, 42], lihat: [0, 3, 0], teks: "Dermaga kayu menuju pulau di Kepulauan Derawan, Berau." },
  { nama: "Rumah panggung", kamera: [4, 6, 24], lihat: [-14, 4, 4], teks: "Rumah panggung berdiri di atas air laut yang dangkal." },
  { nama: "Gerbang", kamera: [0, 6, -2], lihat: [0, 5, -20], teks: "Gerbang Derawan Dive Resort dengan patung penyu di halamannya, Berau." },
  { nama: "Pantai", kamera: [-4, 9, 0], lihat: [6, 2, -30], teks: "Pantai berpasir dengan pohon kelapa dan cemara laut." },
  { nama: "Gazebo", kamera: [13, 8, 36], lihat: [0, 4, 56], teks: "Gazebo di atas dermaga, tempat beristirahat menikmati laut." },
  { nama: "Bungalo", kamera: [-4, 15, 96], lihat: [0, 3, 68], teks: "Deretan penginapan di atas air." },
  { nama: "Penyu", kamera: [22, 9, 36], lihat: [15, 0, 24], teks: "Penyu adalah salah satu daya tarik Kepulauan Derawan." },
  { nama: "Enggang", kamera: [6, 8, -11], lihat: [10, 6.8, -20], teks: "Burung enggang, burung berparuh besar yang dihormati masyarakat Dayak." },
  { nama: "Mancing", kamera: [8, 6, 55], lihat: [8.5, 2.5, 44], teks: "Warga memancing dari dermaga sambil menunggu ikan menyambar." },
  { nama: "Main di pantai", kamera: [30, 7, -8], lihat: [19, 2, -19], teks: "Pengunjung bermain bola di pasir pantai." },
  { nama: "Dari atas", kamera: [75, 75, 80], lihat: [0, 0, -20], teks: "Perairan dangkal di sekitar pulau cocok untuk snorkeling." },
];

export default function Derawan3D({ jenis = "cewek" }: { jenis?: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terbang = useRef<(i: number) => void>(() => {});
  const pemain = useRef<ReturnType<typeof buatPemain> | null>(null);
  const jalanJalan = useRef<() => void>(() => {});
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    const el = wadah.current!;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d5e4f2", 170, 520);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 900);
    camera.position.fromArray(TUR[0].kamera);

    // Renderer dengan kualitas gambar lebih baik
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    el.appendChild(renderer.domElement);

    const kontrol = new OrbitControls(camera, renderer.domElement);
    kontrol.target.fromArray(TUR[0].lihat);
    kontrol.enablePan = false;
    kontrol.minDistance = 8;
    kontrol.maxDistance = 200;
    kontrol.maxPolarAngle = Math.PI / 2.1;

    scene.add(createRealisticSky({ coverage: 0.6 }));
    scene.add(new THREE.HemisphereLight("#e6f3ff", "#9a8a68", 1.8));

    const matahari = new THREE.DirectionalLight("#fff0cf", 2.4);
    matahari.position.set(50, 70, 35);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(1024, 1024);
    matahari.shadow.bias = -0.0005;
    matahari.shadow.normalBias = 0.04;

    Object.assign(matahari.shadow.camera, {
      left: -100,
      right: 100,
      top: 100,
      bottom: -100,
      far: 260,
    });

    scene.add(matahari);

    const acak = (n: number) => {
      const x = Math.sin(n * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    function benda(
      g: THREE.BufferGeometry,
      warna: string,
      x: number,
      y: number,
      z: number,
      induk: THREE.Object3D = scene
    ) {
      const m = new THREE.Mesh(
        g,
        new THREE.MeshLambertMaterial({
          color: warna,
          side: THREE.DoubleSide,
        })
      );

      m.position.set(x, y, z);
      m.castShadow = false;
      m.receiveShadow = false;

      induk.add(m);
      return m;
    }

    const balok = (
      l: number,
      t: number,
      p: number,
      warna: string,
      x: number,
      y: number,
      z: number,
      induk?: THREE.Object3D
    ) => benda(new THREE.BoxGeometry(l, t, p), warna, x, y, z, induk);

    function batang(a: number[], b: number[], r: number, warna: string) {
      const awal = new THREE.Vector3().fromArray(a);
      const arah = new THREE.Vector3().fromArray(b).sub(awal);

      const m = benda(
        new THREE.CylinderGeometry(r, r, arah.length(), 8),
        warna,
        0,
        0,
        0
      );

      m.position.copy(awal).addScaledVector(arah, 0.5);
      m.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        arah.normalize()
      );

      return m;
    }

    // Pulau utama dan pulau kecil
    const jarak = (x: number, z: number) =>
      Math.hypot(x / 70, (z + 52) / 50);

    const pulauKecil = [
      [-150, -110, 30],
      [140, -60, 24],
      [110, 130, 20],
    ];

    const tinggi = (x: number, z: number) => {
      let y = THREE.MathUtils.lerp(
        1.1,
        -3,
        THREE.MathUtils.smoothstep(jarak(x, z), 0.75, 1.45)
      );

      for (const [px, pz, r] of pulauKecil) {
        y = Math.max(
          y,
          THREE.MathUtils.lerp(
            1.2,
            -3,
            THREE.MathUtils.smoothstep(
              Math.hypot(x - px, z - pz) / r,
              0.6,
              1.4
            )
          )
        );
      }

      return (
        y +
        Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7) * 0.07
      );
    };

    // Terrain pulau
    const tanah = new THREE.PlaneGeometry(440, 440, 160, 160).rotateX(
      -Math.PI / 2
    );

    const pos = tanah.attributes.position as THREE.BufferAttribute;
    const warna = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const pasir = new THREE.Color("#ead7aa");

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = tinggi(x, z);

      pos.setY(i, y);

      c.set("#7fa678").lerp(
        pasir,
        THREE.MathUtils.smoothstep(y, -1.8, 0.4)
      );

      c.multiplyScalar(0.9 + acak(i) * 0.2);
      warna.set([c.r, c.g, c.b], i * 3);
    }

    tanah.setAttribute("color", new THREE.BufferAttribute(warna, 3));
    tanah.computeVertexNormals();

    const pulau = new THREE.Mesh(
      tanah,
      new THREE.MeshLambertMaterial({ vertexColors: true })
    );

    pulau.receiveShadow = true;
    scene.add(pulau);

    // Karang dan batu dasar laut
    const karang = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial(),
      900
    );

    const o = new THREE.Object3D();

    for (let i = 0; i < 900; i++) {
      const x = (acak(i + 40) - 0.5) * 220;
      const z = -40 + (acak(i + 41) - 0.5) * 220;
      const y = tinggi(x, z);
      const s = y < -1 ? 0.3 + acak(i + 42) * 1.1 : 0;

      o.position.set(x, y, z);
      o.scale.set(s, s * 0.5, s);
      o.updateMatrix();

      karang.setMatrixAt(i, o.matrix);
      karang.setColorAt(
        i,
        c.set(["#4f7a62", "#6b8a6a", "#8a7a5a", "#3f6a66"][i % 4])
      );
    }

    karang.instanceMatrix.needsUpdate = true;
    scene.add(karang);

    // LAUT TOSKA REALISTIS DENGAN RIak AIR
    const geometriLaut = new THREE.PlaneGeometry(900, 900, 1, 1);

    const bahanLaut = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,

      uniforms: {
        uWaktu: { value: 0 },
      },

      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorld;

        void main() {
          vUv = uv;

          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorld = worldPosition.xyz;

          gl_Position =
            projectionMatrix *
            viewMatrix *
            worldPosition;
        }
      `,

      fragmentShader: `
        uniform float uWaktu;

        varying vec2 vUv;
        varying vec3 vWorld;

        float hash(vec2 p) {
          return fract(
            sin(dot(p, vec2(127.1, 311.7))) * 43758.5453
          );
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);

          f = f * f * (3.0 - 2.0 * f);

          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));

          return mix(
            mix(a, b, f.x),
            mix(c, d, f.x),
            f.y
          );
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;

          for (int i = 0; i < 4; i++) {
            value += noise(p) * amplitude;
            p *= 2.0;
            amplitude *= 0.5;
          }

          return value;
        }

        void main() {
          vec2 p = vWorld.xz;
          float waktu = uWaktu;

          vec2 gerak1 = p * 0.035
            + vec2(waktu * 0.018, waktu * 0.012);

          vec2 gerak2 = p * 0.065
            + vec2(-waktu * 0.014, waktu * 0.02);

          float awan = fbm(gerak1);
          float detail = fbm(gerak2);

          float riak1 = sin(
            p.x * 0.16 +
            p.y * 0.12 +
            waktu * 0.65
          );

          float riak2 = sin(
            p.x * 0.11 -
            p.y * 0.19 +
            waktu * 0.45
          );

          float riak = (riak1 + riak2) * 0.5;

          float pola = awan * 0.75
            + detail * 0.25
            + riak * 0.055;

          vec3 airDangkal = vec3(0.48, 0.72, 0.70);
          vec3 airToska = vec3(0.035, 0.38, 0.35);
          vec3 airDalam = vec3(0.015, 0.19, 0.28);

          float dangkal = 1.0 - smoothstep(
            0.68,
            1.35,
            length(vec2(p.x / 70.0, (p.y + 52.0) / 50.0))
          );

          vec3 warnaAir = mix(
            airDalam,
            airToska,
            dangkal
          );

          float pantulan = smoothstep(
            0.38,
            0.78,
            pola
          );

          warnaAir = mix(
            warnaAir,
            airDangkal,
            pantulan * 0.72
          );

          float kilau = pow(
            max(
              sin(p.x * 0.21 + p.y * 0.17 + waktu * 0.8),
              0.0
            ),
            12.0
          );

          warnaAir += vec3(0.13, 0.18, 0.16) * kilau;

          vec3 arahPandang = normalize(cameraPosition - vWorld);

          float fresnel = pow(
            1.0 - max(arahPandang.y, 0.0),
            3.0
          );

          warnaAir = mix(
            warnaAir,
            vec3(0.58, 0.72, 0.73),
            fresnel * 0.28
          );

          float opacity = 0.73 + fresnel * 0.12;

          gl_FragColor = vec4(warnaAir, opacity);

          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const laut = new THREE.Mesh(
      geometriLaut,
      bahanLaut
    );

    laut.rotation.x = -Math.PI / 2;
    laut.position.y = -0.05;
    scene.add(laut);

    // Dermaga kayu
    const kayu = ["#8d7a66", "#7d6b58", "#998570"];

    for (let i = 0, z = 38; z > -14; i++, z -= 0.55) {
      balok(
        4.6 + acak(i) * 0.2,
        0.14,
        0.48,
        kayu[i % 3],
        0,
        2 + acak(i + 3) * 0.03,
        z
      );
    }

    for (const x of [-2.3, 2.3]) {
      for (let z = 38; z >= -14; z -= 3.2) {
        batang([x, -2, z], [x, 3.5, z], 0.17, "#6a5a4a");
        benda(new THREE.ConeGeometry(0.22, 0.3, 6), "#5a4b3d", x, 3.65, z);
      }

      for (const y of [2.6, 3.2]) {
        batang([x, y, 38], [x, y, -13], 0.07, "#7a6754");
      }
    }

    // Rumah panggung
    function rumah(
      cx: number,
      cz: number,
      lebar: number,
      panjang: number,
      teras: number
    ) {
      const L = lebar + teras;
      const P = panjang + teras;

      for (let x = -L / 2; x <= L / 2 + 0.01; x += L / 3) {
        for (let z = -P / 2; z <= P / 2 + 0.01; z += P / 5) {
          batang(
            [cx + x, -2.5, cz + z],
            [cx + x, 3, cz + z],
            0.14,
            "#4f4034"
          );

          if (z + P / 5 <= P / 2 + 0.01) {
            batang(
              [cx + x, -0.5, cz + z],
              [cx + x, 2.8, cz + z + P / 5],
              0.07,
              "#5c4a3b"
            );
          }
        }
      }

      balok(L, 0.25, P, "#7d6450", cx, 3, cz);

      if (teras) {
        for (const s of [-1, 1]) {
          for (const y of [3.7, 4.2]) {
            balok(0.1, 0.1, P, "#8a3f2e", cx + (s * L) / 2, y, cz);
            balok(L, 0.1, 0.1, "#8a3f2e", cx, y, cz + (s * P) / 2);
          }

          for (let z = -P / 2; z <= P / 2; z += 1.1) {
            balok(
              0.12,
              1.2,
              0.12,
              "#8a3f2e",
              cx + (s * L) / 2,
              3.7,
              cz + z
            );
          }

          for (let x = -L / 2; x <= L / 2; x += 1.1) {
            balok(
              0.12,
              1.2,
              0.12,
              "#8a3f2e",
              cx + x,
              3.7,
              cz + (s * P) / 2
            );
          }
        }
      }

      balok(lebar, 3, panjang, "#a4553a", cx, 4.6, cz);

      for (const s of [-1, 1]) {
        for (let z = -panjang / 2; z <= panjang / 2; z += 0.6) {
          balok(
            0.04,
            3,
            0.06,
            "#8b4430",
            cx + s * (lebar / 2 + 0.01),
            4.6,
            cz + z
          );
        }

        for (
          let z = -panjang / 2 + 1.5;
          z < panjang / 2 - 0.8;
          z += 2.6
        ) {
          balok(
            0.08,
            1.4,
            1.2,
            "#e9e0cc",
            cx + s * (lebar / 2 + 0.05),
            4.8,
            cz + z
          );

          balok(
            0.1,
            1.2,
            1,
            "#26333d",
            cx + s * (lebar / 2 + 0.06),
            4.8,
            cz + z
          );
        }
      }

      const bentuk = new THREE.Shape()
        .moveTo(-lebar / 2 - 1.4, 0)
        .lineTo(0, 2.8)
        .lineTo(lebar / 2 + 1.4, 0)
        .lineTo(-lebar / 2 - 1.4, 0);

      benda(
        new THREE.ExtrudeGeometry(bentuk, {
          depth: panjang + 2,
          bevelEnabled: false,
        }),
        "#8e3a2a",
        cx,
        6,
        cz - panjang / 2 - 1
      );

      for (let i = 0; i < 6; i++) {
        for (const s of [-1, 1]) {
          balok(
            0.14,
            0.09,
            panjang + 2.1,
            "#a64c34",
            cx + s * (lebar / 2 + 1.4) * (1 - i / 6),
            6.05 + (2.8 * i) / 6,
            cz
          );
        }
      }
    }

    rumah(-13, 6, 8, 14, 4);
    rumah(13, -4, 7, 18, 0);
    rumah(-15, -24, 7, 9, 0);

    // Gerbang, patung, dan bangunan resort
    const hapusGerbang = buatGerbang(scene);

    // Umbul-umbul
    const umbul: THREE.Mesh[] = [];

    [
      [-2.5, 8, "#c4272c"],
      [2.5, 4, "#2b5fae"],
      [-2.5, -7, "#c4272c"],
      [2.5, -10, "#c4272c"],
    ].forEach(([x, z, w]) => {
      batang([+x, 2, +z], [+x, 10, +z], 0.07, "#cfc8b8");

      for (let j = 0; j < 7; j++) {
        umbul.push(
          benda(
            new THREE.PlaneGeometry(1.1 - j * 0.1, 0.8),
            j % 2 ? "#f4f2ec" : String(w),
            +x + 0.6 - j * 0.05,
            9.6 - j * 0.8,
            +z
          )
        );
      }
    });

    // Pohon
    const pohon: [number, number][] = [];

    for (let i = 0; i < 260; i++) {
      let x = (acak(i + 1) - 0.5) * 130;
      let z = -52 + (acak(i + 2) - 0.5) * 92;

      if (i >= 200) {
        const [px, pz, r] = pulauKecil[i % 3];
        x = px + (acak(i + 1) - 0.5) * r;
        z = pz + (acak(i + 2) - 0.5) * r;
      } else if (
        jarak(x, z) > 0.88 ||
        (Math.abs(x) < 6 && z > -45) ||
        (Math.abs(x) < 22 && z > -32) ||
        (Math.abs(x) < 19 && z > -43)
      ) {
        continue;
      }

      const y = tinggi(x, z);
      const t = 6 + acak(i + 3) * 5;
      pohon.push([x, z]);

      if (i % 3 !== 2) {
        const miring = (acak(i + 4) - 0.5) * 3;

        const kurva = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(x, y, z),
          new THREE.Vector3(x, y + t * 0.6, z),
          new THREE.Vector3(x + miring, y + t, z)
        );

        benda(
          new THREE.TubeGeometry(kurva, 8, 0.22, 7),
          "#8a765c",
          0,
          0,
          0
        );

        for (let j = 0; j < 5; j++) {
          const daun = new THREE.PlaneGeometry(4, 1.1, 10, 1)
            .translate(2, 0, 0)
            .rotateX(-Math.PI / 2);

          const p = daun.attributes.position;

          for (let k = 0; k < p.count; k++) {
            const u = p.getX(k) / 4;
            p.setZ(
              k,
              p.getZ(k) * (1 - u) * (k % 2 ? 1 : 0.6)
            );
            p.setY(k, u * 1.6 - u * u * 3);
          }

          daun.computeVertexNormals();

          benda(
            daun,
            j % 2 ? "#4f8a30" : "#6aa236",
            x + miring,
            y + t,
            z
          ).rotation.y = (j / 5) * Math.PI * 2 + i;
        }
      } else {
        benda(
          new THREE.CylinderGeometry(0.1, 0.3, t, 6),
          "#6b5a48",
          x,
          y + t / 2,
          z
        );

        for (let j = 0; j < 6; j++) {
          const r = 1.9 * (1 - j / 7);

          benda(
            new THREE.IcosahedronGeometry(1, 1),
            j % 2 ? "#3c6a3c" : "#4f7f42",
            x + (acak(i * 9 + j) - 0.5),
            y + t * 0.4 + j * t * 0.09,
            z + (acak(i * 7 + j) - 0.5)
          ).scale.set(r, 0.45, r);
        }
      }
    }

    // Burung enggang
    function enggang(skala: number, terbangDia: boolean) {
      const e = new THREE.Group();
      e.scale.setScalar(skala);
      scene.add(e);

      const hitam = "#161514";
      const putih = "#f2eee4";

      const lonjong = (
        w: string,
        x: number,
        y: number,
        z: number,
        rx: number,
        ry: number,
        rz: number
      ) =>
        benda(
          new THREE.SphereGeometry(1, 18, 14).scale(rx, ry, rz),
          w,
          x,
          y,
          z,
          e
        );

      lonjong(hitam, 0, 0, 0, 0.34, 0.36, 0.72);
      lonjong(putih, 0, -0.18, -0.25, 0.25, 0.22, 0.4);
      lonjong(hitam, 0, 0.36, 0.52, 0.17, 0.3, 0.19).rotation.x = 0.5;
      lonjong(hitam, 0, 0.62, 0.68, 0.21, 0.2, 0.23);

      for (const s of [-1, 1]) {
        lonjong("#c62f1e", s * 0.18, 0.67, 0.78, 0.05, 0.05, 0.05);
      }

      const paruh = (
        y: number,
        r: number,
        w: string,
        pj: number,
        lentik: number
      ) => {
        const bentuk = new THREE.ConeGeometry(r, pj, 14, 10).rotateX(
          Math.PI / 2
        );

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

      for (const [w, z, pj] of [
        [putih, -0.95, 0.5],
        [hitam, -1.32, 0.26],
        [putih, -1.62, 0.34],
      ] as const) {
        balok(0.4, 0.05, pj, w, 0, -0.02, z, e);
      }

      let sayap: THREE.Group[] = [];

      if (terbangDia) {
        const bulu = new THREE.Shape()
          .moveTo(0, -0.45)
          .quadraticCurveTo(1.2, -0.75, 2.3, -0.3)
          .lineTo(2.85, -0.15)
          .lineTo(2.3, -0.02)
          .lineTo(2.75, 0.18)
          .lineTo(2.15, 0.22)
          .lineTo(2.5, 0.52)
          .lineTo(1.85, 0.45)
          .quadraticCurveTo(1, 0.8, 0, 0.5);

        const pita = new THREE.Shape()
          .moveTo(0, 0.18)
          .lineTo(1.9, 0.12)
          .lineTo(1.85, 0.38)
          .quadraticCurveTo(1, 0.6, 0, 0.42);

        sayap = [1, -1].map((s) => {
          const poros = new THREE.Group();
          poros.scale.x = s;
          e.add(poros);

          benda(
            new THREE.ShapeGeometry(bulu).rotateX(-Math.PI / 2),
            hitam,
            0.15,
            0.12,
            0,
            poros
          );

          benda(
            new THREE.ShapeGeometry(pita).rotateX(-Math.PI / 2),
            putih,
            0.15,
            0.135,
            0,
            poros
          );

          return poros;
        });
      } else {
        for (const s of [-1, 1]) {
          lonjong("#232220", s * 0.31, 0.03, -0.1, 0.07, 0.24, 0.64);

          benda(
            new THREE.CylinderGeometry(0.035, 0.035, 0.26, 6),
            "#6b6252",
            s * 0.13,
            -0.42,
            0.05,
            e
          );
        }
      }

      return { e, sayap };
    }

    // Burung bertengger dan kawanan terbang
    batang([12.5, 0, -20], [12.5, 6.5, -20], 0.35, "#6f5a42");
    batang([8, 6, -20], [12.5, 6, -20], 0.18, "#6f5a42");

    enggang(1.2, false).e.position.set(9, 6.8, -20);
    enggang(1, false).e.position.set(11, 6.7, -20);

    const kawanan = [0, 1, 2, 3, 4, 5].map((i) =>
      enggang(i < 2 ? 1.7 : 1.3, true)
    );

    // Perahu bermotor
    const perahu = [
      [14, 14, 0.4],
      [-24, 30, -0.7],
      [26, -2, 1.2],
      [52, 70, 2],
      [-60, 90, 0.9],
    ].map(([x, z, arah]) => {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      p.rotation.y = arah;
      scene.add(p);

      benda(
        new THREE.SphereGeometry(
          1,
          20,
          12,
          0,
          Math.PI * 2,
          Math.PI / 2,
          Math.PI / 2
        ),
        "#f0ece0",
        0,
        0.6,
        0,
        p
      ).scale.set(1.2, 1, 3.6);

      balok(2, 0.1, 4.6, "#2b6c9c", 0, 0.62, 0, p);

      for (const dx of [-0.8, 0.8]) {
        for (const dz of [-1.2, 0.8]) {
          balok(0.08, 1.4, 0.08, "#8a8578", dx, 1.3, dz, p);
        }
      }

      balok(2.1, 0.1, 2.6, "#c4452f", 0, 2.05, -0.2, p);
      return p;
    });

    // Penyu hijau
    const penyu = new THREE.Group();
    scene.add(penyu);

    benda(
      new THREE.SphereGeometry(1, 20, 14),
      "#4d5a2c",
      0,
      0,
      0,
      penyu
    ).scale.set(1, 0.35, 1.3);

    for (let i = 0; i < 9; i++) {
      benda(
        new THREE.SphereGeometry(0.22, 8, 6),
        "#7a6b35",
        ((i % 3) - 1) * 0.5,
        0.3,
        (Math.floor(i / 3) - 1) * 0.65,
        penyu
      ).scale.y = 0.3;
    }

    benda(
      new THREE.SphereGeometry(0.38, 12, 10),
      "#77804a",
      0,
      0.05,
      1.6,
      penyu
    ).scale.z = 1.3;

    const sirip = [
      [-1, 0.7],
      [1, 0.7],
      [-1, -0.9],
      [1, -0.9],
    ].map(([s, z]) => {
      const m = benda(
        new THREE.SphereGeometry(0.5, 12, 8),
        "#66713d",
        s,
        0,
        z,
        penyu
      );

      m.scale.set(z > 0 ? 1.6 : 0.9, 0.12, 0.5);
      m.rotation.y = s * 0.5;
      return m;
    });

    const temanPenyu = [
      [-20, 45],
      [28, 62],
    ].map(([x, z]) => {
      const p = penyu.clone();
      scene.add(p);
      return { p, x, z };
    });

    // Ikan
    const ikan = Array.from({ length: 60 }, (_, i) => {
      const m = benda(
        new THREE.ConeGeometry(0.16, 0.7, 6).rotateX(Math.PI / 2),
        ["#f2a93b", "#3fb7d9", "#e8e4d0"][i % 3],
        0,
        0,
        0
      );

      m.castShadow = false;
      return m;
    });

    for (let i = 0; i < 140; i++) {
      const x = (acak(i + 700) - 0.5) * 140;
      const z = -50 + (acak(i + 800) - 0.5) * 110;
      const y = tinggi(x, z);

      if (Math.abs(x) < 3 || y > 1.3 || y < -1.5) continue;

      if (i % 3) {
        benda(
          new THREE.DodecahedronGeometry(0.15 + acak(i) * 0.45),
          "#a39d8f",
          x,
          y,
          z
        );
      } else {
        benda(
          new THREE.CylinderGeometry(0.4, 0.4, 0.08, 5),
          "#e8703f",
          x,
          y + 0.05,
          z
        );
      }
    }

    // Lampu dermaga
    for (let z = 34; z > -12; z -= 9.6) {
      batang([-2.3, 3.5, z], [-2.3, 4.6, z], 0.07, "#3a2e24");
      balok(0.4, 0.5, 0.4, "#ffd98a", -2.3, 4.8, z);

      benda(
        new THREE.ConeGeometry(0.42, 0.35, 4).rotateY(Math.PI / 4),
        "#3a2e24",
        -2.3,
        5.2,
        z
      );
    }

    // Perpanjangan dermaga
    const lantaiKayu = (
      x1: number,
      x2: number,
      z1: number,
      z2: number
    ) => {
      const lebar = x2 - x1;
      const panjang = z2 - z1;
      const sepanjangX = lebar > panjang;
      const n = Math.ceil(
        (sepanjangX ? lebar : panjang) / 0.55
      );

      for (let i = 0; i < n; i++) {
        if (sepanjangX) {
          balok(
            0.48,
            0.14,
            panjang,
            kayu[i % 3],
            x1 + (i + 0.5) * (lebar / n),
            2,
            (z1 + z2) / 2
          );
        } else {
          balok(
            lebar,
            0.14,
            0.48,
            kayu[i % 3],
            (x1 + x2) / 2,
            2,
            z1 + (i + 0.5) * (panjang / n)
          );
        }
      }

      for (const x of [x1 + 0.3, x2 - 0.3]) {
        for (let z = z1 + 0.4; z <= z2; z += 3) {
          batang([x, -2.5, z], [x, 1.95, z], 0.15, "#5a4b3d");

          if (z + 3 <= z2) {
            batang([x, -0.8, z], [x, 1.8, z + 3], 0.07, "#5c4a3b");
          }
        }
      }
    };

    const pagar = (a: number[], b: number[]) => {
      const n = Math.max(
        1,
        Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6)
      );

      for (let i = 0; i <= n; i++) {
        const x = a[0] + ((b[0] - a[0]) * i) / n;
        const z = a[1] + ((b[1] - a[1]) * i) / n;
        batang([x, 1.9, z], [x, 3.4, z], 0.14, "#6a5a4a");
      }

      for (const y of [2.65, 3.2]) {
        batang([a[0], y, a[1]], [b[0], y, b[1]], 0.07, "#7a6754");
      }
    };

    lantaiKayu(-2.3, 2.3, 38, 82);
    lantaiKayu(2.3, 38, 42.8, 45.2);
    lantaiKayu(-8.5, -2.3, 72.8, 75.2);
    lantaiKayu(2.3, 8.5, 72.8, 75.2);
    lantaiKayu(-5.8, -2.3, 49, 61);
    lantaiKayu(2.3, 5.8, 49, 61);
    lantaiKayu(-26.5, -5.8, 57, 59.4);

    for (const s of [-1, 1]) {
      for (const [z1, z2] of [
        [61, 72.8],
        [75.2, 82],
      ]) {
        pagar([s * 2.3, z1], [s * 2.3, z2]);
      }

      for (const z of [49, 61]) {
        pagar([s * 2.3, z], [s * 5.8, z]);
      }
    }

    pagar([5.8, 49], [5.8, 61]);
    pagar([-5.8, 49], [-5.8, 57]);
    pagar([-5.8, 59.4], [-5.8, 61]);
    pagar([-26.5, 57], [-5.8, 57]);
    pagar([-26.5, 59.4], [-5.8, 59.4]);
    pagar([-2.3, 38], [-2.3, 49]);
    pagar([2.3, 38], [2.3, 42.8]);
    pagar([2.3, 45.2], [2.3, 49]);

    for (const z of [42.8, 45.2]) {
      pagar([2.3, z], [38, z]);
    }

    // Gazebo beratap susun
    for (const x of [-5.2, -2.6, 2.6, 5.2]) {
      for (const z of [50, 55, 60]) {
        balok(0.3, 3.4, 0.3, "#6b3f2a", x, 3.7, z);
      }
    }

    for (const [r, t, y] of [
      [9.4, 2.2, 6.4],
      [5.6, 1.8, 8.5],
    ]) {
      benda(
        new THREE.CylinderGeometry(r * 0.3, r, t, 4, 1, true).rotateY(
          Math.PI / 4
        ),
        "#8a6a52",
        0,
        y,
        55
      );

      for (const s of [-1, 1]) {
        balok(
          r * 1.42,
          0.22,
          0.22,
          "#9a4a30",
          0,
          y - t / 2,
          55 + s * r * 0.707
        );

        balok(
          0.22,
          0.22,
          r * 1.42,
          "#9a4a30",
          s * r * 0.707,
          y - t / 2,
          55
        );
      }
    }

    benda(
      new THREE.CylinderGeometry(0.1, 0.2, 2, 8),
      "#7e3f2a",
      0,
      10.2,
      55
    );

    // Rumah-rumah panggung di atas air
    const bungalo: [number, number][] = [
      [-12, 68], [-12, 79],
      [-22, 68], [-22, 79],
      [-30, 52], [-30, 64],
      [-40, 55], [-40, 67],
      [-48, 58], [-48, 70],
      [12, 68], [12, 79],
      [22, 68], [22, 79],
      [17, 35], [28, 35],
      [35, 48], [35, 60],
      [45, 50], [45, 63],
      [-18, 42], [-28, 40],
      [18, 48], [28, 45],
      [-38, 78], [32, 78],
    ];

    bungalo.forEach(([x, z], i) => {
      const ukuran = i % 4 === 0 ? 8 : 7;
      const panjang = i % 3 === 0 ? 10 : 8;

      rumah(x, z, ukuran, panjang, 0);
    });

    // Dermaga panjang di kejauhan
    for (let x = -110; x < -52; x += 3) {
      balok(3, 0.15, 1.6, "#7d6b58", x, 1.8, 20);
      batang([x, -3, 20], [x, 1.8, 20], 0.15, "#4f4034");
    }

    // Warga dan wisatawan yang sedang beraktivitas
    const warga = buatWargaDerawan(scene, tinggi);

    // Area yang bisa dilalui
    const rumahDiTanah = [
      [-13, 6, 7, 10],
      [13, -4, 4.5, 10],
      [-15, -24, 4.5, 5.5],
    ];

    const diKayu = [
      [-2.05, 2.05, -14, 81.6],
      [2, 37.5, 43.1, 44.9],
      [-8.2, 8.2, 73.1, 74.9],
      [-5.5, 5.5, 49.3, 60.7],
      [-26.3, -5, 57.3, 59.1],
    ];

    const lantai = (x: number, z: number, y: number) => {
      if (warga.halang.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r)) return null;

      if (
        y > 1.6 &&
        diKayu.some(
          ([x1, x2, z1, z2]) =>
            x >= x1 && x <= x2 && z >= z1 && z <= z2
        )
      ) {
        return 2.07;
      }

      if (Math.abs(x) < 2.05 && z >= -17 && z < -14) {
        return THREE.MathUtils.lerp(
          tinggi(x, -17),
          2.07,
          (z + 17) / 3
        );
      }

      const h = tinggi(x, z);

      if (h < -0.45) return null;

      if (
        rumahDiTanah.some(
          ([rx, rz, l, p]) =>
            Math.abs(x - rx) < l && Math.abs(z - rz) < p
        )
      ) {
        return null;
      }

      if (
        pohon.some(
          ([px, pz]) => Math.hypot(x - px, z - pz) < 0.55
        ) ||
        Math.hypot(x - 12.5, z + 20) < 0.7
      ) {
        return null;
      }

      if (
        rintanganGerbang.some(
          ([rx, rz, l, p]) => Math.abs(x - rx) < l && Math.abs(z - rz) < p
        )
      ) {
        return null;
      }

      return h;
    };

    for (let i = 0; i < 6; i++) {
      balok(
        4.4,
        0.14,
        0.5,
        "#8d7a66",
        0,
        1.98 - i * 0.16,
        -14.25 - i * 0.5
      );
    }

    const karakter = buatPemain(
      scene,
      camera,
      kontrol,
      lantai,
      [0, 2.07, 30],
      jenis
    );

    pemain.current = karakter;

    // Resize
    const ukur = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;

      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(el);
    ukur();

    const tujuan = new THREE.Vector3();
    const pandang = new THREE.Vector3();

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
    let frameTerakhir = 0;

    kontrol.addEventListener("start", () => {
      bergerak = false;
    });

    // Animasi utama
    renderer.setAnimationLoop((ms) => {
      if (ms - frameTerakhir < 1000 / 60) return;

      frameTerakhir = ms;

      const t = ms / 1000;
      const delta = Math.min(t - sebelum, 0.05);
      sebelum = t;

      karakter.update(delta);
      warga.update(t);

      ikan.forEach((m, i) => {
        const kel = i % 5;
        const a = t * 0.35 + kel * 1.3 + (i % 28) * 0.06;

        const [cx, cz] = [
          [9, 26],
          [-8, 30],
          [7, 12],
          [-26, 14],
          [18, 56],
        ][kel];

        m.position.set(
          cx + Math.cos(a) * (3 + (i % 7) * 0.4),
          -0.5 - (i % 3) * 0.2,
          cz + Math.sin(a) * (3 + (i % 7) * 0.4)
        );

        m.rotation.y = -a;
      });

      // Animasi riak air
      bahanLaut.uniforms.uWaktu.value = t;

      penyu.position.set(
        15 + Math.cos(t * 0.25) * 5,
        -0.25,
        24 + Math.sin(t * 0.25) * 5
      );

      penyu.rotation.y = -t * 0.25;

      temanPenyu.forEach(({ p, x, z }, i) => {
        const a = t * 0.2 + i * 2;

        p.position.set(
          x + Math.cos(a) * 6,
          -0.35,
          z + Math.sin(a) * 6
        );

        p.rotation.y = -a;
      });

      sirip.forEach((s, i) => {
        s.rotation.z =
          Math.sin(t * 2.5) * 0.35 * (i % 2 ? 1 : -1);
      });

      perahu.forEach((p, i) => {
        p.position.y = Math.sin(t * 1.3 + i) * 0.1;
        p.rotation.z = Math.sin(t + i) * 0.03;
      });

      umbul.forEach((m, i) => {
        m.rotation.y = Math.sin(t * 2 + i * 0.5) * 0.3;
      });

      kawanan.forEach(({ e, sayap }, i) => {
        const a = t * 0.16 + i * 1.05;
        const rx = 24 + i * 6;
        const rz = 20 + i * 5;

        e.position.set(
          Math.cos(a) * rx,
          14 + i * 1.6 + Math.sin(t * 0.8 + i),
          -18 + Math.sin(a) * rz
        );

        e.rotation.y = Math.atan2(
          -Math.sin(a) * rx,
          Math.cos(a) * rz
        );

        sayap.forEach((s, j) => {
          s.rotation.z =
            (j ? -1 : 1) * Math.sin(t * 4.5 + i) * 0.55;
        });
      });

      if (bergerak) {
        camera.position.lerp(tujuan, 0.05);
        kontrol.target.lerp(pandang, 0.05);

        if (camera.position.distanceTo(tujuan) < 0.1) {
          bergerak = false;
        }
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
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();

          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      hapusGerbang();
      renderer.dispose();
      renderer.domElement.remove();

      pemain.current = null;
    };
  }, [jenis]);

  return (
    <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl">
      <div
        ref={wadah}
        className="min-h-0 w-full flex-1 touch-none overflow-hidden"
      />

      <div className="absolute inset-x-2 bottom-2 flex flex-col items-center gap-2">
        <p className="rounded-xl bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
          {aktif < 0
            ? "Jalan: WASD atau panah. Lari: Shift. Geser mouse untuk memutar kamera."
            : TUR[aktif].teks}
        </p>

        {aktif < 0 && (
          <div className="grid grid-cols-3 gap-1">
            {[
              ["", ""],
              ["KeyW", "▲"],
              ["", ""],
              ["KeyA", "◀"],
              ["KeyS", "▼"],
              ["KeyD", "▶"],
            ].map(([kode, ikon], i) =>
              kode ? (
                <button
                  key={kode}
                  aria-label={kode}
                  className="h-10 w-10 touch-none select-none rounded-lg bg-black/60 text-white"
                  onPointerDown={() =>
                    pemain.current?.tekan(kode, true)
                  }
                  onPointerUp={() =>
                    pemain.current?.tekan(kode, false)
                  }
                  onPointerLeave={() =>
                    pemain.current?.tekan(kode, false)
                  }
                  onPointerCancel={() =>
                    pemain.current?.tekan(kode, false)
                  }
                >
                  {ikon}
                </button>
              ) : (
                <span key={i} />
              )
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-1.5">
          <button
            onClick={() => jalanJalan.current()}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${
              aktif < 0 ? "bg-lime-600" : "bg-amber-700"
            }`}
          >
            Jalan-jalan
          </button>

          {TUR.map((t, i) => (
            <button
              key={t.nama}
              onClick={() => terbang.current(i)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold text-white sm:text-sm ${
                i === aktif ? "bg-lime-600" : "bg-green-800"
              }`}
            >
              {t.nama}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}