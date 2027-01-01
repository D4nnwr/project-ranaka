import * as THREE from "three";

function kanvas(l: number, t: number, gambar: (g: CanvasRenderingContext2D) => void) {
  const k = document.createElement("canvas");
  k.width = l;
  k.height = t;
  gambar(k.getContext("2d")!);
  const tx = new THREE.CanvasTexture(k);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

// muka koin: [warna dasar, warna tengah, tulisan, angka, berlubang]
function koin(dasar: string, tengah: string, tulisan: string, angka: string, lubang = false) {
  return kanvas(256, 256, (g) => {
    const lingkar = (r: number, isi: string) => {
      g.beginPath();
      g.arc(128, 128, r, 0, 6.29);
      g.fillStyle = isi;
      g.fill();
    };
    lingkar(128, dasar);
    lingkar(82, tengah);
    g.strokeStyle = g.fillStyle = "#3d3526";
    g.lineWidth = 5;
    for (const r of [118, 82]) {
      g.beginPath();
      g.arc(128, 128, r, 0, 6.29);
      g.stroke();
    }
    // tulisan melingkar
    g.font = "bold 24px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    [...tulisan].forEach((huruf, i) => {
      g.save();
      g.translate(128, 128);
      g.rotate(((i - (tulisan.length - 1) / 2) * 17 * Math.PI) / 180);
      g.fillText(huruf, 0, -100);
      g.restore();
    });
    for (let i = -6; i <= 6; i++) {
      g.beginPath();
      g.arc(128 + Math.sin(i * 0.22) * 100, 128 + Math.cos(i * 0.22) * 100, 6, 0, 6.29);
      g.fill();
    }
    g.font = "bold 60px serif";
    g.fillText(angka, 128, lubang ? 178 : 134);
    if (lubang) {
      g.fillStyle = "#3b0d10";
      g.fillRect(100, 88, 56, 56);
      g.strokeRect(100, 88, 56, 56);
    }
  });
}

function uangKertas(warna: string, tinta: string, angka: string) {
  return kanvas(256, 128, (g) => {
    g.fillStyle = warna;
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = g.fillStyle = tinta;
    g.lineWidth = 5;
    g.strokeRect(8, 8, 240, 112);
    g.lineWidth = 1;
    for (let r = 6; r < 44; r += 4) {
      g.beginPath();
      g.ellipse(70, 66, r, r * 0.85, 0, 0, 6.29);
      g.stroke();
    }
    for (let y = 58; y < 100; y += 7) g.fillRect(132, y, 100, 2);
    g.font = "bold 22px serif";
    g.fillText("DE JAVASCHE BANK", 38, 30);
    g.font = "bold 34px serif";
    g.fillText(angka, 160, 52);
    g.fillText(angka, 18, 114);
  });
}

// Baki pajangan mata uang, alas di y = 0, menghadap sumbu +z
export function buatMataUang() {
  const grup = new THREE.Group();
  const bahan = (tx: THREE.Texture, logam = 0) => {
    const m = new THREE.MeshStandardMaterial({ map: tx, metalness: logam, roughness: logam ? 0.42 : 0.9 });
    m.addEventListener("dispose", () => tx.dispose());
    return m;
  };
  const beludru = new THREE.MeshStandardMaterial({ color: "#5a1018", roughness: 1 });
  function pasang(g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) {
    const b = new THREE.Mesh(g, m);
    b.position.set(x, y, z);
    b.receiveShadow = true;
    grup.add(b);
    return b;
  }

  pasang(new THREE.BoxGeometry(1.95, 0.05, 1.4), beludru, 0, 0.025, 0);

  const jenis: [string, string, string, string, boolean?][] = [
    ["#cfd3d6", "#cfd3d6", "NEDERLAND", "2½G"],
    ["#d6ac45", "#d6ac45", "INDONESIA", "500"],
    ["#a96a3c", "#a96a3c", "NED INDIE", "1C"],
    ["#c9ced2", "#d2a73f", "INDONESIA", "1000"],
    ["#9c8450", "#9c8450", "KUTAI", "10", true],
  ];
  const sisi = new THREE.MeshStandardMaterial({ color: "#8f8466", metalness: 0.6, roughness: 0.4 });
  const muka = jenis.map((j) => bahan(koin(...j), 0.45));
  for (let i = 0; i < 10; i++) {
    const n = (i + Math.floor(i / 5) * 2) % 5;
    const r = [0.16, 0.135, 0.12, 0.15, 0.14][n];
    const b = pasang(new THREE.CylinderGeometry(r, r, 0.035, 32), [sisi, muka[n], sisi], -0.72 + (i % 5) * 0.36, 0.07, i < 5 ? 0.12 : 0.48);
    b.rotation.y = Math.PI / 2; // supaya gambar koin tegak
  }

  // papan miring berisi uang kertas
  const papan = new THREE.Group();
  papan.position.set(0, 0.31, -0.42);
  papan.rotation.x = -0.7;
  grup.add(papan);
  papan.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.66, 0.03), beludru));
  const lembar: [string, string, string][] = [
    ["#cfd8c0", "#3f5a3c", "5"], ["#e0c9b0", "#8a3b2a", "10"], ["#c3d2dc", "#2d4a6b", "25"],
    ["#e4d9a8", "#6b5a1e", "50"], ["#d8c2d0", "#5e2f52", "100"], ["#cbd9cf", "#2c5b52", "500"],
  ];
  lembar.forEach((data, i) => {
    const uang = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.27), bahan(uangKertas(...data)));
    uang.position.set(-0.61 + (i % 3) * 0.61, i < 3 ? 0.155 : -0.155, 0.018);
    papan.add(uang);
  });

  return grup;
}