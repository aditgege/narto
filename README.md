# Jojo Mart Studio V8.3

## Genggaman otomatis dan kamera POV

**Coba contoh** lewat ikon folder di bilah atas. Pilih **Genggaman dan POV.json** untuk membuka sepuluh klip yang bisa diedit. **Genggaman dan POV.mp4** berisi hasil render vertikal tanpa suara.

1. Buka **Karakter → Prop**. Pilih tokoh lalu pilih benda. Coba botol, gelas es teh, sapu, ponsel atau koper.
2. Geser **Ukuran benda** dari 70% hingga 135%. Centang **Lihat genggaman dari dekat** dan seret pratinjau untuk memeriksa ibu jari dari belakang. Klik **Terapkan**. Untuk tokoh buatan, gunakan tab **Atribut** di generator.
3. Di tab **Kamera**, pilih **Sudut pandang**. Gunakan **Tokoh POV** untuk memilih pemeran. Untuk dua sudut dari momen yang sama, duplikasikan klip lalu ganti sudut di salinannya. **Reset kamera** mengembalikan tampilan utama.

| Sudut pandang | Nilai JSON | Pemakaian |
|---|---|---|
| Kamera utama | `normal` | Tampilan awal klip |
| Detail genggaman | `detail` | Ikuti benda atau titik serah terima |
| Dari mata tokoh | `first` | Pandangan pemegang benda, pembeli, atau kasir |
| Dari bahu tokoh | `shoulder` | Lihat aksi melewati bahu pemeran |
| Samping kiri dan kanan | `left`, `right` | Lihat jarak tangan ke badan dan lawan bicara |
| Dari atas | `top` | Periksa posisi tangan terhadap meja |
| Dari bawah | `low` | Lihat tokoh dari sudut rendah |

Contoh dua klip untuk editor JSON

```json
[
  {"cam":"jaka","rig":{"jaka":{"prop":"glass","propSize":115}},"pov":"detail"},
  {"jojo":"transaksi","aktivitas":"bayar","pembeli":"ubi","pov":"first","povActor":"guest0"}
]
```

**Cakupan.** Semua 29 benda di menu Prop memakai genggaman otomatis. Mesin menghitung bentuk permukaan di tiap jalur jari saat benda atau ukurannya berubah. Pilihan ukuran berlaku per tokoh per klip. Lokasi genggam perlu ditentukan saat membuat model baru yang memiliki pegangan khusus. Gagang koper memakai penanda horizontal. Aksi kasir tetap memakai koreografi dua tangan untuk produk rak dan uang. Pilihan Prop biasa tidak mengganti produk yang sedang dipindahkan pada transaksi.

## Aktivitas kasir

Buka **index.html** dan klik **Aktivitas kasir** di atas pratinjau. Pilih penjaga, pembeli, produk, suasana serta pasangan harga dan tunai. Geser pengatur waktu untuk melihat tangan saat menerima barang atau uang. Tombol **Sisipkan aktivitas** menambah klip setelah klip yang sedang dipilih.

- **Genggaman** aktif otomatis untuk aktivitas kasir. Tangan pembeli yang menerima barang juga membawanya pulang. Tangan satunya menangani uang. Lihat **Detail genggaman.mp4** untuk gerak lambat. Pada transaksi lengkap, jeda sekitar detik 3,5, 6,37 dan 9,59 untuk memeriksa serah terima barang, tunai dan kembalian.
- **Transaksi lengkap** berlangsung 13 detik. Centang **Pisahkan jadi 5 klip** agar tiap langkah punya durasi, dialog, dan pengaturan kamera sendiri. Pilih satu aksi saja jika hanya butuh potongan pendek.
- **Kasir - Jaka.json** berisi lima klip yang bisa diedit. Cak Mat melayani Jaka yang membeli kopi. **Kasir - Ubi.json** berisi satu transaksi Mbak Imah dan Ubi dengan camilan UFO. Kedua contoh juga tersedia dalam MP4 vertikal tanpa suara.
- Untuk mengubah transaksi yang sudah dibuat, pilih klipnya, buka **Aktivitas kasir**, lalu klik **Ganti aktivitas**. Penggantian memakai susunan kasir bawaan dan berlaku untuk satu klip. Untuk mengganti seluruh rangkaian, sisipkan lagi lima langkah dengan pilihan barang dan pemeran yang sama.
- Pembeli yang didukung adalah Jaka dan Ubi. Penjaga memakai model Generator. Pilih gerakan **Ngobrol** untuk menambahkan gestur bicara dengan dialog. Hindari memberi properti tangan lain, mengubah jalur, atau memindahkan etalase saat transaksi. Gerakan tangan memakai posisi rak dan etalase yang ditetapkan untuk aktivitas ini. Warna uang merupakan penanda animasi.

| Aksi | ID | Durasi awal |
|---|---|---|
| Ambil dan pindai | ambil | 2,5 detik |
| Serahkan barang | serahkan | 2,5 detik |
| Bayar tunai | bayar | 3 detik |
| Beri kembalian | kembali | 3 detik |
| Bawa belanjaan | bawa | 2 detik |

Contoh masukan **Skrip AI** untuk satu rangkaian.

```json
[{"jojo":"transaksi","aktivitas":"semua","produk":"ufo","penjaga":"imah","pembeli":"ubi","harga":15000,"tunai":20000,"suasana":"warungGaib"}]
```

Gunakan `kopi`, `mi`, `teh`, `susu` atau `ufo` untuk produk. Lihat `checkout.amounts` di **manifest.json** untuk pilihan harga dan tunai. Kembalian dihitung otomatis. Untuk dialog, gunakan `guest0` sebagai pembicara penjaga dan `jaka` atau `ubi` sebagai pembicara pembeli.


