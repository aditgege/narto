# Aset Kota Jojo Mart

Buka **index.html** di browser, lalu buka **Dunia 3D → Kota**. Semua model dibuat oleh kode lokal. Nama toko Pak Narto tetap **Jojo Mart**. Proyek yang sudah tersimpan tetap memakai latar semula sampai kamu menerapkan perubahan.

## Pilih aset
Pilih salah satu dari 20 jenis, tentukan satu dari tiga varian, lalu klik **+ Buat objek**. Di denah, geser objek ke posisinya. Panel objek menyediakan warna, sudut, ukuran dan koordinat. Angka ukuran di panel mengikuti batas luar model. Jaka setinggi sekitar 1,7 m dan 3,3 unit dunia setara dengan 1 m. Bangunan menghadap +Z. Arah jalan utama sejajar sumbu X.

**Katalog Kota.png** menampilkan 60 varian dengan skala gambar yang disesuaikan per model. **Kawasan Jojo Mart.png** memperlihatkan ketiga susunan dari sudut yang lebih lebar.

## Coba lingkungan
Gunakan pilihan kawasan dan **Pakai contoh kawasan** untuk mengganti draf. Periksa hasil lewat **Dunia 3D** atau **Kamera klip**, baru klik **Terapkan ke klip**. Pilih **Tutup** untuk membatalkan. Simpan proyek ke JSON jika ingin menggunakannya di perangkat lain.

| Pilihan | Isi lingkungan |
| --- | --- |
| Gang permukiman | Rumah, kos, gapura RT, pos ronda, lapak bunga, pikap |
| Jalan niaga | Kedai, apotek, pangkas rambut, bengkel, lapak martabak, angkot |
| Koridor transit | Halte, jalur penyeberangan, mikrobus, taksi, gedung dan rusun |

Buka **Kota Jojo Mart.json** lewat ikon folder untuk melihat tiga susunan sebagai klip terpisah. Set tiap klip bisa diubah sendiri. Set dapat memuat maksimal 60 objek, termasuk isi toko. Bus dan mobil merupakan properti statis untuk ditata. Bangunan di sekeliling toko dirancang untuk tampak luar.

## Menguji interaksi barang
**Jaka dan Ubi - Botol.json** memuat dua contoh terpisah di jalan niaga. Dalam satu contoh Ubi berjalan membawa botol. Di contoh lain Ubi menaruhnya di etalase. Buka **Aksi prop** untuk memilih sumber, tujuan, tokoh dan benda. Untuk serah terima, opsi **Penerima berjalan membawa barang** menentukan gerakan setelah barang berpindah.

## Untuk pembuat klip
Nama model, palet dan urutan varian ada di **manifest.json** pada bagian `scenery.types`, keluarga `kota`. Contoh satu objek yang dapat disisipkan ke `scenery.items` adalah `{"type":"kotaRuko","variant":1,"x":11.78,"z":-4.15,"yaw":0,"scale":1}`. Panggil `kotaSet('niaga','warungSiang')` di kode Studio untuk membuat set baru. Untuk masukan JSON gunakan data set dari proyek contoh.

Semua aset kota berbentuk model prosedural Three.js di **src/city.js**. Studio merender ulang setiap objek ketika jenis, varian, atau warnanya diubah. Atlas WebP dipakai untuk ikon pilihan.
