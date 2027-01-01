// Motif kain ulap doyo, digambar di kanvas 512 x 650
export function gambarUlapDoyo(g: CanvasRenderingContext2D) {
  const L = 512, T = 650;
  const garis = (x: number, lebar: number, warna: string) => {
    g.fillStyle = warna;
    g.fillRect(x, 0, lebar, T);
  };

  // dasar merah dengan tepi gelap
  garis(0, L, "#b3172f");
  garis(0, 14, "#17121a");
  garis(L - 14, 14, "#17121a");

  // tiga jalur ikat krem bermotif belah ketupat
  for (const tengah of [108, 256, 404]) {
    garis(tengah - 50, 100, "#17121a");
    garis(tengah - 44, 5, "#3f8f6a");
    garis(tengah + 39, 5, "#3f8f6a");
    garis(tengah - 36, 72, "#d8ccb0");

    for (let y = 0; y < T; y += 5) {
      // 0 di ujung belah ketupat, 1 di bagian terlebar
      const t = 1 - Math.abs(((y % 130) / 130) * 2 - 1);
      const lebar = t * 32;
      const geser = (y / 5) % 2 ? 3 : -1; // tepi bergerigi khas tenun ikat
      g.fillStyle = "#231b1f";
      g.fillRect(tengah - lebar - 5 + geser, y, 7, 4);
      g.fillRect(tengah + lebar - 2 - geser, y, 7, 4);
      if (lebar > 14) g.fillRect(tengah - (lebar - 14) + geser, y, Math.max(3, (lebar - 14) * 2), 4);
      g.fillStyle = t > 0.7 ? "#b3172f" : "#d8ccb0";
      if (t > 0.55) g.fillRect(tengah - (t - 0.55) * 22, y, (t - 0.55) * 44, 4);
      // segitiga kecil di pinggir jalur
      g.fillStyle = "#231b1f";
      g.fillRect(tengah - 36, y, (1 - t) * 14 + geser, 4);
      g.fillRect(tengah + 36 - (1 - t) * 14, y, (1 - t) * 14 - geser, 4);
    }
  }

  // garis-garis tipis di antara jalur
  for (const x of [32, 176, 324, 470]) {
    garis(x, 3, "#e98aa8");
    garis(x + 7, 5, "#17121a");
    garis(x + 16, 3, "#e98aa8");
  }

  // serat benang supaya terlihat seperti tenunan
  g.fillStyle = "rgba(0,0,0,0.14)";
  for (let y = 0; y < T; y += 4) g.fillRect(0, y, L, 1);
}