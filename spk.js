// SPK kecocokan tanaman - metode SAW (Simple Additive Weighting)
const KRITERIA = [
  { id: "ph", nama: "pH tanah", bobot: 0.30, unit: "" },
  { id: "kelembapan", nama: "Kelembapan tanah", bobot: 0.25, unit: "%" },
  { id: "suhu_tanah", nama: "Suhu tanah", bobot: 0.20, unit: "°C" },
  { id: "hujan", nama: "Curah hujan/bulan", bobot: 0.25, unit: " mm" }
];
// urutan rentang ideal: pH, kelembapan, suhu tanah, hujan
const TANAMAN = [
  ["🥔","Singkong / Ubi Kayu","Manihot esculenta","6–9 bulan",[5,7.5],[30,60],[22,33],[50,180]],
  ["🌾","Padi Sawah","Oryza sativa","3–4 bulan",[5.5,7],[70,95],[22,32],[150,350]],
  ["🥜","Kacang Tanah","Arachis hypogaea","3–3,5 bulan",[5.5,6.8],[40,65],[23,31],[60,150]],
  ["🌽","Jagung","Zea mays","3–3,5 bulan",[5.8,7.2],[45,70],[21,30],[85,200]],
  ["🌶️","Cabai Rawit / Merah","Capsicum annuum","3–4 bulan",[6,7],[50,72],[20,29],[60,160]],
  ["🫘","Kedelai","Glycine max","2,5–3 bulan",[5.8,7],[45,68],[22,30],[70,170]],
  ["🧅","Bawang Merah","Allium cepa","2–2,5 bulan",[5.6,6.8],[45,65],[22,30],[40,130]],
  ["🍅","Tomat","Solanum lycopersicum","2,5–3 bulan",[5.8,6.8],[55,75],[18,27],[60,150]]
].map(([ikon, nama, latin, panen, ...ideal]) => ({ ikon, nama, latin, panen, ideal }));

// Skor 1-5: 5 = dalam rentang ideal, turun sesuai jarak relatif terhadap lebar rentang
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
  const maks = KRITERIA.map((_, j) => Math.max(...X.map(b => b[j])));
  return TANAMAN.map((t, i) => {
    const r = X[i].map((x, j) => x / maks[j]); // semua benefit
    const v = r.reduce((s, n, j) => s + n * KRITERIA[j].bobot, 0);
    const mutlak = X[i].reduce((s, n, j) => s + (n / 5) * KRITERIA[j].bobot, 0);
    return { ...t, x: X[i], r, v, mutlak };
  }).sort((a, b) => b.v - a.v || b.mutlak - a.mutlak);
}
if (typeof module !== "undefined") module.exports = { hitungSAW };
