// Drafts are isolated until Apply; the project JSON stores every placed object.
const sceneDialog=document.createElement('dialog')
sceneDialog.id='sceneMaker'
sceneDialog.innerHTML=`
 <div class="sceneHead"><div><h2>Dunia 3D <span>Set builder</span></h2><small>Rakit latar dan properti di ukuran manusia yang sama.</small></div><button id="sceneClose" aria-label="Tutup">✕</button></div>
 <div class="sceneBody">
 <section class="sceneStage"><div class="sceneTabs"><button id="sceneMap" class="active">Denah</button><button id="sceneOrbit">Dunia 3D</button><button id="sceneShot">Kamera klip</button><span id="sceneCount"></span></div>
 <div class="sceneCanvasWrap"><canvas id="sceneCanvas" width="720" height="720"></canvas><div id="sceneHint"></div></div>
 <div class="sceneToolbar"><label>Permukaan<select id="sceneGround"></select></label><button id="sceneExample">Contoh kampung</button><button id="sceneEmpty">Kosongkan</button></div></section>
 <section class="scenePanel">
 <h3>Generator objek</h3><p>Pilih jenis, lalu buat model 3D. Semua objek dapat diputar dan dipindah.</p>
 <div class="sceneTabs" id="sceneGroups"><button data-owner="warung">Jojo Mart</button><button data-owner="" class="active">Umum</button><button data-owner="ubi">Ubi</button><button data-owner="mbah">Mbah</button><button data-owner="jaka">Jaka</button><button data-owner="mars">Mars</button><button data-owner="story">Cerita</button></div>
 <div id="sceneTypes"></div>
 <div class="sceneGenerate"><label>Varian<select id="sceneNewVariant"></select></label><button id="sceneAdd" class="accent">+ Buat objek</button></div>
 <button class="border" id="sceneKit" hidden></button>
 <div class="sceneShelf"><select id="sceneLibrary" aria-label="Pustaka objek"></select><button id="sceneReuse">Tambah</button></div>
 <hr><div class="sceneSubhead"><h3>Objek di set</h3><small>klik untuk memilih</small></div><div id="sceneList"></div>
 <div id="sceneInspector"><h3 id="sceneSelected"></h3><div class="sceneFields"><label>Varian<select id="sceneVariant"></select></label><label>Warna<input type="color" id="sceneColor"></label><label>X<input id="sceneX" type="number" min="-24" max="24" step=".5"></label><label>Z<input id="sceneZ" type="number" min="-24" max="24" step=".5"></label><label>Rotasi °<input id="sceneYaw" type="number" min="-180" max="180" step="5"></label><label>Skala<input id="sceneScale" type="number" min=".5" max="1.5" step=".05"></label></div><div id="sceneDimensions"></div><div class="sceneActions"><button id="sceneSaveDesign">Simpan desain</button><button id="sceneCopy">Duplikat</button><button id="sceneDelete">Hapus</button></div></div>
 </section></div><div class="sceneFoot"><span id="sceneMsg" role="status"></span><button id="sceneApplyAll" class="border">Pakai di semua klip</button><button id="sceneApply" class="accent">Terapkan ke klip</button></div>`
