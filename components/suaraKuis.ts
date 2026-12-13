let ctx: AudioContext | null = null;

// Jeda singkat supaya suara "pop" klik tombol selesai dulu, baru hasil jawaban berbunyi
const JEDA = 0.1;

function ambilCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  // Ikut diam kalau pemain mematikan efek suara lewat menu pengaturan
  if (document.documentElement.dataset.bisu === "1") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// Satu petikan senar (teknik Karplus-Strong): derau singkat yang diputar berulang dan makin meredup
function petik(
  c: AudioContext,
  freq: number,
  mulai: number,
  { detik = 0.9, redam = 0.996, volume = 0.35, redup = 0 } = {}
) {
  const sr = c.sampleRate;
  const n = Math.round(sr / freq);
  const panjang = Math.floor(sr * detik);
  const buf = c.createBuffer(1, panjang, sr);
  const d = buf.getChannelData(0);

  const senar = new Float32Array(n);
  for (let i = 0; i < n; i++) senar[i] = Math.random() * 2 - 1;
  for (let i = 0; i < panjang; i++) {
    const j = i % n;
    d[i] = senar[j];
    senar[j] = redam * 0.5 * (senar[j] + senar[(j + 1) % n]);
  }

  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  const t = c.currentTime + mulai;
  g.gain.setValueAtTime(volume, t);
  g.gain.linearRampToValueAtTime(0, t + detik);

  if (redup) {
    // Saringan nada tinggi supaya bunyinya tumpul ("dung")
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = redup;
    src.connect(f);
    f.connect(g);
  } else {
    src.connect(g);
  }
  g.connect(c.destination);
  src.start(t);
}

// "Ting" kecil yang berkilau di ujung nada benar
function kilau(c: AudioContext, freq: number, mulai: number) {
  const t = c.currentTime + mulai;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.42);
}

// Jawaban benar: petikan naik ceria (do - mi - sol - do) ditutup dengan kilau
export function suaraBenar() {
  const c = ambilCtx();
  if (!c) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    petik(c, f, JEDA + i * 0.09, { detik: 0.9 });
  });
  kilau(c, 2093, JEDA + 0.27);
}

// Jawaban salah: memutar file suara sendiri (public/musik/salah.mp3)
let audioSalah: HTMLAudioElement | null = null;

export function suaraSalah() {
  if (typeof window === "undefined") return;
  // Ikut diam kalau pemain mematikan efek suara lewat menu pengaturan
  if (document.documentElement.dataset.bisu === "1") return;
  if (!audioSalah) {
    audioSalah = new Audio("/musik/salah.mp3");
    audioSalah.volume = 0.8;
  }
  const a = audioSalah;
  // Jeda singkat supaya suara "pop" klik tombol selesai dulu, sama seperti suaraBenar
  setTimeout(() => {
    a.currentTime = 0;
    a.play().catch(() => {});
  }, JEDA * 1000);
}