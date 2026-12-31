const $=id=>document.getElementById(id)
const icons={
  new:'M5 3h10l4 4v14H5z M12 10v7m-3-3h6',
  film:'M3 4h18v16H3z M3 9h18M8 4l3 5m3-5 3 5',
  pencil:'M4 16 16 4l4 4L8 20H4zm9-9 4 4',undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4',
  redo:'M16 4l5 5-5 5M21 9H10a6 6 0 0 0 0 12h4',folder:'M3 18V5h7l2 3h9v11H3zm0 0 3-7h15',
  save:'M4 3h13l4 4v14H3V3zm3 0v6h9V3M7 21v-8h10v8',
  export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  ratio:'M2 5h20v14H2z',camera:'M2 7h5l2-3h6l2 3h5v13H2zm14 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',
  play:'M7 4v16l13-8z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',
  loop:'M17 2l4 4-4 4m4-4H7a4 4 0 0 0-4 4m4 12-4-4 4-4m-4 4h14a4 4 0 0 0 4-4',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  sliders:'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h11m4 0h3M10 4h4v4h-4zM5 10h4v4H5zm9 6h4v4h-4z',
  timeline:'M3 5h18M3 12h7m4 0h7M3 19h11M7 2v6m9 1v6m-6 1v6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',copy:'M8 8h13v13H8zM4 16H3V3h13v1',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',text:'M4 7V4h16v3M12 4v16M8 20h8',x:'M5 5l14 14m0-14L5 19'
}
function icon(name){
  return '<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="'+(['play','pause','next','prev'].includes(name)?'currentColor':'none')+'"><path d="'+icons[name]+'"/></svg>'
}
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const names={pull:'Tarik kumis',shock:'Kaget',laugh:'Ngakak',wave:'Menyapa',magic:'Panggil jin',dance:'Joget',idle:'Santai',talk:'Ngobrol',pay:'Bayar uang'}
const palette=['#ffdfbc','#d9e2ff','#cbead9','#ffd1d4','#e2d5fc','#f5edda']
const cameraDefaults=$('pov')?{pov:'normal',povActor:'auto'}:{}
const defaultClip=(move='idle',duration=3,text='',speaker='ubi')=>({
  move,duration,text,speaker,mbah:'idle',jaka:'idle',extras:[],rig:{},voice:null,scenery:emptyScenery(),set:'studio',follow:'none',...cameraDefaults,face:'auto',power:1,speed:1,cam:'duo',travel:'still',zoom:1,lift:0,pitch:16,angle:0,cinemaLook:'classic',cinemaStrength:.75,bg:palette[0],captions:true
})
const tracks={ubi:names,mbah:{idle:'Diam',talk:'Ngobrol',grin:'Licik',cast:'Merapal',fail:'Panik',laugh:'Tertawa',shock:'Kaget',nod:'Mengangguk'},jaka:{idle:'Diam',talk:'Ngobrol',wave:'Menyapa',shrug:'Angkat bahu',nod:'Mengangguk',laugh:'Tertawa',luck:'Hoki 100%',shock:'Kaget'}}
Object.assign(tracks.mbah,{stand:'Berdiri',rise:'Bangkit',sitDown:'Duduk kembali',sit:'Duduk'})
for(const motions of Object.values(tracks))Object.assign(motions,{walk:'Jalan',run:'Lari',jump:'Lompat',crouch:'Jongkok'})
const cast={trio:['ubi','mbah','jaka'],duo:['ubi','mbah'],close:['ubi','mbah'],friends:['ubi','jaka'],pair:['mbah','jaka'],ubi:['ubi'],mbah:['mbah'],jaka:['jaka'],custom:[]}
const actors={ubi:'Ubi',mbah:'Mbah',jaka:'Jaka'}
const channel=id=>id==='ubi'?'move':id
let actor='ubi'
const defaultAspect='9:16'
const example=()=>({name:'Uji dunia 3D',aspect:defaultAspect,clips:[
  {...defaultClip('idle',6),cam:'ubi',set:'village',follow:'ubi',angle:25,pitch:14,zoom:.92,rig:{ubi:{x:-3.5,z:-5.5,via:[[-2,-1],[1.5,1]],endX:3,endZ:5.5}}},
  {...defaultClip('idle',6),cam:'jaka',set:'village',travel:'chase',follow:'jaka',pitch:18,zoom:.82,rig:{jaka:{x:.5,z:6,via:[[.3,1],[-2.2,-2.6]],endX:-6,endZ:-3.2}}},
  {...defaultClip('idle',3),cam:'trio',set:'village',angle:-12,pitch:22,travel:'orbit',mbah:'grin',jaka:'luck'},
  {...defaultClip('wave',3),cam:'trio',jaka:'shrug',mbah:'nod',rig:{ubi:{hand:'peace'}}}
]})
const hasShop=typeof warungProject==='function'
let doc=hasShop?warungProject():example(),time=1.58,index=0,playing=false,busy=false,loop=true,zoomLine=1,previous=0
const clip=()=>doc.clips[index], start=i=>doc.clips.slice(0,i).reduce((s,c)=>s+c.duration,0), total=()=>start(doc.clips.length)
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const clock=t=>{let n=Math.round(t*10);return [Math.floor(n/600),Math.floor(n%600/10)].map(v=>String(v).padStart(2,'0')).join(':')+'.'+n%10}
const ratio=()=>{let [a,b]=doc.aspect.split(':');return a/b}
const key=hasShop?'klenik404.warung.1':'klenik404.3',undo=[],redo=[]
let timer
function note(msg){
  clearTimeout(timer);$('toast').textContent=msg;$('toast').hidden=false
  timer=setTimeout(()=>$('toast').hidden=true,3100)
}
const moves=Object.keys(names)
for(const [id,actions] of Object.entries(tracks))for(const [value,label] of Object.entries(actions))$(channel(id)).add(new Option(label,value))
const ranges={
  duration:['Durasi',1,15,.5,' dtk'],speed:['Kecepatan',.25,2.5,.05,'×'],power:['Intensitas',0,1.4,.05,'%'],
  cinemaStrength:['Intensitas lighting',0,1,.05,'%'],angle:['Sudut horizontal',-180,180,1,'°'],pitch:['Sudut vertikal',4,74,1,'°'],zoom:['Zoom',.55,1.75,.01,'%'],lift:['Tinggi kamera',-2,2,.05,'']
}
for(const [id,[label,min,max,step]] of Object.entries(ranges)){
  const parent=['angle','zoom','lift','pitch','cinemaStrength'].includes(id)?'cameraRanges':'motionRanges'
  $(parent).insertAdjacentHTML('beforeend','<label class="range">'+label+'<output id="'+id+'Val"></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label>')
}
const poseFields={
  motionCue:['Beat acting V3',Object.keys(actingCues),Object.values(actingCues).map(v=>v.label)],
  motionAt:['Momen reaksi (fraksi klip)',0,1],motionStrength:['Intensitas beat',0,1],
  motionSide:['Arah gerak',['left','right'],['Kiri','Kanan']],
  propSize:['Ukuran benda (%)',70,135],
  emotion:['Ekspresi wajah',Object.keys(faceEmotions),Object.values(faceEmotions)],
  emotionFrom:['Ekspresi awal',Object.keys(faceEmotions),Object.values(faceEmotions)],
  emotionStrength:['Intensitas ekspresi',0,1],emotionStart:['Mulai transisi wajah',0,.99],emotionEnd:['Selesai transisi wajah',.01,1],
  ...(typeof marsBodyPoses!=='undefined'?{bodyPose:['Akting tubuh',Object.keys(marsBodyPoses),Object.values(marsBodyPoses)],bodyPoseFrom:['Pose awal',Object.keys(marsBodyPoses),Object.values(marsBodyPoses)],bodyPoseStart:['Mulai transisi tubuh',0,.99],bodyPoseEnd:['Selesai transisi tubuh',.01,1]}:{}),
  gait:['Langkah',['auto','walk','run'],['Otomatis','Jalan','Lari']],
  stance:['Postur Mbah',['auto','sit','stand'],['Otomatis','Duduk','Berdiri']],
  eyes:['Bentuk mata',['auto','round','narrow','closed'],['Otomatis','Bulat','Sipit','Terpejam']],
  look:['Arah mata',['auto','left','right','front','up','down','closed'],['Otomatis','Kiri','Kanan','Depan','Atas','Bawah','Pejam']],
  hand:['Jari',['auto','open','point','peace','fist'],['Otomatis','Terbuka','Tunjuk','Dua jari','Kepal']],
  turn:['Kepala (°)',-65,65],yaw:['Badan (°)',-180,180],
  x:['Awal X',-20,20],z:[ 'Awal Z',-20,20],
  endX:['Akhir X',-20,20],endZ:['Akhir Z',-20,20],
  start:['Mulai jalan',0,.99],end:['Selesai jalan',.01,1],delay:['Mulai aksi',0,.99]
}
function checkRig(raw,id){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('pose harus berupa objek')
  const out={}
  for(const [k,v] of Object.entries(raw)){
    if(Object.hasOwn(lookLibrary,k)){
      if(typeof v!=='string'||!Object.hasOwn(lookLibrary[k],v))throw Error('Aset tidak dikenal: '+k+'.'+String(v))
      out[k]=v;continue
    }
    if(['shirt','skin','accent'].includes(k)){
      if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))throw Error('Warna '+k+' harus #rrggbb')
      out[k]=v;continue
    }
    if(k==='enter'||k==='exit'){
      if(!Number.isFinite(v)||v<0||v>1)throw Error('Waktu manpu antara 0 dan 1')
      out[k]=v;continue
    }
    if(k==='via'){
      if(!Array.isArray(v)||v.length>12||v.some(point=>!Array.isArray(point)||point.length!==2||point.some(n=>!Number.isFinite(n)||Math.abs(n)>20)))throw Error('Gunakan maksimal 12 titik [x,z] antara -20 dan 20.')
      out.via=v;continue
    }
    if(!Object.hasOwn(poseFields,k))throw Error('parameter pose tidak dikenal: '+k)
    if(k==='stance'&&id!=='mbah')throw Error('stance khusus Mbah.')
    if((k.startsWith('bodyPose')||k.startsWith('motion'))&&id!=='jaka')throw Error('Akting tubuh khusus rig manusia Jaka/tokoh generator.')
    const [,min,max]=poseFields[k]
    if(Array.isArray(min)){
      if(!min.includes(v))throw Error(k+' harus salah satu dari '+min.join(', '))
    }else if(!Number.isFinite(v)||v<min||v>max)throw Error(k+' harus '+min+' hingga '+max)
    out[k]=v
  }
  if((out.enter??0)>=(out.exit??1))throw Error('Manpu harus masuk sebelum keluar.')
  if((out.start??0)>=(out.end??1))throw Error('Waktu selesai harus sesudah mulai.')
  if((out.emotionStart??0)>=(out.emotionEnd??.35))throw Error('Transisi wajah harus selesai setelah mulai.')
  if((out.bodyPoseStart??0)>=(out.bodyPoseEnd??.6))throw Error('Transisi tubuh harus selesai setelah mulai.')
  return out
}
// Whitelist tags. No mesh data or executable code is accepted from an AI.
const manifest=Object.freeze({
  schema:'klenik-8.7',kota:typeof kotaDistricts!=='undefined'?{districts:kotaDistricts,types:Object.keys(kotaTypes)}:undefined,cinemaV3:typeof cinemaV3!=='undefined'?cinemaV3:undefined,audioMixer:typeof audioMixerStandard!=='undefined'?audioMixerStandard:undefined,productionQC:typeof productionStandard!=='undefined'?productionStandard:undefined,pacing:typeof pacingStandard!=='undefined'?pacingStandard:undefined,propKit:typeof jojoPropMeta!=='undefined'?jojoPropMeta:undefined,propActions:typeof transferModes!=='undefined'?transferModes:undefined,propPaceV2:typeof propPaceV2!=='undefined'?propPaceV2:undefined,checkout:hasShop?{phases:saleBeats,products:Object.keys(saleGoods),buyers:['jaka','ubi'],amounts:saleAmounts}:undefined,jojo:hasShop?{shots:shopShots,shifts:shiftNames,portalDestinations}:undefined,scenery:{types:sceneTypes,grounds:sceneGrounds,limit:60,unitsPerMetre:3.3,scale:[.5,1.5],coordinates:[-24,24]},generator:{default:humanDefault,presets:Object.fromEntries(Object.keys(stylesPack).map(id=>[id,stylePreset(id)])),options:humanOptions,bounds:humanBounds,limit:4,motions:Object.keys(tracks.jaka),costumes:typeof costumePack!=='undefined'?costumePack:undefined,outfitCategories:typeof outfitCategories!=='undefined'?outfitCategories:undefined},assets:lookLibrary,baseColors,
  models:Object.fromEntries(Object.entries(tracks).map(([id,motions])=>[id,{model:id+'@1',motions:Object.keys(motions)}])),
  sets:['studio','village','customworld'],cameras:['chase','follow'],pov:Array.from($('pov')?.options||[],o=>o.value),povActor:Array.from($('povActor')?.options||[],o=>o.value),cameraPresets:typeof cinemaShots!=='undefined'?Object.fromEntries(Object.entries(cinemaShots).map(([id,[label,description,category]])=>[id,{label,description,category}])):undefined,cameraControls:{angle:[-180,180],pitch:[4,74],zoom:[.55,1.75],lift:[-2,2],travel:['still','chase','push','back','orbit','punch'],autoTarget:'speaker',reactionAutoTarget:'nearest listener',legacyAutoTarget:'prop/first visible'},cast,
  defaults:{aspect:defaultAspect,resolution:720,fps:24},
  poses:Object.fromEntries(Object.entries(poseFields).map(([k,[,a,b]])=>[k,Array.isArray(a)?a:[a,b]]))
})
function expandTags(raw){
  if(!Object.hasOwn(raw,'tags'))return raw
  const {tags,...out}=raw
  if(typeof tags!=='string'||!tags.trim())throw Error('tags harus berupa teks.')
  const write=(k,v)=>{
    if(Object.hasOwn(out,k)||(k==='ubi'&&'move' in out))throw Error('Parameter ganda: '+k)
    out[k]=v
  }
  const seen=[],styled=new Set()
  for(const tag of tags.trim().split(/\s+/)){
    if(manifest.sets.includes(tag)){write('set',tag);continue}
    const [id,value,...rest]=tag.split('.')
    if(rest.length===1&&Object.hasOwn(manifest.models,id)&&Object.hasOwn(lookLibrary,value)){
      styled.add(id)
      out.rig??={};out.rig[id]??={}
      if(Object.hasOwn(out.rig[id],value))throw Error('Aset ganda: '+id+'.'+value)
      out.rig[id][value]=rest[0];continue
    }
    if(rest.length===0&&Object.hasOwn(manifest.models,id)&&manifest.models[id].motions.includes(value)){
      write(id,value);seen.push(id);continue
    }
    if(rest.length===0&&manifest.cameras.includes(id)&&Object.hasOwn(actors,value)){
      write('follow',value)
      if(id==='chase')write('travel','chase')
      continue
    }
    throw Error('Tag tidak terdaftar: '+tag)
  }
  for(const id of styled)if(!seen.includes(id))seen.push(id)
  if(seen.length&&!out.cam)write('cam',Object.keys(cast).find(k=>cast[k].length===seen.length&&seen.every(id=>cast[k].includes(id))))
  if(out.cam&&seen.some(id=>!cast[out.cam]?.includes(id)))throw Error('Pemeran tidak cocok dengan tag.')
  if(out.ubi==='pull'&&out.cam!=='duo')throw Error('Tarik kumis memerlukan ubi.pull mbah.idle.')
  return out
}
function validate(data){
  const fail=m=>{throw Error(m)}
  if(Array.isArray(data))data={clips:data}
  if(!data||typeof data!=='object'||!Array.isArray(data.clips)||!data.clips.length||data.clips.length>200)fail('Gunakan 1–200 klip dalam clips.')
  const {name='Proyek baru',aspect=defaultAspect}=data
  if(typeof name!=='string'||!['16:9','9:16','1:1','4:5'].includes(aspect))fail('Periksa name dan aspect.')
  for(const k of Object.keys(data))if(!['name','aspect','clips','audioFx','audioMix'].includes(k))fail('Kolom proyek tidak dikenal: '+k)
  const clips=data.clips.map((raw,i)=>{
    try{
      if(!raw||typeof raw!=='object'||Array.isArray(raw))fail('Klip harus berupa objek.')
      if(hasShop&&Object.hasOwn(raw,'jojo')){
        const {jojo,suasana,tujuanPortal,...rest}=raw
        if(jojo==='benda'&&typeof transferClip==='function'){
          const {mode,prop,from,to,size,walk,pace,extras=[],...changes}=rest
          raw={...transferClip({mode,prop,from,to,size,walk,pace,ground:suasana},extras),...changes}
        }else if(jojo==='transaksi'){
          const {aktivitas,produk,pembeli,penjaga,harga,tunai,...changes}=rest
          raw={...saleClip(aktivitas,produk,pembeli,penjaga,suasana,harga,tunai),...changes}
        }else raw={...warungClip(jojo,suasana,tujuanPortal),...rest}
      }
      raw=expandTags(raw)
      const c=defaultClip()
      if('ubi' in raw && 'move' in raw)fail('Gunakan ubi atau move saja.')
      for(const [key,v] of Object.entries(raw)){
        const k=key==='ubi'?'move':key
        if(k==='captionCues'&&typeof checkCaptionCues==='function'){c.captionCues=v;continue}
        if(k==='transfer'&&typeof checkTransfer==='function'){c.transfer=v;continue}
        if(k==='sale'&&hasShop){c.sale=checkSale(v);continue}
        if(!Object.hasOwn(c,k))fail('Parameter tidak dikenal: '+k)
        if(k==='extras'){c.extras=checkExtras(v);continue}
        if(k==='voice'){c.voice=checkVoice(v);continue}
        if(k==='scenery'){c.scenery=checkScenery(v);continue}
        if(k==='rig'){
          if(!v||typeof v!=='object'||Array.isArray(v))fail('rig harus berupa objek.')
          for(const [id,r] of Object.entries(v)){
            if(!Object.hasOwn(actors,id))fail('Karakter tidak dikenal: '+id)
            c.rig[id]=checkRig(r,id)
          }
          continue
        }
        if(typeof c[k]!==typeof v)fail('Tipe '+key+' salah.')
        if(ranges[k]&&(!Number.isFinite(v)||v<ranges[k][1]||v>ranges[k][2]))fail(key+' harus '+ranges[k][1]+' hingga '+ranges[k][2])
        if($(k)?.options&&![...$(k).options].some(o=>o.value===v))fail(key+' tidak dikenal. Pilih '+[...$(k).options].map(o=>o.value).join(', '))
        c[k]=v
      }
      if(c.travel==='chase'&&(c.set==='studio'||c.follow==='none'))fail('chase memerlukan lokasi 3D dan follow karakter.')
      if(!raw.cam&&c.extras.length&&!raw.jaka&&!raw.ubi&&!raw.mbah&&!raw.move&&!raw.rig)c.cam='custom'
      else if(!raw.cam)c.cam=raw.jaka||raw.rig?.jaka||raw.speaker==='jaka'?'trio':'duo'
      if(!Object.hasOwn(raw,'speaker')){
        const speakers=cast[c.cam].filter(id=>c[channel(id)]==='talk')
        c.extras.forEach((v,i)=>{if(v.action==='talk')speakers.push('guest'+i)})
        if(speakers.length===1)c.speaker=speakers[0]
      }
      if('transfer' in c)c.transfer=checkTransfer(c)
      if('captionCues' in c)c.captionCues=checkCaptionCues(c.captionCues,c.duration)
      if(c.sale&&(!['jaka','ubi'].includes(c.cam)||c.set!=='customworld'||!c.extras.length))fail('Transaksi memerlukan penjaga dan pembeli Jaka atau Ubi di set 3D.')
      if(c.cam==='custom'&&!c.extras.length)fail('Tambahkan tokoh buatan ke extras.')
      if(c.speaker.startsWith('guest')&&!c.extras[Number(c.speaker.slice(5))])fail('Pembicara tidak tersedia.')
      if(c.follow!=='none'&&!cast[c.cam].includes(c.follow))fail('Karakter yang diikuti harus ada di layar.')
      if(!/^#[0-9a-f]{6}$/i.test(c.bg)||c.text.length>100)fail('Warna harus #rrggbb dan dialog maksimal 100 karakter.')
      return c
    }catch(err){fail('Klip '+(i+1)+' · '+err.message)}
  })
  return {name:name.slice(0,46),aspect,clips,...(data.audioFx!==undefined?{audioFx:checkFx(data.audioFx)}:{}),...(data.audioMix!==undefined?{audioMix:checkAudioMix(data.audioMix)}:{})}
}
if(hasShop)doc=validate(doc)
try{const raw=localStorage.getItem(key);if(raw){doc=validate(JSON.parse(raw));time=doc.clips[0].duration*.45}}catch{}
function storeProject(){
  try{localStorage.setItem(key,JSON.stringify(doc));$('saved').textContent='✓  Tersimpan lokal'}
  catch{$('saved').textContent='Simpan lewat tombol Simpan'}
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
}
function snapshot(){return JSON.stringify({doc,index,time})}
let lastEdit='',stamp=0
function record(id=''){
  if(!id||id!==lastEdit||performance.now()-stamp>850)undo.push(snapshot())
  if(undo.length>65)undo.shift()
  lastEdit=id;stamp=performance.now();redo.length=0
}
function historyStep(from,to){
  if(!from.length)return
  pause();to.push(snapshot());({doc,index,time}=JSON.parse(from.pop()));lastEdit='';refresh()
}
function download(blob,suffix){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob)
  a.download=(doc.name.trim()||'Klenik 404').replace(/[\\/:*?"<>|]/g,'-')+suffix
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
if(hasShop)$('newProject').title='Proyek baru atau buka draf lama'
else $('newProject').onclick=()=>{pause();if(!confirm('Mulai proyek vertikal baru?'))return;record();doc={name:'Proyek baru',aspect:defaultAspect,clips:[defaultClip()]};index=0;time=0;refresh()}
$('save').onclick=()=>download(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),'.json')
$('load').onclick=()=>$('import').click()
$('import').onchange=async e=>{
  try{
    const file=e.target.files[0];if(!file)return
    if(file.size>20000000)throw Error()
    const next=validate(JSON.parse(await file.text()))
    pause();record();doc=next;index=0;time=clip().duration*.45;refresh()
  }catch(error){note(error.message||'File proyek tidak valid.')}finally{e.target.value=''}
}
$('undo').onclick=()=>historyStep(undo,redo)
$('redo').onclick=()=>historyStep(redo,undo)
function tab(id){
  document.querySelectorAll('[data-tab]').forEach(el=>{const show=el.dataset.tab===id;el.classList.toggle('active',show);$(el.dataset.tab).hidden=!show})
}
document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>tab(el.dataset.tab))
const off=document.createElement('canvas')
let stage
try{stage=buildStage(off)}catch(e){
  $('viewport').textContent='WebGL tidak tersedia. Aktifkan akselerasi grafis di Chrome atau Edge.'
  throw e
}
const frame=$('frame'),thumbs={}
function sizeRender(w,h){if(off.width!==w||off.height!==h)stage.renderer.setSize(w,h,false)}
function draw(target,c,t){
  const w=target.width,h=target.height,ctx=target.getContext('2d')
  sizeRender(w,h)
  const anchors=stage.pose(c,t,w/h)
  const bg=ctx.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,c.bg);bg.addColorStop(1,'#ffffff')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=.57;ctx.fillStyle=c.bg;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
  if(hasShop&&c.set==='customworld'&&Object.hasOwn(shiftNames,c.scenery?.ground))warungSky(ctx,w,h,c.scenery.ground)
  else if(c.set!=='studio'){ctx.fillStyle=c.scenery?.ground==='mars'?'#e5b09b':c.scenery?.ground==='storyRoom'?'#b9ad95':'#bce6f5';ctx.fillRect(0,0,w,h)}
  ctx.drawImage(off,0,0)
  if(typeof applyCinemaGrade==='function')applyCinemaGrade(ctx,w,h,c)
  manpuLayer(ctx,w,h,c,t,anchors)
  const caption=typeof captionAt==='function'?captionAt(c,t):(c.captions&&t/c.duration>.025&&t/c.duration<.98?c.text.trim():'');
  if(caption){
    const vertical=w/h<.83, size=Math.min(w*(vertical?.055:.049),h*.043), rows=[], maxLine=w*(vertical?.72:.86), center=w*(vertical?.46:.5)
    ctx.font='800 '+size+'px Jakarta, sans-serif'
    for(const word of caption.split(/\s+/)){
      let row=rows.pop()||''
      if(row&&ctx.measureText(row+' '+word).width>maxLine){rows.push(row);row=''}
      for(const ch of (row?' ':'')+word){
        if(ctx.measureText(row+ch).width>maxLine){rows.push(row);row=''}
        row+=ch
      }
      rows.push(row)
    }
    const width=Math.max(...rows.map(s=>ctx.measureText(s).width))+size*1.65,lh=size*1.28
    const y=h*(vertical?.755:w/h<1?.847:.936)-rows.length*lh
    ctx.fillStyle='#191720e8';ctx.beginPath();ctx.roundRect(center-width/2,y-size*.25,width,lh*rows.length+size*.5,size*.47);ctx.fill()
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c.speaker==='ubi'?'#d1fc8e':c.speaker==='jaka'?'#ffdc78':'#fff'
    rows.forEach((s,i)=>ctx.fillText(s,center,y+lh*(i+.49)))
  }
}
function preview(){
  if(busy)return
  const c=clip()
  const analysis=prepareDialogue(c)
  if(!playing&&analysis instanceof Promise){
    analysis.then(()=>{if(c===clip()&&!playing&&!busy)preview()})
  }
  draw(frame,c,time-start(index))
}
function resize(){
  const area=$('viewport'),w=Math.min(area.clientWidth,area.clientHeight*ratio()),h=w/ratio()
  frame.style.width=w+'px';frame.style.height=h+'px'
  frame.width=Math.max(2,Math.round(w*1.45));frame.height=Math.max(2,Math.round(h*1.45));preview()
}
function renderThumb(id,action){
  const key=id+'-'+action
  if(thumbs[key])return thumbs[key]
  const target=document.createElement('canvas');target.width=244;target.height=174
  const c=defaultClip()
  c[channel(id)]=action
  c.cam=id==='ubi'&&['magic','pull'].includes(action)?'duo':id
  const n=Object.keys(tracks[id]).indexOf(action)
  c.bg=palette[n%6];c.zoom=.968
  if(['walk','run'].includes(action))c.angle=-44
  draw(target,c,['jump','rise','sitDown'].includes(action)?.53:action==='run'?1.12:action==='shock'?1:1.59)
  return thumbs[key]=target.toDataURL()
}
function showActor(id='ubi'){
  actor=id
  $('moves').replaceChildren()
  document.querySelectorAll('[data-actor]').forEach(b=>b.classList.toggle('active',b.dataset.actor===id))
  for(const k of Object.keys(tracks))$('line-'+channel(k)).hidden=id!==k
  $('ubiFace').hidden=id!=='ubi'
  for(const [name,label] of Object.entries(tracks[id])){
    const b=document.createElement('button');b.id='preset-'+name;b.dataset.action=name
    b.innerHTML='<img alt="" src="'+renderThumb(id,name)+'">'+label
    b.onclick=()=>{applyEdit(channel(id),name);tab('action')}
    $('moves').appendChild(b)
  }
  syncControls()
}
document.querySelectorAll('[data-actor]').forEach(b=>b.onclick=()=>{showActor(b.dataset.actor);tab('action')})
palette.forEach((color,i)=>{
  const b=document.createElement('button');b.style.background=color;b.dataset.color=color
  b.title=['Persik','Langit','Mint','Merah muda','Lavender','Gading'][i]
  b.onclick=()=>applyEdit('bg',color);$('colors').appendChild(b)
})
$('colors').insertAdjacentHTML('beforeend','<input type="color" id="custom" title="Warna lain">')
$('custom').oninput=e=>applyEdit('bg',e.target.value)
function syncControls(){
  $('name').value=doc.name;$('name').style.width=Math.max(70,Math.min(230,doc.name.length*8.6+5))+'px'
  $('aspect').value=doc.aspect;$('number').textContent='Klip '+(index+1);voiceControls()
  const c=clip()
  prepareDialogue(doc.clips[index+1])
  $('extraList').replaceChildren()
  $('cam').querySelector('[value=custom]').disabled=!c.extras.length
  for(let i=0;i<4;i++){
    const guest=c.extras[i],opt=$('speaker').querySelector('[value=guest'+i+']')
    opt.disabled=!guest;opt.hidden=!guest;opt.textContent=guest?.name||'Tokoh '+(i+1)
    if(!guest)continue
    const b=document.createElement('button')
    b.innerHTML=icon('pencil')
    b.append(guest.name+' · '+tracks.jaka[guest.action])
    b.onclick=()=>openGenerator(i)
    $('extraList').append(b)
    if(hasShop&&c.set==='customworld'&&Object.hasOwn(shiftNames,c.scenery.ground)){
      const motion=document.createElement('select')
      motion.setAttribute('aria-label','Gerak '+guest.name)
      for(const [value,label] of Object.entries(tracks.jaka))motion.add(new Option(label,value))
      motion.value=guest.action
      motion.onchange=()=>{
        pause();record();guest.action=motion.value
        if(guest.action==='talk')c.speaker='guest'+i
        if(['walk','run'].includes(guest.action))delete guest.rig.gait
        time=start(index)+(guest.action==='jump'?.53:c.duration*.42)
        refresh()
      }
      $('extraList').append(motion)
    }
  }
  for(const o of $('follow').options)o.disabled=o.value!=='none'&&!cast[c.cam].includes(o.value)
  for(const k of Object.keys(c)){
    if(k==='captionCues'||k==='sale'||k==='transfer'||k==='bg'||k==='rig'||k==='extras'||k==='scenery'||k==='voice')continue
    const el=$(k)
    if(el.type==='checkbox')el.checked=c[k]
    else if(el.value!==String(c[k]))el.value=c[k]
    if(ranges[k]){
      const [,min,max,,unit]=ranges[k]
      el.style.setProperty('--value',100*(c[k]-min)/(max-min)+'%')
      $(k+'Val').textContent=(unit==='%'?Math.round(100*c[k]):+c[k].toFixed(2))+unit
    }
  }
  for(const b of $('colors').children)b.classList.toggle('active',b.dataset.color===c.bg)
  $('custom').value=c.bg
  const normal=!c.pov||c.pov==='normal'
  if(typeof refreshCinemaUI==='function')refreshCinemaUI(c.pov||'normal');
  $('pitch').parentElement.hidden=c.set==='studio'&&normal
  if($('povWho'))$('povWho').hidden=normal
  for(const opt of $('povActor')?.options||[]){
    const k=opt.value
    if(k==='auto')continue
    const guest=k.startsWith('guest')?c.extras[Number(k.slice(5))]:null
    opt.disabled=!guest&&!cast[c.cam].includes(k)
    opt.textContent=(guest?.name||actors[k]||'Tokoh '+(+k.slice(5)+1))+(c.sale?(k==='guest0'?' · Kasir':k===c.cam?' · Pembeli':''):'')
  }
  if($('povActor')?.selectedOptions[0]?.disabled)$('povActor').value='auto'
  $('routeBtn').title='Gambar jalur '+actors[actor]
  for(const b of $('moves').children)b.classList.toggle('active',b.dataset.action===c[channel(actor)])
  $('colors').parentElement.querySelector('.line').hidden=c.set!=='studio'
  $('colors').previousElementSibling.hidden=$('colors').hidden=c.set!=='studio'
  $('remove').disabled=doc.clips.length===1;$('left').disabled=!index;$('right').disabled=index===doc.clips.length-1
}
function timeline(){
  $('lane').style.width=zoomLine*100+'%';$('scale').textContent=Math.round(zoomLine*100)+'%'
  $('end').textContent=clock(total())
  const step=Math.max(1,Math.ceil(total()*53/Math.max(1,$('lane').clientWidth)))
  $('ticks').replaceChildren()
  for(let t=0;t<total();t+=step){
    const mark=document.createElement('span');mark.style.left=100*t/total()+'%';mark.textContent=t+'s'
    $('ticks').appendChild(mark)
  }
  $('clips').replaceChildren();$('lines').replaceChildren()
  doc.clips.forEach((c,i)=>{
    const w=100*c.duration/total()+'%',card=document.createElement('div')
    const id=cast[c.cam].find(a=>c[channel(a)]!=='idle')||cast[c.cam][0]
    const guest=c.extras[0]
    const act=id?c[channel(id)]:guest.action
    const rig=id?c.rig[id]||{}:guest.rig
    const walking=routeFor(rig).length>.01||['walk','run'].includes(rig.gait)
    const actionName=tracks[id||'jaka'][act]
    const gait=rig.gait==='run'?'Lari':'Jalan'
    const title=c.transfer?transferModes[c.transfer.mode][0]:c.sale?saleBeats[c.sale.phase][0]:walking&&!['walk','run'].includes(act)?(act==='idle'?gait:gait+' + '+actionName):actionName
    if(id&&!thumbs[id+'-'+act])renderThumb(id,act)
    card.className='clip'+(i===index?' selected':'');card.style.width=w
    card.innerHTML='<img alt="" src="'+(id?thumbs[id+'-'+act]:humanThumb(guest))+'"><div><strong>'+title+'</strong><small>'+c.duration+' dtk</small></div>'
    card.title=cast[c.cam].map(a=>actors[a]+' · '+tracks[a][c[channel(a)]]).concat(c.extras.map(v=>v.name+' · '+tracks.jaka[v.action])).join(' / ');$('clips').appendChild(card)
    const line=document.createElement('div');line.className='words';line.style.width=w
    line.textContent=c.text||cast[c.cam].map(a=>actors[a]).concat(c.extras.map(v=>v.name)).join(' + ');line.title=c.text||'Tambah dialog';$('lines').appendChild(line)
  })
  position()
}
function position(){
  $('now').textContent=clock(time)
  $('needle').style.left='calc('+100*time/total()+'% - 1px)'
  if(playing){
    const x=$('lane').clientWidth*time/total(),el=$('scroll')
    if(x>el.scrollLeft+el.clientWidth||x<el.scrollLeft)el.scrollLeft=Math.max(0,x-50)
  }
}
function refresh(){if(!cast[clip().cam].includes(actor))showActor(cast[clip().cam][0]);syncControls();storeProject();timeline();resize()}
function applyEdit(k,v){
  pause();record(k+index)
  const p=(time-start(index))/clip().duration
  if(k==='mbah'&&['stand','rise','run','walk','jump','crouch'].includes(clip().mbah)&&!['sit','sitDown'].includes(v)){
    (clip().rig.mbah??={}).stance='stand'
  }
  clip()[k]=v
  if(k==='text'||k==='duration')delete clip().captionCues
  if(clip().sale&&(k==='cam'||k==='set'))delete clip().sale
  if(k==='duration')time=start(index)+v*p
  if(['move','jaka','mbah'].includes(k)){
    if(v==='talk')clip().speaker=k==='move'?'ubi':k
    const id=k==='move'?'ubi':k
    if(['walk','run'].includes(v)&&clip().rig[id])delete clip().rig[id].gait
    if(k==='mbah'&&['sit','sitDown'].includes(v)&&clip().rig[id]){
      for(const key of ['endX','endZ','via','gait','stance'])delete clip().rig[id][key]
    }
    if(!cast[clip().cam].includes(actor))clip().cam='trio'
    if(clip().move==='pull' && k==='move')clip().cam='duo'
    time=start(index)+(['rise','sitDown','jump'].includes(v)?Math.min(clip().duration,1.14)*.48:clip().duration*.45)
  }
  if(k==='cam'&&!cast[v].includes(clip().follow))clip().follow='none'
  if(k==='travel'&&v==='chase'){if(clip().set==='studio')clip().set='village';if(clip().follow==='none')clip().follow=cast[clip().cam][0]||'none'}
  if(clip().travel==='chase'&&(clip().set==='studio'||clip().follow==='none'))clip().travel='still'
  if(!cast[clip().cam].includes(clip().follow))clip().follow='none'
  if(k==='cam'&&!cast[v].includes(actor))showActor(cast[v][0])
  syncControls();storeProject()
  if(['duration','move','text','mbah','jaka','cam'].includes(k))timeline()
  preview()
}
for(const k of Object.keys(defaultClip())){
  if(k==='bg'||k==='rig'||k==='extras'||k==='scenery'||k==='voice')continue
  $(k).oninput=e=>applyEdit(k,ranges[k]?Number(e.target.value):k==='captions'?e.target.checked:e.target.value)
}
$('name').oninput=e=>{record('name');doc.name=e.target.value;storeProject();syncControls()}
$('aspect').onchange=e=>{record();doc.aspect=e.target.value;resize();storeProject()}
$('home').onclick=$('reset').onclick=()=>{
  pause();record();Object.assign(clip(),{follow:'none',...cameraDefaults,travel:'still',zoom:1,pitch:16,angle:0,lift:0});refresh()
}
function mutate(op){
  if(doc.clips.length>=200&&['add','copy'].includes(op))return note('Maksimal 200 klip per proyek.')
  pause();record()
  const list=doc.clips
  if(op==='add'||op==='copy'){
    const c=structuredClone(clip())
    if(op==='add'){
      delete c.sale;delete c.transfer;delete c.captionCues
      const posture=mbahStance(c.rig.mbah||{},c.mbah)
      if(['stand','rise'].includes(posture))(c.rig.mbah??={}).stance='stand'
      else if(c.rig.mbah)delete c.rig.mbah.stance
      Object.assign(c,{move:'idle',jaka:'idle',mbah:'idle',face:'auto',text:'',duration:3,voice:null})
      for(const v of c.extras)v.action='idle'
      for(const r of [...Object.values(c.rig),...c.extras.map(v=>v.rig)]){
        const path=routeFor(r)
        if(path.length>0&&r.yaw===undefined)r.yaw=Math.round(path.heading(path.length)*180/Math.PI)
        if(r.endX!==undefined)r.x=r.endX
        if(r.endZ!==undefined)r.z=r.endZ
        for(const k of ['endX','endZ','via','start','end','delay','gait','manpu','fx','tone','aim','enter','exit','prop','propSize'])delete r[k]
      }
    }
    list.splice(++index,0,c)
  }else if(op==='remove'){
    list.splice(index,1);index=Math.min(index,list.length-1)
  }else{
    const [c]=list.splice(index,1);index+=op==='left'?-1:1;list.splice(index,0,c)
  }
  time=start(index)+clip().duration*.45;refresh()
  $('clips').children[index].scrollIntoView({block:'nearest',inline:'nearest'})
}
for(const op of ['copy','add','remove','left','right'])$(op).onclick=()=>mutate(op)
for(const op of ['minus','plus'])$(op).onclick=()=>{zoomLine=clamp(zoomLine+(op==='plus'?.5:-.5),1,15);timeline()}
function locate(t){
  let i=0,s=0
  while(i<doc.clips.length-1&&t>=s+doc.clips[i].duration)s+=doc.clips[i++].duration
  return [i,t-s]
}
function seek(t){
  time=clamp(t,0,total())
  const [i]=locate(time)
  if(i!==index){index=i;if(!cast[clip().cam].includes(actor))showActor(cast[clip().cam][0]);syncControls();timeline()}else position()
  preview()
}
function pause(){
  playing=false;$('play').innerHTML=icon('play');cancelAnimationFrame(animation);voicePlayer.pause();pauseFx()
}
let animation
function run(now){
  if(!playing)return
  const t=time+(now-previous)/1000;previous=now
  if(t>=total()&&!loop){seek(total());pause();return}
  seek(t%total());voiceSync();animation=requestAnimationFrame(run)
}
$('play').onclick=()=>{
  if(playing)return pause()
  if(time>=total())seek(0)
  playing=true;previous=performance.now();$('play').innerHTML=icon('pause');voiceSync()
  animation=requestAnimationFrame(run)
}
$('prev').onclick=()=>{pause();seek(start(Math.max(0,index-1)))}
$('next').onclick=()=>{pause();seek(start(index+1))}
$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('active',loop)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('viewer').requestFullscreen()
function scrub(e){
  const box=$('lane').getBoundingClientRect()
  seek((e.clientX-box.left)/box.width*total())
}
$('lane').onpointerdown=e=>{
  pause();$('lane').setPointerCapture(e.pointerId)
  if(e.target.closest('.words'))tab('words')
  scrub(e)
}
$('lane').onpointermove=e=>{if($('lane').hasPointerCapture(e.pointerId))scrub(e)}
let drag
frame.onpointerdown=e=>{
  pause();drag=[e.clientX,e.clientY,clip().angle,(clip().set!=='studio'||clip().pov&&clip().pov!=='normal')?clip().pitch:clip().lift];frame.setPointerCapture(e.pointerId)
}
frame.onpointermove=e=>{
  if(!frame.hasPointerCapture(e.pointerId))return
  const [x,y,a,b]=drag
  record('drag');clip().angle=((Math.round(a-(e.clientX-x)*.38)+1980)%360)-180
  if(clip().set!=='studio'||clip().pov&&clip().pov!=='normal')clip().pitch=clamp(Math.round(b+(e.clientY-y)*.19),4,74)
  else clip().lift=clamp(Math.round((b+(e.clientY-y)*.01)*20)/20,-2,2)
  syncControls();preview();storeProject()
}
frame.onwheel=e=>{
  e.preventDefault();applyEdit('zoom',clamp(Math.round((clip().zoom-.05*Math.sign(e.deltaY))*100)/100,.55,1.75))
}
document.onkeydown=e=>{
  if(busy||document.querySelector('dialog[open]'))return
  const ctrl=e.ctrlKey||e.metaKey
  if(ctrl&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click();return}
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(ctrl&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();$(e.key==='y'||e.shiftKey?'redo':'undo').click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){pause();seek(time+(e.key==='ArrowLeft'?-1:1)/24)}
}
initVoice();showActor(cast[clip().cam][0]);refresh()
new ResizeObserver(()=>{resize();timeline()}).observe($('viewport'))
document.fonts.ready.then(preview)