document.body.append(sceneDialog)
const sceneCan=$('sceneCanvas'),sceneCtx=sceneCan.getContext('2d')
let sceneDraft=emptyScenery(),scenePick=-1,newType='house',sceneMode='map',sceneAz=25,sceneZoom=1,scenePointer=null,sceneRAF=0
const sceneIcons={kios:"⌂",etalase:"▤",rakWarung:"▦",kulkas:"❄",renceng:"▥",galon:"◒",stoples:"◉",penunggu:"✦",papan404:"▣",pelataran:"▱",ufo:'◉',pod:'⬭',console:'▤',beacon:'♜',altar:'☷',censer:'♨',relics:'▦',mat:'✡',scooter:'⚙',claw:'▣',loot:'★',desk:'▰',house:'⌂',shop:'▤',tree:'♣',bush:'✿',table:'▰',chair:'♧',crate:'▣',light:'✦',fence:'▥',rock:'◆',road:'╱',cart:'▱'}
let sceneSaved=[]
try{const a=JSON.parse(localStorage.getItem('klenik404.scenery.library')||'[]');if(Array.isArray(a))sceneSaved=a.slice(0,50).map(v=>checkScenery({ground:'grass',items:[v]}).items[0])}catch{}
function sceneOptions(el,entries){el.replaceChildren();for(const [v,label] of entries)el.add(new Option(label,v))}
if(!hasShop)document.querySelector('[data-owner=warung]').remove()
if(typeof kotaTypes!=='undefined'){
 const tab=document.createElement('button')
 tab.dataset.owner='kota';tab.textContent='Kota'
 $('sceneGroups').children[0].after(tab)
 const label=document.createElement('label')
 label.id='kotaPicker';label.hidden=true;label.textContent='Kawasan sekitar Jojo Mart'
 const select=document.createElement('select')
 select.id='kotaDistrict';sceneOptions(select,Object.entries(kotaDistricts));select.value='niaga'
 label.append(select);$('sceneKit').before(label)
}
const farmTab=document.createElement('button');farmTab.dataset.owner='farm';farmTab.textContent='Kebun';$('sceneGroups').append(farmTab);
sceneOptions($('sceneGround'),Object.entries(sceneGrounds).map(([k,v])=>[k,v.label]))
for(const [key,v] of Object.entries(sceneTypes)){
 const b=document.createElement('button');b.dataset.type=key
 const icon=document.createElement('span');icon.textContent=(v.family==='kota'?kotaTypes[key][4]:sceneIcons[key])||"◆";b.append(icon,v.label)
 if(v.family==='kota'){
   const i=Object.keys(kotaTypes).indexOf(key)
   icon.textContent=''
   icon.className='kotaMini'
   icon.style.backgroundPosition=(i%5*25)+'% '+Math.floor(i/5)*100/3+'%'
   b.title=v.variants.join(' · ')
 }
 b.onclick=()=>selectSceneType(key)
 $('sceneTypes').append(b)
}
for(const b of $('sceneGroups').children)b.onclick=()=>selectSceneType(b.dataset.owner==='kota'?'kotaRuko':b.dataset.owner==='warung'?'kios':b.dataset.owner==='mars'?'marsCabin':b.dataset.owner==='story'?'storyRoom':b.dataset.owner==='farm'?'farmBed':b.dataset.owner?Object.keys(propSets[b.dataset.owner])[0]:'house')
$('sceneKit').onclick=()=>{
 if(sceneTypes[newType].family==='farm'){if(sceneDraft.items.length&&!confirm('Ganti draf dengan set kebun?'))return; sceneDraft=farmSet('grown');scenePick=0;sceneZoom=.64;sceneAz=-16;sceneUI();sceneModeTo('orbit');return;}
 const owner=sceneTypes[newType].owner
 if(sceneTypes[newType].family==='kota'){
   if(sceneDraft.items.length&&!confirm('Ganti isi draf dengan kawasan sekitar Jojo Mart?'))return
   sceneDraft=kotaSet($('kotaDistrict').value,Object.hasOwn(shiftNames,sceneDraft.ground)?sceneDraft.ground:'warungSiang')
   scenePick=0;sceneZoom=.54;sceneAz=9;sceneUI();sceneModeTo('orbit');return
 }
 if(sceneTypes[newType].family==='warung'){
   if(sceneDraft.items.length&&!confirm('Ganti isi draf dengan set Jojo Mart?'))return
   const ground=hasShop&&Object.hasOwn(shiftNames,sceneDraft.ground)?sceneDraft.ground:'warungMalam'; sceneDraft=newType==='portalDoor'?warungPortalSet(ground,Number($('sceneNewVariant').value)):warungSet(ground)
   scenePick=0;sceneAz=12;sceneZoom=1.4;sceneUI();sceneModeTo('shot');return
 }
 if(sceneTypes[newType].family==="story"){if(sceneDraft.items.length&&!confirm("Ganti draf dengan contoh set cerita?"))return;sceneDraft=storySet(newType==="storyShuttle"?"arrival":newType==="storyHouse"?"exterior":"interior",Number($("sceneNewVariant").value));scenePick=0;sceneZoom=newType==="storyShuttle"?.70:1.30;sceneAz=23;sceneUI();sceneModeTo("orbit");return}
 if(sceneTypes[newType].family==="mars"){if(sceneDraft.items.length&&!confirm("Ganti draf dengan contoh koloni Mars?"))return;sceneDraft=marsSet();scenePick=0;sceneZoom=.56;sceneAz=24;sceneUI();sceneModeTo("orbit");return}
 if(!owner||sceneDraft.items.length&&!confirm('Ganti objek dalam draf dengan set '+actors[owner]+'?'))return
 sceneDraft=characterSet(owner,ratio()<.83);scenePick=0;sceneZoom=1.8;sceneAz=13
 sceneUI();sceneModeTo('orbit')
}
function selectSceneType(type){
 const owner=sceneTypes[type].family||sceneTypes[type].owner||''
 for(const b of $('sceneGroups').children)b.classList.toggle('active',b.dataset.owner===owner)
 for(const b of $('sceneTypes').children)b.hidden=(sceneTypes[b.dataset.type].family||sceneTypes[b.dataset.type].owner||'')!==owner
 if($('kotaPicker'))$('kotaPicker').hidden=owner!=='kota'
 $('sceneKit').hidden=!owner
 $('sceneKit').textContent='Pakai set lengkap '+(actors[owner]||'')+' · 4 objek'
 if(owner==='kota')$('sceneKit').textContent='Pakai contoh kawasan'
 if(owner==='farm')$('sceneKit').textContent='Pakai set kebun Jojo Mart'
 if(owner==='warung')$('sceneKit').textContent=type==='portalDoor'?'Set Jojo Mart + pintu multiverse':'Pakai set lengkap Jojo Mart'
 if(owner==="story")$("sceneKit").textContent=type==="storyShuttle"?"Set kedatangan Mars":type==="storyHouse"?"Set luar rumah Jaka":"Set dalam rumah Jaka";
 if(owner==="mars")$("sceneKit").textContent="Contoh koloni Mars — 10 objek";
 newType=type;for(const b of $('sceneTypes').children)b.classList.toggle('active',b.dataset.type===type);sceneOptions($('sceneNewVariant'),sceneTypes[type].variants.map((v,i)=>[i,v]))}