## Jojo Mart · studio animasi 3D

Saat dibuka pertama kali, studio menampilkan empat klip uji tanpa dialog. **Jojo Mart.mp4** berdurasi 12 detik dengan rasio 9:16. Buka **Jojo Mart.json** lewat ikon folder untuk mengedit versinya. Jika menggunakan ZIP, ekstrak seluruh folder dan buka **index.html** di Chrome atau Edge desktop.

- Klik **Jojo Mart** di atas pratinjau untuk menyisipkan klip. Pilih Depan toko, Meja kasir, Ganti sif, Penunggu, atau Teras. Pilih Siang, Malam, atau Jam gaib.
- Pilih **Penjaga** untuk memakai Cak Mat, Mbak Imah, desain di proyek aktif, atau model manusia yang disimpan lewat Generator. Untuk mengubah tampilan penjaga, klik namanya di panel kiri. Pilih gerakannya lewat daftar tepat di bawah nama. Untuk dialog penjaga, pilih **Ngobrol**.
- Ubi, Mbah, dan Jaka tetap tersedia di pustaka gerak. Untuk memakai model tersimpan mereka, buka **Karakter**. Pilih kamera pemeran di panel Gerak untuk mengubah siapa yang terlihat.
- Buka **Dunia 3D → Jojo Mart** untuk memindahkan objek di denah dan memeriksa hasilnya di kamera klip. Kios, etalase, rak, renceng, kulkas, stok depan, toples, penunggu, papan jalan, dan pelataran dapat diatur di sana. Toples berada pada ketinggian etalase. Bila etalase dipindah, pindahkan juga toplesnya.
- **Klip baru** meneruskan desain dan susunan set aktif. Tombol **Jojo Mart** menggunakan set awal. **Duplikat** juga membawa dialog, pose, prop, dan efek.
- Ikon proyek baru di bilah atas menyediakan **Studio kosong**, **Contoh 4 klip**, dan **Salin draf lama** bila draf sebelumnya tersedia. Draf Jojo Mart terpisah dari draf lama. Daftar desain memakai penyimpanan browser yang sama pada lokasi berkas yang sama. Saat pindah folder atau komputer, gunakan JSON proyek untuk membawa pemeran yang sudah dipasang.

### Contoh Skrip AI

```json
[
  {"jojo":"depan","suasana":"warungMalam","duration":3},
  {"jojo":"kasir","extras":[{"preset":"imah","action":"wave","rig":{"x":0,"z":-1.6}}]},
  {"jojo":"gaib","suasana":"warungGaib"}
]
```

Pilihan tampilan adalah `depan`, `kasir`, `jaga`, `gaib`, dan `tamu`. Pilihan suasana adalah `warungSiang`, `warungMalam`, dan `warungGaib`. Gunakan `mat` atau `imah` sebagai preset penjaga. Kode tersebut dibuat ringkas untuk masukan. Proyek tersimpan memuat data lengkap setiap klip agar tetap dapat diedit setelah impor.

## Panduan fitur sebelumnya

Contoh berkas dari versi sebelumnya tersedia di folder pengembangan. Paket Jojo Mart berisi contoh khusus Jojo Mart dan contoh JSON pilihan.


Buka **index.html** dengan Chrome atau Edge desktop. Jika memakai ZIP, ekstrak seluruh folder dulu. Biarkan folder `src` dan `vendor` berada di samping halaman. Tidak perlu server, akun, API key, atau koneksi internet.

## V7 · properti, gerakan, gaya dan efek

Klik ikon folder untuk membuka **Tes properti V7.json** (vertikal, 18 detik) atau **Tes aksi V7.json** (horizontal, 16,5 detik). Keduanya tes visual tanpa dialog. Simpan proyek aktif dulu sebelum membuka berkas lain.

### Properti khas

Buka **Dunia 3D**, pilih tab pemilik, lalu **Pakai set lengkap** untuk menata empat objek. Susunan awal menyesuaikan rasio saat set dibuat. Untuk menambahkan satu objek saja ke latar yang sudah ada, pilih jenis, varian dan **Buat objek**. Pindahkan objek lewat **Denah**, cek posisi di **Kamera klip** dan **Terapkan ke klip**. Set tidak mengganti pemeran. Gunakan **Karakter → Prop** untuk benda di tangan. Pilihan khas pemeran aktif ada di baris pertama dan bisa juga dipakai tokoh lain.

| Pemilik | Benda di tangan | Objek dunia dengan tiga varian per jenis |
| --- | --- | --- |
| Ubi | Pemindai, remote UFO, spesimen | UFO, kapsul, konsol, pemancar |
| Mbah | Keris, dupa, ramuan | Meja ritual, dupa, rak pusaka, alas ritual |
| Jaka | Koin hoki, kupon, semanggi | Motor, mesin hoki, hadiah, meja Jaka |

UFO melayang dan patroli berputar di tempat. Varian mendarat tetap di tanah. Garis pemindai, lampu remote, asap dupa, koin dan semanggi bergerak mengikuti waktu klip. Kendaraan hanya sebagai properti. Remote belum mengendalikan UFO. Belum ada interaksi ambil, letakkan, naik atau deteksi tabrakan otomatis.

### Gerakan dan pose

