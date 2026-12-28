import * as THREE from 'three';
const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    // Abaikan posisi kamera: langit selalu berada di jarak tak hingga
    vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = p.xyww;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uCoverage;
  uniform vec3 uZenith, uMid, uHorizon;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);

    // Gradasi biru: pucat di horizon, pekat di atas
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
    col = mix(col, uZenith, smoothstep(0.18, 0.7, h));

    // Lapisan 1: awan tipis menyapu (cirrus)
    vec2 uv = d.xz / (h + 0.18);
    vec3 p = vec3(uv.x * 0.7, uv.y * 1.8, uTime * 0.008);
    p.x += uTime * 0.006;
    float warp = fbm(p * 1.3);
    float wisp = fbm(p + warp * 1.6);
    float cirrus = smoothstep(0.72 - uCoverage * 0.4, 0.92, wisp);
    cirrus *= smoothstep(0.03, 0.14, h) * (1.0 - smoothstep(0.3, 0.65, h));
    col = mix(col, vec3(0.93, 0.95, 0.98), cirrus * 0.85);

    // Lapisan 2: gumpalan awan (cumulus) dekat horizon
    vec3 q = d * vec3(14.0, 38.0, 14.0) + vec3(uTime * 0.02, 0.0, 0.0);
    float puff = fbm(q);
    float group = smoothstep(0.35, 0.65, noise(d * 4.0 + 7.0));
    float band = smoothstep(0.004, 0.025, h) * (1.0 - smoothstep(0.035, 0.11, h));
    float cumulus = smoothstep(0.5, 0.66, puff) * band * group;
    // Bagian bawah lebih gelap, bagian atas terang
    float light = clamp((puff - fbm(q + vec3(0.0, 0.7, 0.0))) * 3.0 + 0.6, 0.0, 1.0);
    vec3 cloudCol = mix(vec3(0.50, 0.60, 0.74), vec3(1.0, 0.97, 0.93), light);
    col = mix(col, cloudCol, cumulus);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createRealisticSky({ coverage = 0.55 } = {}) {
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uCoverage: { value: coverage }, // 0 = sedikit awan, 1 = banyak awan
      uZenith: { value: new THREE.Color('#2f5c9e') },
      uMid: { value: new THREE.Color('#6d9fd8') },
      uHorizon: { value: new THREE.Color('#d5e4f2') },
    },
    side: THREE.BackSide,
    depthWrite: false,
  });

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), material);
  sky.frustumCulled = false;
  sky.renderOrder = -1000; // digambar paling awal, di belakang semua objek
  sky.onBeforeRender = () => {
    material.uniforms.uTime.value = performance.now() / 1000;
  };
  return sky;
}