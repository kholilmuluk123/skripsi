# Dashboard Cuaca + SPK Kecocokan Tanaman (SAW)

## Metode
Bobot AHP (ahp.js), ranking SAW. 5 kriteria (pH tanah, suhu udara, curah hujan, kelembapan tanah, suhu tanah), 8 tanaman. Sumber angka dan asumsi: lihat RUJUKAN.md.
Normalisasi r = skor / 5 (maksimum skala), bukan maksimum kolom seperti SAW standar.

## Menjalankan
Unggah seluruh isi folder ke GitHub, aktifkan Settings → Pages.

## Menghubungkan sensor (ESP32)
ESP32 mengirim data ke API Anda, web membacanya (GET). Isi `SENSOR_API_URL` di config.js.
API harus HTTPS, mengizinkan CORS, dan mengembalikan:
`{"ph": 6.5, "kelembapan": 60, "suhu_tanah": 27}`
