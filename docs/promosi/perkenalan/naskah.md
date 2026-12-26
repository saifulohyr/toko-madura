# Naskah suara, reel perkenalan (49 detik)

Tulisan sengaja mengikuti bunyi ("ha-pe", "we-a") supaya pembuat suara tidak salah baca. Baris kosong berarti ganti adegan.

    Warung Madura itu... buka dua puluh empat jam!
    Harga ratusan barang? Dihafal semua.
    Kasbonnya, dicatat di buku ini.
    Yang sekarang... entah di mana.
    Untungnya berapa? Ya... kira-kira, ada.
    Kenalin, Kaswar!
    Kasir warung, cukup dari ha-pe.
    Ketuk barangnya, langsung kehitung.
    Kembaliannya? Sudah dihitung!
    Kasbon? Tinggal ditagih, lewat we-a.
    Stok mau habis? Ketahuan duluan!
    Pulsa dan token, ikut kecatat.
    Labanya? Kelihatan jelas!
    Warungnya tetap dua puluh empat jam, kasirnya bisa santai.
    Kaswar. Coba gratis, di kaswar titik mai titik ai-di.

## Membuat ulang videonya

`video.js` berisi adegannya, `rakit.cjs` merender gambarnya, `suara.py` membuat musik dan efek lalu mencampurnya dengan suara orang.
Folder `BAHAN` harus berisi foto layar aplikasi (`layar/`) serta `three` dan `@fontsource/caveat` di `node_modules`.

    BAHAN=... OUT=... node rakit.cjs video senyap.mp4
    python3 suara.py $OUT/bunyi.json suara.wav --vo suara-orang.wav
    ffmpeg -i senyap.mp4 -i suara.wav -af "volume=3dB,alimiter=limit=0.78:attack=3:release=60:level=false" -c:v copy -c:a aac -b:a 192k kaswar-reel.mp4

Kalau rekaman suaranya diganti, sesuaikan potongannya di `BARIS` (`suara.py`) dan waktu tulisannya di `cap` (`video.js`).