- Pilih **Mbah → Bangkit** untuk transisi dari bersila. **Berdiri** langsung memberi pose tegak. **Duduk kembali** mengakhiri gerakan dengan bersila. Untuk bicara sambil berdiri gunakan **Pose & langkah → Postur Mbah → Berdiri**.
- Ubi, Mbah, Jaka dan tokoh generator bisa **Jalan**, **Lari**, **Lompat** dan **Jongkok**. Jalan dan lari tanpa tujuan dilakukan di tempat. Lompat sekali di awal aksi dan jongkok kembali tegak menjelang akhir klip.
- Untuk berpindah tempat, pilih **Jalur 3D**, klik tujuan dan pilih **Lari** lalu **Pakai jalur**. Studio menyesuaikan durasi lari terhadap panjang jalur dan durasi rekaman suara. Untuk dialog sambil lari pilih **Ngobrol** dan atur **Langkah** ke **Lari**. Buat klip terpisah untuk bangkit, berlari lalu duduk. **Klip baru** membawa posisi akhir dan postur Mbah.
- Contoh skrip untuk menguji bangkit lalu berlari di kampung.

```json
[{"tags":"village mbah.rise","duration":1.5},{"tags":"village mbah.run follow.mbah","duration":2.5,"rig":{"mbah":{"endX":10,"fx":"speed"}}}]
```

### Desain dan efek

**Generator → Gaya** berisi 12 desain awal. Coba tag `mafia gempal rambut-putih`, `petir`, `plasma`, `mutan`, `koki` atau `ajaib`. Taruh nama preset di depan karena preset mengganti penampilan. Ubah 20 model rambut, 18 baju, detail wajah dan atribut satu per satu. **Simpan desain** menyimpan tampilan dasar. Gunakan **Duplikat** untuk membawa juga prop dan efek di klip.

**Karakter → Manpu** menyediakan 28 simbol emosi. **Karakter → Efek** dan **Generator → Efek** menyediakan 13 efek aksi. Satu simbol dan satu efek dapat tampil bersama per tokoh. Keduanya memakai waktu **Masuk** dan **Keluar** yang sama. Sinar plasma mengumpulkan energi sebelum menembak. Pilih warna dan arah di layar. Efek digambar di atas render 3D mengikuti posisi tubuh dan tangan, tanpa tumbukan atau kerusakan lingkungan.

```json
[{"cam":"custom","extras":[{"preset":"mafia","rig":{"fx":"money"}}]},{"cam":"mbah","mbah":"cast","rig":{"mbah":{"stance":"stand","manpu":"rage","fx":"beam","tone":"violet","aim":"left","enter":0.1,"exit":0.95}}}]
```


## Gerak bicara Mbah dan Jaka

Di pustaka gerak, pilih **Mbah** atau **Jaka** lalu **Ngobrol**. Studio memilih pembicara itu di tab **Dialog**. Masukkan rekaman suara, teks, atau keduanya. Tanpa keduanya, gerakan contoh bisa langsung diputar. Untuk dialog sambil melakukan aksi lain, tetapkan **Pembicara** di tab Dialog.

Mbah menggerakkan alis, kumis dan telunjuk. Jaka mengangkat sebelah alis, mengangguk dan membuka telapak tangan. Suara mengatur bukaan mulut, jeda dan tekanan gestur. Teks membantu menentukan vokal, penutupan bibir serta intonasi pertanyaan dan seruan. Pencocokan fonem adalah perkiraan. Animasi tangan otomatis memakai tangan yang bebas. Pose jari manual, melambaikan tangan, merapal dan transaksi tetap diutamakan.

Di skrip AI gunakan tag `mbah.talk` atau `jaka.talk`. Jika hanya satu aktor memilih gerakan ini dan pembicara tidak ditentukan, studio otomatis memilihnya. Karakter buatan juga bisa memakai gerak bicara Jaka. Efek suara dan narator tidak menggerakkan bibir. Tidak perlu mengubah format berkas proyek.

## Gerak bicara Ubi

Pilih **Ubi** sebagai pembicara di tab Dialog. Suara yang dimasukkan lewat **Audio dialog** mengatur bukaan rahang dan jeda. Ketik teks yang sesuai agar bentuk mulut mengikuti perkiraan vokal dan penutupan bibir pada bunyi B, M dan P. Suara saja tetap bisa menggerakkan mulut. Trek efek suara tidak menggerakkan mulut.

Gerak kepala, antena dan tangan mengikuti tekanan suara. Tanpa audio, teks dipetakan ke durasi klip. Untuk langsung mencoba tanpa teks atau rekaman, pilih **Ngobrol**. Gerakan memakai waktu klip sehingga bisa diputar ulang dan digeser per frame. Waktu fonem hanya perkiraan, tanpa pengenalan ucapan. Buka **Yang Ngikutin Ubi - Sound Design.json** untuk menyunting contoh. Hasil ekspor terbarunya ada di **Yang Ngikutin Ubi - Lip Sync.mp4**.

## Dunia 3D V6 — generator latar dan prop

Klik **Dunia 3D** di bilah atas. Pilih jenis model dan varian, lalu **Buat objek**. Rumah, warung, pohon, semak, meja, kursi, peti, lampu jalan, pagar, batu, jalan, dan gerobak adalah mesh 3D prosedural, bukan gambar latar. Ada tiga varian per jenis dan warna bebas. Pilih permukaan rumput, pasir atau batu. **Contoh kampung** menyediakan 13 objek untuk uji skala; **Kosongkan** mengosongkan draf.

