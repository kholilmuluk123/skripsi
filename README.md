# Dashboard Cuaca + SPK Kecocokan Tanaman (SAW)

## Metode
- Alternatif: 8 tanaman. Kriteria (bobot): pH 0,30; kelembapan 0,25; suhu tanah 0,20; curah hujan 0,25.
- Skor 1-5 menurut jarak nilai dari rentang ideal (lihat `skor()` di spk.js), semua benefit.
- Normalisasi r = x / max kolom; preferensi V = Σ w × r.
- V bersifat relatif antar-tanaman. Label Sesuai dihitung dari skor mutlak (x/5): >=85% Sangat, >=70% Cukup.
- Bobot, rentang ideal, dan ambang adalah nilai awal: validasi dengan literatur/pakar.
- Curah hujan = rata-rata 5 bulan setelah bulan berjalan.

## Menjalankan
Unggah seluruh isi folder ke GitHub, aktifkan Settings → Pages.

## Menghubungkan sensor (ESP32)
ESP32 mengirim data ke API Anda, web membacanya (GET). Isi `SENSOR_API_URL` di config.js.
API harus HTTPS, mengizinkan CORS, dan mengembalikan:
`{"ph": 6.5, "kelembapan": 60, "suhu_tanah": 27}`
