// SPK kecocokan tanaman - SAW. Rentang ideal = kelas S1 pada rujukan (lihat RUJUKAN.md)
const KRITERIA = [
  { id: "ph", nama: "pH tanah", bobot: 0, unit: "" },
  { id: "udara", nama: "Suhu udara", bobot: 0, unit: "°C" },
  { id: "hujan", nama: "Curah hujan/bulan", bobot: 0, unit: " mm" },
  { id: "kelembapan", nama: "Kelembapan tanah", bobot: 0, unit: "%" },
  { id: "suhu_tanah", nama: "Suhu tanah", bobot: 0, unit: "°C" }
];
// Dua rentang terakhir tiap tanaman: kelembapan tanah (%) dan suhu tanah (°C), masih ASUMSI
// hujan: [min, maks, pembagi ke mm/bulan]. 1 = sudah per bulan, 12 = tahunan, 3 / 3.5 = masa pertumbuhan
// Bobot diambil dari AHP (ahp.js); jika matriks tidak konsisten (CR > 0,1) perbaiki matriksnya
const hasilAHP = typeof AHP !== "undefined" ? AHP : require("./ahp.js").AHP;
KRITERIA.forEach((k, j) => { k.bobot = hasilAHP.bobot[j]; });
const TANAMAN = [
  ["🥔","Singkong / Ubi Kayu","Manihot esculenta","6–9 bulan",[5.2,7],[22,28],[1000,2000,12],"1, 2",[40,70],[25,30]],
  ["🌾","Padi Sawah Tadah Hujan","Oryza sativa","3–4 bulan",[5.5,8.2],[24,29],[175,500,1],"1",[80,100],[25,32]],
  ["🥜","Kacang Tanah","Arachis hypogaea","3–3,5 bulan",[6,7],[25,27],[400,1100,3.5],"3",[50,70],[25,30]],
  ["🌽","Jagung","Zea mays","3–3,5 bulan",[5.8,7.8],[20,26],[500,1200,12],"1",[50,80],[21,30]],
  ["🌶️","Cabai Merah","Capsicum annuum","3–4 bulan",[6,7],[21,27],[600,1200,12],"1, 6",[60,80],[24,30]],
  ["🫘","Kedelai","Glycine max","2,5–3 bulan",[5.5,7.5],[23,25],[350,1100,3],"1, 4",[60,80],[25,30]],
  ["🧅","Bawang Merah","Allium cepa","2–2,5 bulan",[6,7.8],[20,25],[350,600,12],"1, 5",[50,70],[22,28]],
  ["🍅","Tomat","Solanum lycopersicum","2,5–3 bulan",[6,7.5],[18,26],[400,700,3],"7, 8",[60,80],[20,27]]
].map(([ikon, nama, latin, panen, ph, udara, [a, b, n], sumber, lembap, tanah]) =>
  ({ ikon, nama, latin, panen, sumber, ideal: [ph, udara, [Math.round(a / n), Math.round(b / n)], lembap, tanah] }));

// Skor 1-5 (aturan buatan sendiri): 5 = di rentang S1, turun sesuai jarak terhadap lebar rentang
function skor(x, [min, max]) {
  const jarak = Math.max(min - x, x - max, 0) / (max - min);
  if (jarak === 0) return 5;
  if (jarak <= 0.25) return 4;
  if (jarak <= 0.5) return 3;
  if (jarak <= 1) return 2;
  return 1;
}

function hitungSAW(input) {
  const X = TANAMAN.map(t => KRITERIA.map((k, j) => skor(input[k.id], t.ideal[j])));
  const hasil = TANAMAN.map((t, i) => {
    const r = X[i].map((x) => x / 5);
    const v = r.reduce((s, n, j) => s + n * KRITERIA[j].bobot, 0);
    const mutlak = X[i].reduce((s, n, j) => s + (n / 5) * KRITERIA[j].bobot, 0);
    return { ...t, x: X[i], r, v, mutlak };
  }).sort((a, b) => b.v - a.v);
  // nilai sama = peringkat sama
  hasil.forEach((h, i) => {
    h.rank = i && Math.abs(hasil[i - 1].v - h.v) < 1e-9 ? hasil[i - 1].rank : i + 1;
  });
  return hasil;
}
if (typeof module !== "undefined") module.exports = { hitungSAW };