- Denah menampilkan objek aktual dari atas: klik/seret objek untuk memilih/memindahkan. Grid berjarak 5 unit, skala penggaris 1 m. Geser akurat lewat X/Z, atur putaran dan skala 0,5–1,5. Satu unit dunia sekitar 30 cm; Jaka setinggi sekitar 1,7 m. Pintu, furnitur, pohon, dan prop dibuat relatif terhadap karakter. Ukuran di panel dan garis batas di denah mengikuti mesh varian yang dipilih, termasuk atap dan tajuk pohon.
- **Dunia 3D** menampilkan set dan pemeran saat ini; seret untuk orbit dan scroll untuk zoom. **Kamera klip** menampilkan framing asli yang akan dirender. Objek bisa diduplikat/dihapus dan desain disimpan lokal di pustaka.
- **Terapkan ke klip** hanya mengubah klip aktif; **Pakai di semua klip** membawa set ke seluruh linimasa setelah konfirmasi. Klip baru dan duplikat menyalin set. Draf yang ditutup tanpa menerapkan tidak mengubah proyek. Ctrl+Z mengurungkan penerapan. Save proyek JSON menyimpan setiap model, posisi dan varian.
- Jalur 3D dan kamera chase tetap bekerja pada set buatan. Tidak ada simulasi tabrakan, jadi susun jalur agar karakter tidak menembus rumah. Prop yang dipegang masih lewat panel Karakter/Generator; objek set tidak otomatis dapat dipegang.
- Contoh JSON: `{"cam":"jaka","set":"customworld","scenery":{"ground":"grass","items":[{"type":"house","variant":0,"color":"#e8bf89","x":-10,"z":-12,"yaw":0,"scale":1}]}}`. Gunakan manifest.json untuk jenis/varian dan batas. Maksimal 60 objek per klip. Proyek versi sebelumnya tetap bisa dibuka.

## Generator karakter V5

Buka **+ Generator** di bilah atas. Satu kerangka 3D manusia `human@1` dipakai bersama Jaka dan tokoh tambahan. Setiap tokoh mempunyai bagian tubuh, warna dan gerakan sendiri. Ubi dan Mbah tetap punya model khusus. Lihat **Tes generator.json** lewat tombol folder atau putar **Tes generator.mp4** untuk contoh tanpa cerita.

1. Pilih contoh dari **Pustaka**, tekan **Acak desain** atau masukkan tag seperti `gempal, keriting, kumis, kemeja merah` lalu tekan **Pakai tag**. Hanya bagian yang disebut dalam tag yang berubah. Acak desain mempertahankan nama dan gerakan.
2. Atur **Badan**, **Wajah**, **Rambut**, **Baju** dan **Atribut**. Seret pratinjau untuk memutar. Tombol **Wajah** di pratinjau memperbesar kepala. Tombol **Klip** menampilkan susunan pemeran dengan kamera proyek.
3. Beri nama dan tekan **Simpan desain** untuk menyimpan penampilan di browser, termasuk kacamata dan aksesori. Pustaka lokal terpisah dari proyek. Menutup panel tanpa menekan **Pakai di klip** membatalkan perubahan klip.
4. Pilih aksi di bawah model. Buka **Gerak** untuk mata, jari, putaran kepala dan badan, serta koordinat awal dan tujuan. Isi X atau Z tujuan untuk berjalan. Pilih **Gabung klip ini** atau **Klip baru sendiri** lalu **Pakai di klip**. Saat menggabungkan tokoh, kamera kembali ke tampilan grup dan posisi awal dihitung dari jalur pemeran lain. Tidak ada simulasi tabrakan.
5. Klik nama tokoh di kiri di bawah **Pose & langkah** untuk mengubah tokoh itu atau mengeluarkannya dari klip. Ubah pembicara di tab Dialog. **Klip baru** melanjutkan dari titik akhir, sedangkan **Duplikat** menyalin semua gerakan. Simpan proyek JSON untuk membawa seluruh desain yang dipakai ke komputer lain. Untuk menyimpannya di pustaka baru, buka tokoh dari klip, lalu tekan **Simpan desain**.

### Kata kunci lokal

Gunakan nama opsi yang tersedia, pisahkan dengan spasi atau koma. Kata kunci diproses offline. Tidak ada pemahaman kalimat bebas. Contoh lain meliputi `tinggi kurus mohawk jaket hitam kacamata`, `mungil bob pipi-merah garis ungu` dan `botak berkumis galak hoodie kuning`. Warna tunggal mengatur atasan. Untuk rambut gunakan `rambut-hitam` atau `rambut-putih`, atau pilih warna bebas di tab Rambut. Tag yang tidak dikenali membatalkan seluruh masukan itu.

### Skrip AI dan tokoh tambahan

Setiap klip menerima hingga empat anggota `extras` selain pemeran utama. Pakai `cam` bernilai `custom` jika seluruh pemeran berasal dari generator. Untuk gabungan, pilih kamera pemeran utama seperti `jaka`. Gunakan `speaker` dari `guest0` hingga `guest3` sesuai urutan. Setiap anggota memiliki `action` dan `rig` sendiri mengikuti opsi Jaka, termasuk `via` untuk belokan, prop, manpu dan waktu gerak. Fitur gambar Jalur 3D dan pemilih kamera follow khusus pemeran utama. Untuk memakai ulang desain yang sama lewat AI, salin objek tokoh dari **Skrip AI → Dari proyek** dan ubah aksi atau pose per klip. Daftar pilihan ada di bagian `generator` dalam **manifest.json**.

```json
[{"duration":3,"cam":"custom","extras":[{"name":"Bowo","build":135,"hair":"curl","detail":"stache","outfit":"jacket","action":"wave","rig":{"shirt":"#ed443c","hand":"peace","manpu":"shine"}}]}]
```

## Studio Karakter V4

Klik **Karakter** di bilah atas. Pilih Ubi, Mbah, atau Jaka sebagai model dasar. Seret pratinjau untuk memutar model, atau pilih salah satu dari empat sudut. **Terapkan** menggunakan model yang sedang dipilih dan mempertahankan gerakannya. Jika belum ada di layar, **Tambah** memasukkannya ke klip aktif.

