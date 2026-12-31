# Jojo Mart — Pintu Multiverse (Multiplanet)

Aset reusable di **Jojo Mart > Pintu Multiverse**, pilih tujuan dari dropdown. Atau di **Dunia 3D > Jojo Mart > Pintu Multiverse**, pilih Varian, buat objek, atau gunakan set lengkap dengan portal. Pintu kayu tidak menutupi etalase karena berdiri di sisi kiri toko. Animasi portal berjalan mengikuti waktu klip secara deterministik; tidak membuat benda baru tiap frame.

## Untuk agent / JSON

Shortcut baru, satu klip yang dapat di-edit seperti klip biasa:
~~~json
{"name":"Pintu antarbintang Jojo Mart","aspect":"9:16","clips":[
  {"jojo":"portal","tujuanPortal":"closed","duration":3},
  {"jojo":"portal","tujuanPortal":"orbit","duration":3},
  {"jojo":"portal","tujuanPortal":"pyra","duration":3},
  {"jojo":"portal","tujuanPortal":"verda","duration":3},
  {"jojo":"portal","tujuanPortal":"nivora","duration":3},
  {"jojo":"portal","tujuanPortal":"thalassa","duration":3}
]}
~~~

tujuanPortal hanya untuk shortcut jojo:"portal". Validator menormalisasi shortcut ke scenery; untuk menyunting klip yang sudah dinormalisasi, ubah properti scenery.items portal, jangan tambahkan kembali shortcut. Aset eksplisit:
~~~json
{"type":"portalDoor","variant":4,"color":"#12735f","x":-9.12,"z":0.65,"yaw":0,"scale":1}
~~~

Nomor variant tidak berubah:
- 0 closed (tertutup)
- 1 orbit (bintang kembar, planet orbit)
- 2 pyra (planet gurun)
- 3 verda (planet hutan bioluminesen)
- 4 nivora (planet es)
- 5 thalassa (planet samudra)
- 6 mirror (dimensi paralel kota)
- 7 ancient (era bumi kuno)

Manifest: jojo.portalDestinations serta scenery.types.portalDoor.destinations mencatat ID/nama/kind/deskripsi. portalDoor adalah pintu fisik dengan kusen, daun pintu berengsel (pose terbuka/tertutup per variant), bidang visual asli berbasis canvas, dan cahaya/partikel 3D yang dibatasi ke dalam bukaan. Tujuan adalah visual pandangan dari portal, bukan level planet penuh atau teleport otomatis; perpindahan tokoh masih dikontrol lewat rig dan klip berikutnya. Pertahankan posisi/rotasi/skala pintu antar klip saat mengganti tujuan. warungSet() lama tetap sama; hanya warungPortalSet() menambah pintu samping.

Uji: test/portal-multiplanet.cjs; contoh proyek Portal Multiplanet Test.json.
