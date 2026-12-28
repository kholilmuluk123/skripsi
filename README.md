# Dashboard Cuaca + SPK Kecocokan Tanaman (SAW)

## Metode
SAW, 3 kriteria (pH tanah, suhu udara, curah hujan), 8 tanaman. Sumber angka dan asumsi: lihat RUJUKAN.md.
V bersifat relatif antar-tanaman; label Sesuai dihitung dari skor mutlak.

## Menjalankan
Unggah seluruh isi folder ke GitHub, aktifkan Settings → Pages.

## Menghubungkan sensor (ESP32)
ESP32 mengirim data ke API Anda, web membacanya (GET). Isi `SENSOR_API_URL` di config.js.
API harus HTTPS, mengizinkan CORS, dan mengembalikan:
`{"ph": 6.5, "kelembapan": 60, "suhu_tanah": 27}`