- **Atribut** mengatur warna baju, kulit, warna detail, kacamata dan satu aksesori. Centang **Atribut di semua klip** jika ingin penampilan karakter yang dipilih konsisten sepanjang proyek. Pilihan ini tidak menambah pemeran di klip lain.
- **Simpan varian** menyimpan model dan atribut dengan nama pilihan di browser. Untuk menggunakannya lagi, pilih model dasar yang sama lalu buka daftar varian. Saat pindah komputer, simpan proyek JSON sesudah menerapkan varian. Daftar varian lokal tidak ikut berpindah.
- **Prop** menambahkan satu objek 3D ke tangan di klip aktif. Pilih kipas berputar, ponsel, botol, paket atau tongkat. Posisi objek mengikuti titik pegangan, tanpa simulasi fisika jari, melepas, atau bertukar benda.
- **Manpu** memberi satu simbol emosi animasi per karakter per klip. Geser Masuk dan Keluar untuk mengatur rentang tampil. Simbol digambar di atas hasil render agar selalu menghadap penonton, mengikuti kepala dan ikut diekspor.
- **Klip baru** membawa atribut ke klip berikutnya dan mengosongkan prop, efek dan manpu. **Duplikat** juga menyalin prop, efek, manpu dan timing.

Buka **Tes karakter.json** melalui tombol folder untuk melihat contoh tanpa dialog. Hasil ekspor ada di **Tes karakter.mp4**. Untuk menguji dari **Skrip AI**, tempel contoh berikut.

```json
[{"tags":"studio ubi.idle ubi.glasses.round ubi.gear.phones ubi.prop.fan ubi.manpu.sweat","duration":3,"rig":{"ubi":{"shirt":"#ff750e","enter":0.15,"exit":0.9}}}]
```

Gunakan tag sesuai **manifest.json**. Warna `shirt`, `skin` dan `accent` berupa #rrggbb. Waktu manpu `enter` dan `exit` berupa fraksi dari durasi, 0 sampai 1. Jangan mengatur kolom yang sama sekaligus lewat tag dan rig. Renderer mengambil bentuk dari kode yang sudah ada. Perubahan warna dan aksesori tidak mengubah struktur rig. Belum ada impor model 3D baru atau produk dari foto.

Kode tampilan dan simbol ada di `src/assets.js`. Panel editor dan varian lokal ada di `src/wardrobe.js`. Uji otomatis tambahan ada di `test/wardrobe.cjs`.

## Dunia 3D

Pilih satu klip, lalu pilih **Ubi**, **Mbah** atau **Jaka** di panel kiri. Buka **Jalur 3D**. Peta menampilkan kampung dari atas. Seret titik pertama ke posisi awal, klik beberapa tujuan lalu pilih **Pakai jalur**. Klip mempertahankan set buatan atau memakai kampung, dengan kamera yang mengikuti karakter. Durasi bisa bertambah otomatis agar langkah tidak terlalu cepat, dengan batas 15 detik per klip. Jika lintasan sangat panjang, gunakan beberapa klip.

- Di **Kamera**, pilih **Dari belakang** untuk mengikuti arah belokan. Gunakan sudut horizontal 0° untuk posisi tepat di belakang. Kamera **Tetap** dengan **Ikuti karakter** tetap mengikuti posisi tetapi arah pandangnya konstan.
- Seret gambar ke samping untuk mengorbit 360° atau ke atas dan bawah untuk elevasi. Roda mouse mengubah zoom. Di studio polos, kamera tetap ortografis agar pose diam sesuai versi lama.
- Jalur melewati hingga 12 titik antara awal dan tujuan. Rute memakai kurva dan jarak tempuh aktual. Titik tumpuan kaki ditahan di tanah, dengan ayunan tangan berlawanan. Beri ruang untuk berbelok. Hindari titik berhimpitan dan putaran balik mendadak.
- Lokasi saat ini adalah satu set kampung. Peta tidak menghitung jalan bebas rintangan. Karakter bisa menembus objek di luar jalan. Objek yang terlalu dekat di antara kamera dan subjek dapat disembunyikan. Tinggi permukaan tetap datar.
- Contoh **Dunia 3D.json** dan **Dunia 3D.mp4** berisi 18 detik latihan tanpa dialog. Draf versi 3 memakai tempat penyimpanan terpisah. Proyek JSON versi sebelumnya bisa dibuka dengan ikon folder.

## Tag aset

Buka **Skrip AI → Tes tag**. Tag mengacu pada model dan gerakan yang sudah ada. Lihat `manifest.json` untuk daftar ID. Contoh ringkas berikut bisa langsung ditempel.

```json
[{"tags":"village jaka.idle chase.jaka","duration":6,"rig":{"jaka":{"z":6,"via":[[0,1],[-2,-2]],"endX":-5,"endZ":-3}}}]
```

`idle` membuat tubuh bebas dari aksi tambahan saat kaki mengikuti jalur. `via` adalah daftar koordinat X dan Z di antara posisi awal dan akhir. Untuk tiga pemeran, gunakan misalnya `studio ubi.wave mbah.grin jaka.nod`. Studio akan menolak tag tidak dikenal dan parameter ganda. Ekspor proyek menyimpan parameter lengkap hasil penerjemahan tag. Geometri karakter tetap berada di kode studio. Belum ada pembuat kostum atau model baru dari teks.

## Uji gerakan

Tekan **Spasi** untuk memutar empat klip tes tanpa dialog. Klik linimasa untuk menggeser waktu. Jika masih melihat tampilan lama, muat ulang halaman. Proyek versi pertama masih bisa dibuka melalui ikon folder. Draf versi ini disimpan dengan kunci lokal terpisah.

