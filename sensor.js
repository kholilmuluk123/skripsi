// Input sensor (manual / API) dan tampilan hasil SPK
const SENSOR = { ph: 6.5, kelembapan: 60, suhu_tanah: 27 };
const BATAS = { ph: [3.5, 9, 0.1], kelembapan: [0, 100, 1], suhu_tanah: [10, 45, 0.5] };
let iklim = null;
const $ = (s) => document.querySelector(s);

// Satu pintu untuk semua data sensor (slider, angka, maupun API)
function setSensorData(data) {
  for (const [id, [min, max]] of Object.entries(BATAS)) {
    const raw = data?.[id];
    if (raw === null || raw === undefined || raw === "" || !Number.isFinite(Number(raw))) continue;
    SENSOR[id] = Math.min(max, Math.max(min, Number(raw)));
    $(`#r-${id}`).value = $(`#n-${id}`).value = SENSOR[id];
    $(`#v-${id}`).textContent = SENSOR[id] + (id === "kelembapan" ? "%" : id === "suhu_tanah" ? "°C" : "");
  }
  renderSPK();
}

function setIklim(months) {
  iklim = months.length ? {
    hujan: Math.round(months.reduce((s, m) => s + m.totalRain, 0) / months.length),
    udara: (months.reduce((s, m) => s + (m.avgMax + m.avgMin) / 2, 0) / months.length).toFixed(1),
    n: months.length
  } : null;
  renderSPK();
}

function tabel(judul, hasil, isi) {
  return `<h4>${judul}</h4><div class="scroll"><table><tr><th>Alternatif</th>${KRITERIA.map((k, j) => `<th>C${j + 1} ${k.nama} (${k.bobot.toFixed(3)})</th>`).join("")}</tr>${hasil.map(h => `<tr><td>${h.nama}</td>${isi(h).map(n => `<td>${n}</td>`).join("")}</tr>`).join("")}</table></div>`;
}

function renderSPK() {
  if (!iklim) {
    $("#ringkasan").textContent = "Menunggu data iklim...";
    $("#hasil").innerHTML = $("#detail").innerHTML = "";
    return;
  }
  const input = { ...SENSOR, udara: Number(iklim.udara), hujan: iklim.hujan };
  const hasil = hitungSAW(input);
  $("#ringkasan").innerHTML = `<span>🌡️ Rata-rata Suhu Udara (${iklim.n} Bln): <b>${iklim.udara}°C</b></span><span>🌧️ Rata-rata Curah Hujan/Bln: <b>${iklim.hujan} mm</b></span><span>🌱 Sensor Aktif: <b>pH ${SENSOR.ph} · Lembap ${SENSOR.kelembapan}% · Suhu Tanah ${SENSOR.suhu_tanah}°C</b></span>`;
  $("#hasil").innerHTML = hasil.map((h, i) => {
    const pct = Math.round(h.v * 100);
    const [label, kelas] = h.mutlak >= 0.85 ? ["Sangat Sesuai", "baik"] : h.mutlak >= 0.7 ? ["Cukup Sesuai", "cukup"] : ["Kurang Sesuai", "kurang"];
    const j = h.x.indexOf(Math.min(...h.x));
    const k = KRITERIA[j];
    const saran = h.x[j] === 5 ? "Semua kriteria berada pada rentang ideal." : `Perlu penyesuaian pada ${k.nama.toLowerCase()} (${input[k.id]}${k.unit} vs ideal ${h.ideal[j].join("–")}${k.unit}).`;
    return `<article class="crop ${kelas}">
      <div class="crop-head"><span class="crop-icon">${h.ikon}</span><div><b>#${h.rank} ${h.nama}</b><small><i>${h.latin}</i> · Panen ${h.panen}</small></div><div class="nilai"><strong>${pct}%</strong><em>${label}</em></div></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="ideal"><span>Ideal pH: <b>${h.ideal[0].join("–")}</b></span><span>Ideal Suhu Udara: <b>${h.ideal[1].join("–")}°C</b></span><span>Hujan/Bln: <b>${h.ideal[2].join("–")} mm</b></span><span>Ideal Kelembapan: <b>${h.ideal[3].join("–")}%</b></span><span>Ideal Suhu Tanah: <b>${h.ideal[4].join("–")}°C</b></span><span>Rujukan (pH, udara, hujan): <b>[${h.sumber}]</b></span></div>
      <p>💡 ${saran}</p></article>`;
  }).join("");
  $("#detail").innerHTML =
    `<h4>0. Bobot AHP (CR = ${AHP.CR.toFixed(3)}, ${AHP.CR <= 0.1 ? "konsisten" : "TIDAK konsisten"})</h4><ul>${KRITERIA.map(k => `<li>${k.nama}: ${k.bobot.toFixed(3)}</li>`).join("")}</ul>` +
    tabel("1. Matriks keputusan (skor 1–5)", hasil, h => h.x) +
    tabel("2. Matriks ternormalisasi (r = x / 5)", hasil, h => h.r.map(n => n.toFixed(2))) +
    `<h4>3. Nilai preferensi (V = Σ w × r)</h4><ol>${hasil.map(h => `<li>${h.nama}: ${h.v.toFixed(4)}</li>`).join("")}</ol>`;
}

async function ambilSensor() {
  const { SENSOR_API_URL: url, SENSOR_INTERVAL_MS: jeda = 10000 } = window.APP_CONFIG || {};
  if (!url) return;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setSensorData(await res.json());
    $("#mode").textContent = "Data sensor dari API · " + new Date().toLocaleTimeString("id-ID");
  } catch (e) {
    console.warn(e);
    $("#mode").textContent = "API sensor gagal, memakai nilai terakhir.";
  }
  setTimeout(ambilSensor, jeda);
}

for (const [id, [min, max, step]] of Object.entries(BATAS)) {
  for (const el of [$(`#r-${id}`), $(`#n-${id}`)]) Object.assign(el, { min, max, step });
  $(`#r-${id}`).addEventListener("input", e => setSensorData({ [id]: e.target.value }));
  $(`#n-${id}`).addEventListener("change", e => setSensorData({ [id]: e.target.value }));
}
setSensorData(SENSOR);
ambilSensor();
