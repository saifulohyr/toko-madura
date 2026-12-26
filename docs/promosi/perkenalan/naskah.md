# Naskah suara, reel perkenalan (45 detik)

Rekam satu baris satu kali, lalu tempel di detiknya. Kecilkan suara video ke sekitar 30% saat suara orang masuk.

| Detik | Dibaca |
| --- | --- |
| 0 | Warung Madura itu buka dua puluh empat jam. |
| 3 | Harga ratusan barang, dihafal semua. |
| 6 | Kasbonnya? Dicatat di buku ini. |
| 8 | Yang sekarang entah di mana. |
| 10 | Untungnya berapa? Ya, kira-kira ada. |
| 13 | Kenalin, Kaswar. Kasir warung, cukup dari HP. |
| 17 | Ketuk barangnya, langsung kehitung. |
| 21 | Kembaliannya juga sudah dihitung. |
| 24 | Kasbon tinggal ditagih lewat WA. |
| 28 | Stok mau habis, ketahuan duluan. |
| 31 | Pulsa dan token ikut kecatat. |
| 34 | Labanya kelihatan jelas. |
| 37 | Warungnya tetap dua puluh empat jam, kasirnya bisa santai. |
| 41 | Kaswar. Coba gratis di kaswar titik my titik id. |

## Membuat ulang videonya

`video.js` berisi adegannya, `rakit.cjs` merender gambarnya, `suara.py` membuat musik dan efeknya.
Folder `BAHAN` harus berisi foto layar aplikasi (`layar/`) serta `three` dan `@fontsource/caveat` di `node_modules`.

    BAHAN=... OUT=... node rakit.cjs video senyap.mp4
    python3 suara.py $OUT/bunyi.json suara.wav
    ffmpeg -i senyap.mp4 -i suara.wav -af "volume=-2dB,alimiter=limit=0.75:level=false" -c:v copy -c:a aac -b:a 192k kaswar-perkenalan.mp4