1. Di **Gerak → Pemeran**, pilih siapa yang terlihat. Pilih **Studio polos** atau **Kampung 3D**. Di kiri, pilih Ubi, Mbah atau Jaka lalu klik gerakannya. Satu klip boleh berisi aksi ketiga karakter sekaligus. Memilih gerakan karakter di luar layar akan menampilkan bertiga. Tarik kumis memakai Ubi dan Mbah.
2. **Pose & langkah** mengatur bentuk mata, pandangan, rotasi kepala dan badan, bentuk jari satu tangan, serta perpindahan. Bentuk jari mencakup terbuka, tunjuk, dua jari dan kepal. Tidak ada pengaturan ruas jari individual. Ekspresi Ubi juga bisa dipilih di Gerak. Ekspresi Jaka dan Mbah mengikuti aksi dan pengaturan mata.
3. Isi **Awal X**, **Akhir X**, **Awal Z** dan **Akhir Z** dalam satuan dunia. Positif X ke kanan dan positif Z ke arah kamera standar sebelum diputar. Posisi relatif terhadap titik awal pemeran dalam komposisi yang dipilih. Semua pemeran dapat berjalan. Jalur membuat Mbah otomatis berdiri. Putaran badan kosong akan mengikuti arah jalan. Tidak ada deteksi tabrakan atau pencarian rute otomatis.
4. **Mulai jalan**, **Selesai jalan**, dan **Mulai aksi** memakai bagian dari durasi klip. Misalnya pada klip 5 detik, 0,4 berarti 2 detik. Waktu mulai aksi mengatur gerakan tubuh. Parameter pandangan dan jari berlaku sepanjang klip. Untuk mengubah pose lagi, gunakan klip berikutnya.
5. **Kamera → Ikuti karakter** menjaga subjek di tengah. Kamera juga bisa mengorbit atau melakukan zoom. Gerakkan mouse sambil menahan tombol di pratinjau untuk memutar kamera. Gunakan roda mouse untuk zoom. Cek framing setelah mengubah pemeran, lokasi atau rasio.
6. **Klip baru** meneruskan posisi akhir dengan gerakan netral. **Duplikat** menyalin semua pengaturan. Tombol panah menukar urutan klip. Gunakan Ctrl+Z, Ctrl+Y atau tombol riwayat. Simpan proyek JSON melalui **Simpan**. Editor menyimpan satu draf lokal per browser dan lokasi file.
7. **Dialog** menerima audio MP3/WAV per klip. Audio disimpan dalam JSON, dapat dipratinjau, digeser waktunya, dan disertakan saat ekspor. Mulut bergerak selama dialog audio, belum memiliki sinkronisasi fonem. **Ekspor** membuat MP4 H.264 pada 12, 24 atau 30 fps. Cobalah resolusi draf dahulu untuk proyek panjang. Biarkan tab terbuka saat ekspor. Tombol kamera mengunduh satu gambar PNG.

## Memakai AI sebagai penyusun gerakan

Buka **Skrip AI → Salin panduan AI**. Tempel panduan ke percakapan AI bersama instruksi sendiri. Tempel JSON hasilnya ke editor. Cek pesan validasi, lalu pilih **Terapkan ke linimasa**. Ini mengganti linimasa aktif dan dapat dibatalkan dengan Ctrl+Z. Simpan proyek lama dahulu jika ingin menyimpan dua versi. Tombol **Tes gerak** memberi contoh tanpa perlu menghubungi layanan AI.

Studio bekerja offline dan tidak mengirim isi proyek kepada AI. Format masukan berupa JSON, tanpa eksekusi JavaScript dari AI. Salinan daftar parameter tersedia dalam **Panduan AI.txt**. AI dapat menggabungkan aset yang sudah tersedia. Gerakan baru, interaksi benda, karakter dan set tambahan membutuhkan implementasi di kode.

## Menambah kemampuan studio

- `src/rig.js` membangun mesh dan menghitung pose setiap frame dari waktu lokal klip. Hitung semua perubahan sebagai fungsi waktu agar pengguna bisa menggeser linimasa mundur.
- `src/world.js` menempatkan objek 3D dan menghitung jalur, arah, ayunan dan langkah di bidang X/Z. Saat membuat lokasi tambahan, gunakan bidang jalan Y=0. Tambahkan pilihan di `#set` serta penanganan lokasi di rig dan renderer.
- `src/ui.js` mengatur pustaka gerak per karakter, klip, kontrol dan validasi impor. `src/director.js` menangani parameter pose, panduan AI dan masukan JSON. Saat menambahkan gerakan, daftarkan ID di tracks lalu implementasikan pose di rig. Perbarui Panduan AI.txt dari panduan di aplikasi.
- `src/export.js` mengambil sampel pose dan kamera per frame dengan WebCodecs dan mp4-muxer. Ekspor memakai memori lokal sampai selesai.

## Persyaratan dan lisensi

Pratinjau memerlukan WebGL dan akselerasi grafis. Ekspor MP4 memerlukan encoder H.264 WebCodecs di browser, serta AAC jika klip berisi dialog audio. Jika encoder tidak tersedia, periksa pengaturan akselerasi grafis dan gunakan Chrome atau Edge desktop. Uji pengembangan opsional dengan Node dan Playwright Chromium tersedia di `test/studio.cjs`.

Pustaka lokal dan lisensi disertakan di `vendor` untuk Three.js 0.160.1, mp4-muxer 5.2.2, dan Plus Jakarta Sans. Model bergaya kartun ini dibuat secara prosedural untuk studio. Detailnya merupakan pendekatan dari mockup.

## Jimat Anti Miskin — contoh dialog

