// The editor accepts data only. No evaluation of generated scripts.
const guideText=[
  'Susun instruksi animasi Jojo Mart dalam satu objek JSON valid. Tanpa Markdown, komentar, atau JavaScript.',
  manifest.kota?'Aset Kota ada di manifest.kota.types. Ambil contoh kawasan di Kota Jojo Mart.json. Pakai objek scenery dengan type, variant 0–2, color, x, z, yaw dan scale. Muka bangunan menghadap +Z. Pertahankan kios Jojo Mart di pusat set dan batasi 60 objek per set.':'',
  manifest.pov.length?'Genggaman otomatis untuk prop di rig setiap tokoh. propSize 70 hingga 135 dalam persen. Contoh {"cam":"jaka","rig":{"jaka":{"prop":"glass","propSize":110}},"pov":"detail"}. Gunakan bottle, glass, broom, phone atau properti di manifest.assets.prop. Pilih pov dari manifest: establishing (lokasi), twoShot (dua pemeran), fullShot (aksi tubuh), mediumShot (dialog), closeUp (wajah), extremeClose (mata), reaction (otomatis lawan bicara), front/rear/profileLeft/profileRight/threeQuarterL/threeQuarterR (arah relatif tubuh), highAngle/overhead/wormEye/dutch (drama), first (mata tokoh), otsLeft/otsRight (bahu), detail (genggaman). ID lama normal, shoulder, left, right, top dan low tetap valid. povActor auto memilih speaker; reaction memilih lawan bicara, atau pilih ubi, mbah, jaka, guest0–guest3 yang terlihat. Gunakan angle, pitch, zoom, lift untuk koreksi; preset tidak mengubah pose atau lokasi. Pada transaksi, pilih guest0 untuk kasir dan ID pembeli untuk mata pembeli.':'',
  hasShop?'Pintu multiverse: {"jojo":"portal","tujuanPortal":"verda","duration":3}. Tujuan '+JSON.stringify(portalDestinations)+'. Asset scenery type portalDoor di x:-9.12,z:.65; variant sesuai indeks tujuan 0–7. Pintu tetap di sisi kiri, varian 0 tertutup. Ulangi posisi/rotasi/skala antar klip. Tokoh berjalan memakai rig, bukan teleport otomatis.':'',
  hasShop?'Tema utama toko kelontong Jojo Mart dengan alien dan mistis. Gunakan pintasan klip {"jojo":"depan","suasana":"warungMalam","duration":3}. Tampilan '+JSON.stringify(shopShots)+'. Suasana '+JSON.stringify(shiftNames)+'. Kasir memakai extras[0] dan speaker guest0. Contoh {"jojo":"kasir","extras":[{"preset":"imah","action":"talk","rig":{"x":0,"z":-1.6}}]}. Properti eksplisit mengganti bidang bawaan secara penuh. Untuk melanjutkan set yang diedit, gunakan scenery dari proyek aktif.':'',
  hasShop?'Aktivitas Jojo Mart. Contoh {"jojo":"transaksi","aktivitas":"semua","penjaga":"mat","pembeli":"jaka","produk":"kopi","suasana":"warungMalam"}. Penjaga mat, imah atau preset Generator. Pembeli jaka atau ubi. Pilih produk '+Object.keys(saleGoods).join(', ')+'. Untuk klip terpisah gunakan aktivitas ambil, serahkan, bayar, kembali, bawa berurutan dengan pemeran dan produk sama. Pilih pasangan harga dan tunai '+JSON.stringify(saleAmounts)+'. Default 8000 dan 10000, kembali 2000. Durasi otomatis mengikuti aksi. Hindari mengubah posisi pemeran, properti tangan dan etalase selama transaksi.':'',
  'Tag opsional dalam satu klip: {"tags":"village jaka.idle chase.jaka","duration":6,"rig":{"jaka":{"z":6,"via":[[0,1],[-2,-2]],"endX":-5,"endZ":-3}}}. Pisahkan tag dengan spasi, satu aksi per aktor. Tag studio atau village memilih lokasi, nama.aksi menentukan pemeran, follow.nama atau chase.nama mengatur kamera. Jangan gandakan field yang sudah dipilih lewat tag.',
  'Aset per aktor di rig.ubi/mbah/jaka: '+JSON.stringify(lookLibrary)+'. Warna shirt, skin, accent berupa #rrggbb. Waktu manpu enter dan exit bernilai 0 sampai 1, enter lebih kecil dari exit. Bisa memakai tag seperti "studio ubi.idle ubi.glasses.round ubi.prop.fan ubi.manpu.sweat".',
  'Preset tambahan bisa dipanggil singkat lewat {"cam":"custom","extras":[{"preset":"mafia","rig":{"x":-2}},{"preset":"plasma","rig":{"x":2,"aim":"right"}}]}. Pilih preset dahulu lalu timpa bidang yang diperlukan. ID preset '+Object.keys(stylesPack).join(', ')+'.',
  'Efek dan manpu boleh bersamaan. enter dan exit dipakai keduanya. Contoh {"cam":"mbah","mbah":"cast","rig":{"mbah":{"stance":"stand","fx":"beam","tone":"azure","aim":"left","enter":0.1,"exit":0.93}}}. Untuk lari gunakan sekitar 4–5 unit per detik. Untuk bangkit lalu lari gunakan dua klip.',
  'JOJO MART props: '+JSON.stringify(jojoPropKit)+'. Aksi objek: '+JSON.stringify(transferModes)+'. Contoh {"jojo":"benda","mode":"tossCatch","prop":"rupiah500","from":"guest0","extras":[{"preset":"alien_chronid"}],"suasana":"warungMalam"}. Solo: inspect, tossCatch, drop, float, resize, sip (minuman), bite (waferBite); from=to otomatis. Untuk serahkan, gunakan give/deliver/pass dengan dua pemeran. Untuk episode baru tambahkan "pace":"v2" di shorthand jojo benda (durasi responsif). Tidak butuh kode baru atau audio. VFX rig.fx: timeRewind, timeFreeze, portalPulse, gravityFlip, sizePulse; cue visual terpisah, gunakan ulang klip untuk reset waktu yang sungguhan.',
  'Prop khas di rig.prop '+JSON.stringify(handKits)+'. Untuk set customworld, salin salah satu contoh scenery '+JSON.stringify(Object.fromEntries(Object.keys(propSets).map(k=>[k,characterSet(k)])))+'.',
  'Generator 3D menggunakan extras, maksimal 4 tokoh baru per klip. Pakai cam custom untuk tokoh buatan saja atau cam biasa untuk menggabungkan mereka. Contoh {"cam":"custom","extras":[{"name":"Rudi","hair":"curl","outfit":"jacket","action":"wave","rig":{"x":-2,"endX":2,"prop":"phone"}}],"speaker":"guest0"}. Pembicara guest0 sampai guest3 mengikuti urutan extras. rig mengikuti parameter Jaka. Pisahkan posisi x tiap tokoh sekitar 3.7 unit. Ulangi desain yang sama di setiap klip. Pilihan dan nilai awal '+JSON.stringify(manifest.generator)+'.',
  'Camera coverage: contoh {"cam":"pair","speaker":"jaka","pov":"reaction","povActor":"auto"}, {"cam":"pair","speaker":"jaka","pov":"otsRight","povActor":"mbah"}, {"cam":"custom","extras":[{"preset":"alien_bumkin","action":"walk"}],"pov":"rear","povActor":"guest0","travel":"back"}. Preset baru memakai speaker secara auto (reaction: tokoh yang mendengar); ID lama mempertahankan target lama. Sudut relatif orientasi pemeran, bukan arah layar. Pilih establishing lalu medium/dialog, OTS, reaksi, detail barang, wide/reveal. Jangan pakai semua angle tanpa alasan cerita.',
  'Kostum: extras.outfit menggunakan ID dari manifest.generator.costumes, atau preset costume_<id>. Kombinasikan dengan base species mana pun dan rig.shirt/accent; contoh {"cam":"custom","extras":[{"preset":"alien_bumkin","outfit":"quantumSuit","rig":{"shirt":"#37475a","accent":"#7de3da"}}]}.',
  'Alien bases: pilih extras.base human@1, alien@cephalid, alien@cyclops, alien@insectoid, alien@gelatin, alien@bumkin, alien@chronid. Enam preset alien dapat dipakai dari tab Badan atau Gaya. Rig jalan, suara, pandangan dan prop tetap memakai solver manusia; anatomi dan anggota kepala berbeda. Semua base alien memakai sepatu tertutup mengikuti warna aksen kostum, bukan kaki telanjang.',
  'Jojo Mart bakso: preset narto dan ujangBakso; scenery type baksoCart (0 buka, 1 tutup), baksoStool, baksoTeaTable, baksoBowl, baksoCoffee. Gunakan warungClip bakso atau rig.bodyPose sitStool di bangku 1.10 unit. Semua props bisa dipindah dan diputar melalui generator dunia.',
  'Generator set customworld: scenery {ground:grass|sand|paving,items:[{type:house,variant:0,color:#e8bf89,x:0,z:-12,yaw:0,scale:1}]}. Contoh nilai type: '+Object.keys(sceneTypes).join(', ')+'. Gunakan JSON dengan string dikutip. Posisi -24..24, rotasi -180..180, scale .5..1.5; 3.3 unit sekitar 1 meter. Simpan set yang sama pada klip lanjutan.',
  'Format {"name":"Latihan","aspect":"9:16","clips":[{"duration":3,"cam":"trio","ubi":"wave","mbah":"nod","jaka":"shrug"}]}.',
  'Production QC v1: native storyboard via Production QC (3 samples/shot; detail 4fps or per-frame 24fps selected clip). Review flag and exact frame before changing rig. For cached audio, Timing kata estimates words/phrases from envelope, not transcription. Verify keywords manually. Optional captionCues: [{"start":0.1,"end":0.9,"text":"Lah,"},{"start":1.0,"end":2.2,"text":"masih ada airnya."}] in clip-relative seconds; nonoverlapping, bounded by clip duration. Only apply when verified, retain c.text and voice unchanged; captions false hides them. No external code or generation required.',
  'JOJO MART pacing v2: '+JSON.stringify(typeof pacingStandard!=='undefined'?pacingStandard:{})+'. Buat aksi bermakna pada setiap shot, mulai hook <=1.5 detik. Cut dialog berdasarkan durasi rekaman aktual: lead .08–.17, tail .13–.33, reply gap .15–.40 detik. Reaction .30–.70 detik; hold lebih lama hanya bila membangun komedi/horor. Visual insert .65–1.60 detik, shot dialog umumnya 1.3–2.5 detik kecuali dialog memang panjang. Gunakan hard cut atau cut-on-action, bukan zoom lama. Rute jalan ~3.75 unit/dtk, lari ~6.2; atur rig.start/end supaya rute selesai sesuai kecepatan walau dialog panjang. Jangan percepat suara atau ubah video lama. Audit Pacing QC dan tonton animatic tanpa suara sebelum produksi.',
  'Gunakan speaker untuk memilih pembicara. Mulut, alis dan tangan otomatis mengikuti dialog. Aksi ubi.talk, mbah.talk dan jaka.talk juga dapat dicoba tanpa teks atau rekaman. Biarkan hand dan eyes otomatis untuk gestur bicara. Gunakan tanda tanya untuk intonasi bertanya.',
  'Dialog audio: impor berkas asli dari panel Dialog. Jangan mengarang data voice base64. Klip dengan voice memiliki data audio, duration dan offset dalam detik. Aksi ubi.pay pada cam duo/trio/close memindahkan uang ke Mbah; rig.mbah.prop jimat menampilkan liontin.',
  'Audio FX terpisah dari clips: impor file asli via panel Audio FX. Cue absolut memakai label, data audio, duration, offset dan gain. Jangan mengarang base64; atur offset sesuai aksi, termasuk ambience, nafas panik, langkah, jeda dan reaksi.',
  'Default aspect 9:16 untuk TikTok; 16:9, 1:1 atau 4:5 tetap tersedia. Untuk episode komedi, mulai langsung dari konflik, pakai close-up dan reaksi, bangun pertanyaan, sisakan jeda sebelum reveal, lalu cut setelah punchline. Target awal 23–28 detik. Setiap klip berdiri sendiri. Ulangi pemeran, posisi akhir klip sebelumnya sebagai posisi awal, dan lokasi jika adegan berlanjut. Maksimal 200 klip.',
  'Pemeran (cam): '+JSON.stringify(cast)+'. Setiap karakter punya aksi sendiri. Pakai idle untuk diam. Ubi pull hanya dengan cam duo. Mbah duduk secara default. Pilih stand untuk berdiri, rise untuk bangkit, sitDown untuk kembali duduk. Jalur otomatis membuat Mbah berdiri. Semua aktor bisa walk, run, jump, crouch.',
  ...Object.entries(tracks).map(([k,v])=>k+': '+JSON.stringify(v)),
  'Parameter klip opsional: '+['set','speaker','face','travel','follow'].map(k=>k+' = '+[...$(k).options].map(o=>o.value).join('|')).join(', ')+'. face khusus Ubi. follow hanya untuk pemeran yang tampak.',
  'Batas angka: '+Object.entries(ranges).map(([id,[label,lo,hi]])=>id+' ('+label+') '+lo+'..'+hi).join(', ')+'. Gunakan duration dalam detik, kelipatan 0.5. bg warna heksadesimal #rrggbb. text maksimal 100 karakter, captions boolean. Kosongkan text untuk tes gerak.',
  'Gunakan rig per karakter dalam klip, misalnya {"set":"village","duration":5,"cam":"jaka","follow":"jaka","jaka":"wave","rig":{"jaka":{"x":-4,"endX":4,"look":"right","hand":"open","delay":0.4}}}.',
  'Parameter dalam rig.ubi, rig.jaka, rig.mbah: '+Object.entries(poseFields).map(([k,[label,min,max]])=>k+' ('+label+') '+(Array.isArray(min)?min.join('|'):min+'..'+max)).join(', ')+'.',
  'x,z adalah jarak relatif terhadap posisi default pemeran. Positif X ke kanan, Z ke kamera. endX dan endZ adalah tujuan dengan acuan sama. Tanpa tujuan, karakter diam. Gunakan rig.gait run atau walk untuk langkah sambil melakukan aksi lain. Tanpa tujuan, walk dan run bergerak di tempat. start dan end mengatur rentang jalan, delay mengatur awal gerak tubuh. Ketiganya adalah fraksi durasi 0..1, start harus lebih kecil dari end. Putaran dalam derajat.',
  'Ekspresi: rig.ubi/mbah/jaka.emotion = neutral|fear|shock|serious|smug|skeptical|joy|sad|angry|confused|relieved|devastated. Ekspresi mengontrol alis, kelopak, pupil, bentuk mulut dan arah kepala secara terpisah dari viseme/aksi. Contoh: {emotionFrom:"neutral",emotion:"fear",emotionStart:0.25,emotionEnd:0.55,emotionStrength:1}. Tanpa emotionFrom atau timing, ekspresi langsung diterapkan dan ditahan. Gunakan look untuk target tatapan. Jangan pakai tag manpu sebagai pengganti emosi.',
  'Cinema V3: rig.motionCue none|notice|present|flinch|resolve|doubleTake, motionAt 0..1, motionStrength 0..1, motionSide left|right. Action anticipation/settle in absolute seconds and leg/prop contact preserved. cinemaLook classic|warm|suspense|cosmic|dramatic, cinemaStrength 0..1 per shot. Use selective motivated cues; no global idle holds. Audio mixer supports 7 effects buses + original dialogue, pan, fades, ducking. Keep existing takes and no new audio spend without approval.',
  'Grounded Posture V2: sitStool mengunci panggul ke tinggi kursi terdekat (jojoPlasticChair/baksoStool 1.10 unit x scale; chair 1.48). Gunakan posisi, yaw dan skala yang cocok; telapak tangan bebas mengikuti paha, ponsel/kopi tetap digenggam. kneel menekuk lutut dan menempatkan kedua telapak di paha dengan kaki terlipat; gunakan bodyPoseFrom auto, bodyPoseStart .1, bodyPoseEnd .65 untuk turun/bangkit. Selesaikan berdiri sebelum berjalan. Tidak perlu mengatur tangan manual kecuali gestur spesifik.',
  'Misi Mars: extras preset marsJaka dan marsFather memakai rig manusia yang sama dengan model rambut, wajah dan pakaian tersendiri. rig.bodyPose: auto|weary|listen|reveal|hope|embrace|stunned|crushed|plead|resolve|duelBrace|duelRecoil|kneel|sitStool. Gunakan duelBrace/duelRecoil untuk pose aksi fantasi (tanpa prop otomatis), kneel untuk bersimpuh dengan kaki terlipat dan lutut turun. bodyPoseFrom, bodyPoseStart dan bodyPoseEnd menginterpolasi akting tubuh terpisah dari ekspresi wajah. Gunakan untuk Jaka dan extras, bukan Ubi/Mbah.',
  'Kampung 3D: set village. Tambahkan via:[[x,z],[x,z]] ke rig tiap pemeran untuk maksimal 12 belokan relatif. Posisi x,z dan tujuan endX,endZ antara -20 dan 20. Jaga jarak sekitar 1.5 sampai 2.8 unit per detik. Gunakan travel chase dengan follow ubi, mbah atau jaka di village untuk membuntuti dari belakang. Jangan isi yaw saat berjalan otomatis.',
  'Untuk semua karakter terlihat, batasi jarak antarposes dan gunakan follow none. Tanpa deteksi tabrakan. Jangan menambah properti sendiri.'
].join('\n')
const samplePlan={name:'Tes langkah',aspect:'9:16',clips:[
  {duration:5,cam:'jaka',set:'village',follow:'jaka',jaka:'wave',rig:{jaka:{x:-4,endX:4,start:.05,end:.8,hand:'open',turn:-35,delay:.37}}},
  {duration:3,cam:'trio',ubi:'wave',mbah:'grin',jaka:'nod',rig:{ubi:{hand:'peace'},mbah:{look:'left'},jaka:{delay:.5}}}
]}
function checkScript(){
  const report=$('report')
  try{
    const input=$('code').value.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
    const next=validate(JSON.parse(input))
    const warnings=[]
    next.clips.forEach((c,i)=>{
      const ids=cast[c.cam]
      for(const id of Object.keys(actors))if(!ids.includes(id)&&(c[channel(id)]!=='idle'||c.rig[id]||(c.text&&c.speaker===id)))warnings.push('Klip '+(i+1)+' · '+actors[id]+' di luar layar.')
      if(c.move==='pull'&&c.cam!=='duo')warnings.push('Klip '+(i+1)+' · Pilih duo untuk tarik kumis.')
    })
    report.textContent=next.clips.length+' klip · '+next.clips.reduce((a,c)=>a+c.duration,0).toFixed(1)+' detik · '+next.aspect+(warnings.length?'\n'+warnings.slice(0,4).join('\n'):'')
    report.className=warnings.length?'bad':''
    $('apply').disabled=false
    return next
  }catch(err){
    report.textContent=err instanceof SyntaxError?'Format JSON belum benar. '+err.message:err.message
    report.className='bad';$('apply').disabled=true
  }
}
function setCode(obj){
  $('code').value=JSON.stringify(obj,null,2)
  checkScript()
}
$('ai').onclick=()=>{pause();setCode(doc);$('scripts').showModal()}
$('guide').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(guideText)
    $('guide').textContent='Tersalin ✓'
    setTimeout(()=>$('guide').textContent='Salin panduan AI',1800)
  }catch{
    download(new Blob([guideText],{type:'text/plain'}),'-panduan-ai.txt')
    $('report').textContent='Panduan disimpan ke file teks.'
  }
}
$('code').oninput=checkScript
$('currentScript').onclick=()=>setCode(doc)
$('sample').onclick=()=>setCode(samplePlan)
$('tagExample').onclick=()=>setCode({aspect:'9:16',clips:[{tags:'village jaka.idle chase.jaka',duration:6,rig:{jaka:{z:6,via:[[0,1],[-2,-2]],endX:-5,endZ:-3}}}]})
$('apply').onclick=()=>{
  const next=checkScript()
  if(!next)return
  pause();record();doc=next;index=0;time=0
  $('scripts').close();showActor(cast[clip().cam][0]);refresh()
  note('Skrip diterapkan. Ctrl+Z untuk kembali.')
}
const panel=$('params')
function populatePose(){
  panel.replaceChildren()
  const cfg=clip().rig[actor]||{}
  for(const [key,[label,lo,hi]] of Object.entries(poseFields)){
    if(actor!=='mbah'&&key==='stance')continue
    if(actor!=='jaka'&&(key.startsWith('bodyPose')||key.startsWith('motion')))continue
    const row=document.createElement('label');row.textContent=label
    const select=Array.isArray(lo),el=document.createElement(select?'select':'input')
    el.id='pose-'+key
    if(select)lo.forEach((v,i)=>el.add(new Option(hi[i],v)))
    else{
      el.type='number';el.min=lo;el.max=hi;el.step=Math.abs(hi)>10?'0.1':'0.01'
      el.placeholder=key==='yaw'?'Otomatis':key==='end'||key==='emotionStrength'?'1':key==='emotionEnd'?'0.35':key==='endX'||key==='endZ'?'Tetap':'0'
    }
    el.value=cfg[key]??(select?'auto':'')
    el.oninput=()=>{
      const next={...clip().rig[actor]}
      if(el.value===''||el.value==='auto')delete next[key]
      else next[key]=select?el.value:Number(el.value)
      try{
        const r=checkRig(next,actor)
        record('pose'+index+actor+key);clip().rig[actor]=r
        $('poseNote').textContent=poseHint()
        preview();timeline();storeProject()
      }catch(e){$('poseNote').textContent=e.message}
    }
    el.onblur=()=>el.value=clip().rig[actor]?.[key]??(select?'auto':'')
    row.append(el);panel.append(row)
  }
  $('poseName').textContent='Pose · '+actors[actor]
  $('poseNote').textContent=poseHint()
}
function poseHint(){
  if(actor==='mbah')return 'Pilih Berdiri untuk bicara sambil berdiri. Jalur atau langkah aktif membuat Mbah berdiri otomatis.'
  return 'X ke kanan, Z ke kamera. Kosongkan tujuan untuk diam. Waktu 0–1 relatif terhadap durasi klip. Nilai 0,5 berarti pertengahan.'
}
$('poseButton').onclick=()=>{
  pause()
  if(!cast[clip().cam].includes(actor))applyEdit('cam','trio')
  populatePose();$('poseDlg').showModal()
}
$('resetPose').onclick=()=>{record();delete clip().rig[actor];populatePose();preview();timeline();storeProject()}
$('donePose').onclick=()=>$('poseDlg').close()


