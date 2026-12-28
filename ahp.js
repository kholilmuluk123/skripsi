// Pembobotan AHP (Saaty). Urutan baris/kolom: pH, suhu udara, curah hujan, kelembapan tanah, suhu tanah.
// Urutan harus sama dengan KRITERIA di spk.js.
// GANTI dengan penilaian pakar. Nilai di bawah hanya CONTOH/ASUMSI: pH > hujan = kelembapan > suhu udara = suhu tanah.
const MATRIKS_AHP = [
//  pH   udara hujan  lembap s.tanah
  [1,    3,    2,     2,     3],
  [1/3,  1,    1/2,   1/2,   1],
  [1/2,  2,    1,     1,     2],
  [1/2,  2,    1,     1,     2],
  [1/3,  1,    1/2,   1/2,   1]
];
function hitungAHP(M) {
  const n = M.length;
  const gm = M.map(b => Math.pow(b.reduce((p, x) => p * x, 1), 1 / n));
  const total = gm.reduce((a, b) => a + b, 0);
  const bobot = gm.map(g => g / total);
  const lambda = M.reduce((s, b, i) => s + b.reduce((t, x, j) => t + x * bobot[j], 0) / bobot[i], 0) / n;
  const RI = [0, 0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45][n];
  const CR = RI ? (lambda - n) / (n - 1) / RI : 0;
  return { bobot, lambda, CR };
}
const AHP = hitungAHP(MATRIKS_AHP);
if (typeof module !== "undefined") module.exports = { AHP, hitungAHP, MATRIKS_AHP };