Buka `Jimat Anti Miskin.json` dengan tombol folder. Enam klip berisi lima dialog ElevenLabs berbahasa Indonesia, properti `jimat`, aksi Ubi `pay`, dan set warung custom. Putar `Jimat Anti Miskin.mp4` untuk hasil ekspor 1280×720 pada 24 fps. Audio dialog tersemat dalam JSON; tidak memerlukan API key untuk diputar atau diekspor ulang.

## Format TikTok

Proyek baru memakai 9:16 (default ekspor 720×1280, 24 fps). Rasio proyek yang sudah ada tetap dipertahankan. Caption vertikal dibatasi ke area tengah agar tidak berdekatan dengan tombol dan deskripsi TikTok. Gunakan Full HD untuk 1080×1920 bila siap mengunggah. Format episode: konflik langsung, eskalasi tiga beat, jeda visual, reveal yang mengejutkan, reaksi, cut. Target awal 23–28 detik; evaluasi berdasarkan retensi awal, durasi tonton rata-rata, dan persentase selesai.

## Sound design (Audio FX)

Buka Audio FX di toolbar. Tambahkan file audio lokal (maksimal 30 detik per cue), atur mulai dalam detik dari awal video dan volume 0–1. Efek dapat bertumpuk dengan dialog, tidak menggerakkan mulut, serta tersimpan dalam JSON dan masuk ke hasil MP4. Batas 32 cue. Posisi cue bersifat absolut; jika panjang/urutan klip diubah, sesuaikan offset efek. Contoh `Yang Ngikutin Ubi - Sound Design.json` berisi 11 cue, termasuk ambience kampung, napas panik, detak jantung, langkah mendekat dan reaksi akhir. Versi asli tetap tersedia.

## Facial acting dan contact kaki Ubi

- Pose & langkah → Ekspresi wajah memiliki 10 pose eksplisit: Netral, Takut, Kaget, Serius, Licik, Skeptis, Senang, Sedih, Marah, Bingung. Otomatis menjaga ekspresi bawaan aksi untuk proyek lama. Ekspresi bekerja independen dari aksi badan, manpu, dan viseme dialog.
- Untuk perubahan emosi di dalam satu shot, pilih Ekspresi awal, Ekspresi wajah, Mulai/Selesai transisi wajah (fraksi durasi), Intensitas ekspresi. Tanpa timing / ekspresi awal, pose langsung aktif. Arah tatapan (look) tetap terpisah. Contoh: `{"rig":{"ubi":{"emotionFrom":"neutral","emotion":"fear","emotionStart":0.20,"emotionEnd":0.5,"emotionStrength":1,"look":"right"}}}`. Lip sync tetap memakai cue ucapan.
- Ubi: kelopak bergerak di ruang bola mata, alis fleksibel, pupil mengecil ketika takut/kaget dan mulut dapat turun menjadi frown; kaki idle memakai telapak lebih dekat ke garis panggul, lutut tidak melipat ke samping, dan yaw sandal lebih sejajar. Walk/run/jump tetap menggunakan solver langkah.
- Untuk preview: proyek `test/face-qc/Facial Rig - Acting Test.json` dapat diimpor ke Studio. Grid 30 ekspresi dan perbandingan idle tersedia di `test/face-qc`. Gunakan close-up saat menyusun komedi, jangan berharap skor naskah cukup tanpa ekspresi, shot continuity, dan acting test.
## Misi Mars — prop kit V1

Dunia 3D → tab **Mars** menyediakan 10 jenis objek dan 30 varian (termasuk variasi warna dan bentuk). Pilih varian, buat objek, lalu pindahkan, putar, ganti warna, simpan desain atau duplikat seperti prop lama. Regolith Mars tersedia sebagai permukaan. Tombol **Contoh koloni Mars** menyusun 10 contoh objek. Buka `Mars Prop Catalog.html` untuk melihat ketiga set varian, atau impor `Mars Starter Colony.json` ke Studio.

Model dibuat dari geometri 3D ringan dan diinstancing oleh generator yang sama; tidak ada request AI per penghuni. Standar: 3.3 unit per meter, Y=0, muka akses +Z; habitat pribadi sekitar 3.7 × 4.5 m, tinggi pintu sekitar 1.8 m. Interior pribadi merupakan model cutaway terpisah untuk ruang pemain, bukan interior yang sudah terhubung secara otomatis. Varian area kubah: taman, hidroponik, kolam; ruang komunal: kantin, lounge, arcade.

Ini kit prop tahap pertama, belum game multiplayer, belum sistem akun, klaim kamar, collision, atau navigasi antar ruangan. ID prop stabil di `src/mars-props.js` dan `manifest.json`. Model dapat dipakai lagi dari generator untuk membuat instance tanpa AI tambahan. Uji: `test/mars-props.cjs`.

### Terrain Mars V2
Regolith Mars otomatis memakai terrain 3D deterministik berwarna mineral, hamparan debu, kawah, bukit, tebing berlapis, dan kerikil instanced. Area tengah sampai +/-36 unit dipertahankan rata pada y=-0.018 untuk kontak prop/karakter; relief besar mulai di luar area build. Permukaan lain tidak berubah. Terrain dibuat sekali ketika Mars pertama dipilih. Tidak ada permintaan AI maupun tekstur eksternal. Preview: `Mars Terrain - Colony.png`, `Mars Terrain - Panorama.png`. Uji: `test/mars-terrain.cjs`.