function sceneShelf(){sceneOptions($('sceneLibrary'),[['','Desain tersimpan'],...sceneSaved.map((v,i)=>[i,sceneTypes[v.type].label+' · '+sceneTypes[v.type].variants[v.variant]])]);$('sceneReuse').disabled=!sceneSaved.length}
function sceneInfo(){const o=sceneDraft.items[scenePick];if(!o)return;const s=stage.sceneBounds(o).size.map(v=>{const m=v*o.scale/3.3;return m<.05?'<0,05':m.toFixed(2).replace('.',',')});$('sceneDimensions').textContent=s[0]+' × '+s[2]+' m (batas luar) · tinggi '+s[1]+' m. Patokan Jaka ≈ 1,7 m.'}
function sceneUI(){
 $('sceneCount').textContent=sceneDraft.items.length+'/60 objek';$('sceneGround').value=sceneDraft.ground
 $('sceneList').replaceChildren();sceneDraft.items.forEach((o,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+sceneTypes[o.type].label+' · '+sceneTypes[o.type].variants[o.variant];b.classList.toggle('active',i===scenePick);b.onclick=()=>{scenePick=i;sceneUI();scenePaint()};$('sceneList').append(b)})
 const o=sceneDraft.items[scenePick];$('sceneInspector').hidden=!o;$('sceneAdd').disabled=sceneDraft.items.length>=60
 if(!o)return
 $('sceneSelected').textContent=sceneTypes[o.type].label+' #'+(scenePick+1)
 sceneOptions($('sceneVariant'),sceneTypes[o.type].variants.map((v,i)=>[i,v]));$('sceneVariant').value=o.variant
 for(const [id,k] of [['Color','color'],['X','x'],['Z','z'],['Yaw','yaw'],['Scale','scale']])$('scene'+id).value=o[k]
 sceneInfo()
}
function sceneModeTo(mode){sceneMode=mode;for(const [m,id] of [['map','sceneMap'],['orbit','sceneOrbit'],['shot','sceneShot']])$(id).classList.toggle('active',mode===m);scenePaint()}
// Keep animation anchors bound to the right furniture when replacing a set.
function sceneryForClip(c,data){
 if(!c.transfer)return {scenery:data}
 const transfer={...c.transfer}
 const scenery={ground:data.ground,items:data.items.slice()}
 const city=scenery.items.some(o=>sceneTypes[o.type].family==='kota')
 const anchors=['source','target'].filter(k=>transfer[k]!=null)
 const lost=anchors.some(k=>scenery.items[transfer[k]]?.type!==c.scenery.items[transfer[k]]?.type)
 if(city&&lost)scenery.items=scenery.items.filter(o=>!['kulkas','etalase','renceng','stoples','galon','papan404'].includes(o.type))
 for(const k of anchors){
   const prior=c.scenery.items[transfer[k]]
   if(!lost)continue
   transfer[k]=scenery.items.push(prior)-1
 }
 return {scenery,transfer}
}
function scenePaint(){
 if(!sceneDialog.open)return
 cancelAnimationFrame(sceneRAF);sceneRAF=requestAnimationFrame(()=>{
  if(!sceneDialog.open)return
  const c={...clip(),set:'customworld',...sceneryForClip(clip(),sceneDraft)},t=Math.max(0,time-start(index))
  const w=sceneMode==='shot'?720:720,h=sceneMode==='shot'?Math.round(w/ratio()):720
  if(sceneCan.width!==w||sceneCan.height!==h){sceneCan.width=w;sceneCan.height=h}
  sizeRender(w,h)
  if(sceneMode==='shot')draw(sceneCan,c,t)
  else{
   stage.pose(c,t,1); if(sceneMode==='map')stage.overhead(25,true,true);else stage.setOverview(sceneAz,sceneZoom,1)
   sceneCtx.fillStyle=sceneDraft.ground==='mars'?'#e5b09b':sceneDraft.ground==='storyRoom'?'#b9ad95':'#bce6f5';sceneCtx.fillRect(0,0,w,h);if(hasShop&&Object.hasOwn(shiftNames,sceneDraft.ground))warungSky(sceneCtx,w,h,sceneDraft.ground);sceneCtx.drawImage(off,0,0)
  }
  if(sceneMode==='map'){
   const k=w/50
   sceneCtx.lineWidth=1;sceneCtx.strokeStyle='#ffffff26'
   for(let i=0;i<=50;i+=5){sceneCtx.beginPath();sceneCtx.moveTo(i*k,0);sceneCtx.lineTo(i*k,h);sceneCtx.stroke();sceneCtx.beginPath();sceneCtx.moveTo(0,i*k);sceneCtx.lineTo(w,i*k);sceneCtx.stroke()}
   sceneDraft.items.forEach((o,i)=>{
    const {size:[a,,b],center}=stage.sceneBounds(o);const x=w/2+o.x*k,z=h/2+o.z*k
    sceneCtx.save();sceneCtx.translate(x,z);sceneCtx.rotate(-o.yaw*Math.PI/180);sceneCtx.strokeStyle=i===scenePick?'#d0ff82':'#162a2780';sceneCtx.lineWidth=i===scenePick?3:1.4;sceneCtx.setLineDash(i===scenePick?[]:[4,4]);sceneCtx.strokeRect((center.x-a/2)*o.scale*k,(center.z-b/2)*o.scale*k,a*o.scale*k,b*o.scale*k);sceneCtx.restore()
    sceneCtx.fillStyle=i===scenePick?'#d0ff82':'#20322f';sceneCtx.beginPath();sceneCtx.arc(x,z,9,0,Math.PI*2);sceneCtx.fill();sceneCtx.fillStyle=i===scenePick?'#18291c':'white';sceneCtx.font='bold 11px sans-serif';sceneCtx.textAlign='center';sceneCtx.textBaseline='middle';sceneCtx.fillText(i+1,x,z)
   })
   sceneCtx.fillStyle='#1b3433';sceneCtx.fillRect(12,h-29,3.3*k,4);sceneCtx.fillStyle='#fff';sceneCtx.fillRect(12,h-30,3.3*k,2);sceneCtx.font='12px sans-serif';sceneCtx.textAlign='left';sceneCtx.fillStyle='#fff';sceneCtx.fillText('1 m',12,h-37)
  }
  $('sceneHint').textContent=sceneMode==='map'?'Seret objek di denah · utara ↑ · 5 unit per kotak':sceneMode==='orbit'?'Seret untuk orbit · scroll untuk zoom':'Hasil sesuai kamera dan rasio klip'
 })
}
function placeScene(o){
 if(sceneDraft.items.length>=60){$('sceneMsg').textContent='Set penuh (60).';return}
 // Find a free ground position using footprint approximation; users may override.
 const extent=item=>{
  const {size:[w,,d],center}=stage.sceneBounds(item)
  const a=item.yaw*Math.PI/180,x=Math.cos(a),z=Math.sin(a),s=item.scale
  return {x:s*(x*center.x+z*center.z),z:s*(x*center.z-z*center.x),
   halfX:s*(Math.abs(x)*w+Math.abs(z)*d)/2,halfZ:s*(Math.abs(z)*w+Math.abs(x)*d)/2}
 }
 const r=extent(o),occupied=sceneDraft.items.map(item=>{
  const d=extent(item);return {...d,x:item.x+d.x,z:item.z+d.z}
 })
 let loc=[7,2]
 outer:for(let z=-12;z<=18;z+=3)for(let x=-18;x<=18;x+=3){
  if(Math.abs(x)<4&&Math.abs(z)<5)continue
  if(occupied.every(d=>Math.abs(x+r.x-d.x)>r.halfX+d.halfX+.35||Math.abs(z+r.z-d.z)>r.halfZ+d.halfZ+.35)){loc=[x,z];break outer}
 }
 sceneDraft.items.push({...o,x:loc[0],z:loc[1]});scenePick=sceneDraft.items.length-1;sceneUI();scenePaint()
}
$('sceneAdd').onclick=()=>{const v=Number($('sceneNewVariant').value);placeScene(sceneAsset(newType,v))}
$('sceneReuse').onclick=()=>{const i=$('sceneLibrary').value;if(i!=='')placeScene(sceneSaved[Number(i)])}
$('sceneSaveDesign').onclick=()=>{const o=sceneDraft.items[scenePick];if(!o)return;if(sceneSaved.length>=50){$('sceneMsg').textContent='Pustaka penuh.';return}sceneSaved.push({...o,x:0,z:0,yaw:0});try{localStorage.setItem('klenik404.scenery.library',JSON.stringify(sceneSaved));$('sceneMsg').textContent='Desain tersimpan.'}catch{$('sceneMsg').textContent='Desain tersedia hanya pada sesi ini.'}sceneShelf();$('sceneLibrary').value=sceneSaved.length-1}
$('sceneCopy').onclick=()=>{const o=sceneDraft.items[scenePick];if(o)placeScene({...o})}
$('sceneDelete').onclick=()=>{if(scenePick<0)return;sceneDraft.items.splice(scenePick,1);scenePick=Math.min(scenePick,sceneDraft.items.length-1);sceneUI();scenePaint()}
$('sceneGround').onchange=e=>{sceneDraft.ground=e.target.value;scenePaint()}
function sceneExample(){return {ground:'grass',items:[
 {...sceneAsset('road',2),x:0,z:1,scale:1.5},
 {...sceneAsset('house',0),x:-10,z:-11},{...sceneAsset('shop',0,'#cf7456'),x:8,z:-9,yaw:-13},
 {...sceneAsset('tree',0),x:-18,z:-4},{...sceneAsset('tree',2),x:18,z:-12,yaw:20},
 {...sceneAsset('fence',1),x:-12,z:-4},{...sceneAsset('cart',0),x:12,z:0,yaw:-22},
 {...sceneAsset('table',0),x:8,z:4},{...sceneAsset('chair',0),x:8,z:6.7,yaw:180},
 {...sceneAsset('crate',0),x:13,z:-5},{...sceneAsset('light',0),x:-5,z:3},
 {...sceneAsset('bush',1),x:-8,z:6},{...sceneAsset('rock',0),x:16,z:6}
]}}
$('sceneExample').onclick=()=>{if(sceneDraft.items.length&&!confirm('Ganti draf set dengan contoh kampung?'))return;selectSceneType('house');sceneDraft=sceneExample();scenePick=1;sceneUI();scenePaint()}
$('sceneEmpty').onclick=()=>{if(sceneDraft.items.length&&!confirm('Kosongkan semua objek pada draf ini?'))return;sceneDraft=emptyScenery();scenePick=-1;sceneUI();scenePaint()}
for(const [id,k,min,max] of [['Color','color'],['X','x',-24,24],['Z','z',-24,24],['Yaw','yaw',-180,180],['Scale','scale',.5,1.5],['Variant','variant',0,2]]){
 const el=$('scene'+id);el.onchange=()=>{const o=sceneDraft.items[scenePick];if(!o)return;let v=k==='color'?el.value:Number(el.value);if(k!=='color')v=Math.min(k==='variant'?sceneTypes[o.type].variants.length-1:max,Math.max(min,v));o[k]=v;if(k==='variant')o.color=sceneTypes[o.type].colors[v];sceneUI();scenePaint()}
}
function sceneCoord(e){const r=sceneCan.getBoundingClientRect();return [(e.clientX-r.left)/r.width*50-25,(e.clientY-r.top)/r.height*50-25]}
sceneCan.onpointerdown=e=>{
 if(sceneMode==='shot')return
 if(sceneMode==='orbit'){scenePointer={x:e.clientX,az:sceneAz};sceneCan.setPointerCapture(e.pointerId);return}
 const [x,z]=sceneCoord(e);let hit=-1
 // Prefer the nearest anchor of overlapping rotated footprints.
 let best=Infinity;sceneDraft.items.forEach((o,i)=>{
  const {size:[w,,d],center}=stage.sceneBounds(o),a=o.yaw*Math.PI/180,dx=x-o.x,dz=z-o.z
  const u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a),dist=Math.hypot(dx,dz)
  if(Math.abs(u-center.x*o.scale)<=w*o.scale/2+.6&&Math.abs(v-center.z*o.scale)<=d*o.scale/2+.6&&dist<best){best=dist;hit=i}
 })
 if(hit>=0){scenePick=hit;const o=sceneDraft.items[hit];scenePointer={dx:x-o.x,dz:z-o.z};sceneCan.setPointerCapture(e.pointerId);sceneUI();scenePaint()}
}
sceneCan.onpointermove=e=>{
 if(!sceneCan.hasPointerCapture(e.pointerId)||!scenePointer)return
 if(sceneMode==='orbit'){sceneAz=scenePointer.az-(e.clientX-scenePointer.x)*.5;scenePaint();return}
 const o=sceneDraft.items[scenePick];if(!o)return;const [x,z]=sceneCoord(e),snap=n=>Math.max(-24,Math.min(24,Math.round(n*2)/2));o.x=snap(x-scenePointer.dx);o.z=snap(z-scenePointer.dz);$('sceneX').value=o.x;$('sceneZ').value=o.z;scenePaint()
}
sceneCan.onlostpointercapture=()=>{scenePointer=null}
sceneCan.onwheel=e=>{if(sceneMode!=='orbit')return;e.preventDefault();sceneZoom=Math.min(2.2,Math.max(.50,sceneZoom-Math.sign(e.deltaY)*.12));scenePaint()}
$('sceneMap').onclick=()=>sceneModeTo('map');$('sceneOrbit').onclick=()=>sceneModeTo('orbit');$('sceneShot').onclick=()=>sceneModeTo('shot')
$('sceneryBtn').onclick=()=>{pause();sceneDraft=structuredClone(clip().scenery||emptyScenery());scenePick=sceneDraft.items.length?0:-1;sceneAz=25;sceneZoom=1;selectSceneType(sceneDraft.items.some(o=>sceneTypes[o.type].family==='kota')?'kotaRuko':hasShop&&Object.hasOwn(shiftNames,sceneDraft.ground)?'kios':'house');sceneShelf();$('sceneMsg').textContent='Draf tidak mengubah klip sampai diterapkan.';sceneDialog.showModal();sceneUI();sceneModeTo(hasShop&&Object.hasOwn(shiftNames,sceneDraft.ground)?'shot':'map')}
$('sceneClose').onclick=()=>sceneDialog.close()
sceneDialog.onclose=()=>{cancelAnimationFrame(sceneRAF);preview()}
function applyScenery(all){
 if(all&&doc.clips.length>1&&!confirm('Terapkan set ini ke seluruh '+doc.clips.length+' klip?'))return
 const data=checkScenery(sceneDraft)
 const edits=(all?doc.clips:[clip()]).map(c=>[c,sceneryForClip(c,data)])
 if(edits.some(([,v])=>v.scenery.items.length>60)){$('sceneMsg').textContent='Sisakan ruang untuk rak aksi benda. Maksimal 60 objek.';return}
 record()
 for(const [c,values] of edits)Object.assign(c,structuredClone(values),{set:'customworld'})
 sceneDialog.close();refresh();note('Set 3D diterapkan.')
}
$('sceneApply').onclick=()=>applyScenery(false);$('sceneApplyAll').onclick=()=>applyScenery(true)