### Misi Mars — cast dan akting dramatis
Generator → Gaya: pilih **Jaka — Misi Mars** atau **Ayah Jaka — Misi Mars**. Preset ini terpisah dari Mbah dan Jaka asli. Jaka memakai pakaian kerja sederhana, rambut pendek, wajah letih. Ayah memakai rambut uban, kumis, garis usia, kemeja sederhana. Model Mars memakai celana kontinu mengikuti IK lutut, tangan kiri dengan jari artikulasi, dan palet sepatu khusus.
Generator → Wajah: ekspresi, ekspresi awal, intensitas, dan waktu transisi. Generator → Gerak: Akting tubuh, pose awal, dan timing. Pose: lelah, dengarkan, ungkap rahasia, terharu, rangkul, terpaku, kecewa, memohon, tekad baru. Semua dapat digabung dengan arah mata dan dialog/viseme. Posisi tangan kiri yang memegang prop tetap dipertahankan.
Buka `Mars Cast - Rig Test.json` untuk tes akting tanpa dialog; ini bukan episode final. Uji: `test/mars-cast.cjs`.

### Misi Mars — latar episode pengantar
Dunia 3D → **Cerita**. Tiga preset siap pakai: pilih Ruang rumah Jaka (interior), Rumah sederhana (eksterior), atau Pesawat koloni (kedatangan Mars), lalu gunakan tombol set contoh. Sembilan jenis prop, total 27 varian. Interior adalah cutaway dengan dinding yang tetap terlihat dari kamera: TV tabung, kipas, sofa, meja receh/tagihan/berkas, dapur kecil; pencahayaan interior otomatis memakai intensitas lebih redup. Eksterior memakai halaman kampung dan jalur tanah organik. Shuttle penumpang memiliki ramp terhubung ke hatch serta kaki pendaratan.
Semua props bisa dipindah dan diubah warna di generator. Impor `Mars Story Locations.json` untuk tiga lokasi bersama model Jaka dan ayah baru, tanpa dialog. Preview aktual: `Mars Story - Rumah Interior.png`, `Mars Story - Rumah Eksterior.png`, `Mars Story - Landing.png`. Uji `test/mars-story.cjs`.

### Jojo Mart V8.2 - Alien base species
The Generator > Badan includes Human, Cephalid, Cyclops, Insectoid, Gelatin and Bumkin (twin-lobed head). These are persistent base IDs, not merely preset costumes. New alien silhouettes have separate crania, eyes, gills/horns/antennae, body appendages and species-specific feet. The original articulated skeleton, mouth visemes, gaze, facial acting, clothing, prop hands and walk/run/jump/crouch motions are retained; antenna/fins use time-sampled secondary motion. Base options are recorded in manifest / AI guide. Existing human@1 and earlier projects continue to load. Save and recall custom alien designs as usual. Test project: Alien Base Species Test.json; still model and expression previews test/alien-base-qc. No new video rendered.
Jojo Mart header and roadside opening-hours board now read BUKA 24 JAM - KECUALI KIAMAT.
## Costume Collection
26 fitted procedural costumes (46 total), grouped Daily/Work/Fantasy/Future/Nyeleneh in Generator > Baju. Each new item has two customizable pigments and a stable outfit ID. Each is also available as a ready-to-use human preset ("costume_" + ID); for aliens retain their base/preset and override outfit. The native cached garment geometry is attached to the torso and supports the shared animation rig. Human costume pants use the established continuous trouser rig. Alien anatomy is retained.

Examples:
- {"preset":"costume_warungApron","rig":{"x":1.4,"z":-1.5}}
- {"preset":"alien_bumkin","outfit":"quantumSuit","rig":{"shirt":"#343953","accent":"#69d8ca","x":-1.5,"z":2}}
- {"base":"alien@insectoid","outfit":"retroPilot","action":"walk","rig":{"shirt":"#bd765b","accent":"#e2d6ab","x":-2,"endX":2}}

See manifest.generator.options.outfit and manifest.generator.costumes for IDs and palettes. Test: Costume Pack Test.json; node test/costume-pack.cjs checks 286 motion/species cases, native category/palette controls, preset and saved JSON round-trip. Previous human appearance pixel-identical.

### V8.3 agent-oriented cinematic toolkit
- Outfit IDs and ready presets in manifest.generator, 27 camera POVs in manifest.cameraPresets; camera auto targets current speaker or nearest listener for reaction. Use explicit povActor for deterministic staging.
- Portal destinations in manifest.jojo.portalDestinations and scenery.types.portalDoor. Use jojo: portal and tujuanPortal: verda, or place the explicitly reusable asset portalDoor. Existing warung scenes unchanged.
- See Agent Multiplanet Starter.json, Portal Multiplanet - Agent Guide.md, Camera Coverage Test.json, and Costume Pack Test.json. All native editor fixtures are data-only and validated. No audio/video is required to inspect the assets.

### Alien ocean vessel
Native scenery asset alienGalon, variants floor/Jojo counter. The animated liquid, label and internal light are available via Dunia 3D > Jojo Mart and manifest scenery.types.alienGalon. Episode-specific hand placement is recorded in the Tukar Galon renderer adapter.

## Mang Ujang - Bakso kit
Native character preset ujangBakso, Narto preset narto, modular baksoCart / baksoStool / baksoTeaTable / baksoBowl / baksoCoffee, sitStool pose and Jojo Mart midnight set. See Mang Ujang - Agent Guide.md and Mang Ujang - Bakso Kit.json.
## Git backup
This public repository contains the Studio editor, reusable 3D assets, vendor
dependencies, selected sample projects, technical guides and general QA scripts.
Open index.html in Chrome or Edge. Episode scripts and projects (naskah),
recorded voices, research references, generated previews and Final masters are
intentionally excluded and remain on the production computer. Some historical
examples mentioned above are only available in the local production copy.
Never commit API credentials, upload receipts, or local reference files.
