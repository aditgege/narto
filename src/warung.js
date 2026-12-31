// Jojo Mart. All shop models share the studio's existing world scale.
const warungTypes={
  kios:['Kios 24 jam','Hijau|Merah|Biru','12735f ac342d 236486',[14,10,7]],
  etalase:['Etalase','Sembako|Jajanan|Ramuan','2a8679 b64130 715393',[6.2,2.5,1.66]],
  renceng:['Renceng','Kopi|Sampo|Bumbu','d74127 339ba5 f4aa21',[1.4,3,.2]],
  rakWarung:['Rak dagang','Mi instan|Botol|Campur','96543a 356659 703d31',[4.35,6,1.4]],
  kulkas:['Kulkas','Minuman|Susu|Eliksir','e54441 1784b0 59418c',[2.5,6.4,2]],
  galon:['Stok depan','Galon|Gas melon|Beras','399acb 88af3a d89654',[2.3,2,1.1]],
  stoples:['Toples','Kerupuk|Permen|Mata alien','e15f30 38b898 a84fb5',[1.2,1.6,1.2]],
  penunggu:['Penunggu','Mint|Ungu|Bara','73ffd7 c28bff ff8146',[1.6,5,1.4]],
  papan404:['Papan jalan','Buka|Pulsa|Gaib','11735a d64438 614399',[2.9,4.1,1.3]],
  pelataran:['Pelataran','Teras|Gang|Trotoar','aa8b71 626881 98826c',[17,.1,8]]
}
for(const [type,[label,names,colors,size]] of Object.entries(warungTypes)){
  sceneTypes[type]={family:'warung',label,size,variants:names.split('|'),colors:colors.split(' ').map(x=>'#'+x)}
}
const portalDestinations=[
 {id:'closed',label:'Pintu biasa (tertutup)',kind:'closed',description:'Pintu kayu, portal tidak aktif.'},
 {id:'orbit',label:'Orbit bintang kembar',kind:'star-system',description:'Antara dua matahari dan planet bercincin; stasiun antarbintang.'},
 {id:'pyra',label:'Pyra — planet gurun',kind:'planet',description:'Dataran merah, gurun batu, dua bulan dan matahari jingga.'},
 {id:'verda',label:'Verda — planet hutan',kind:'planet',description:'Hutan bioluminesen, flora raksasa dan bulan hijau.'},
 {id:'nivora',label:'Nivora — planet es',kind:'planet',description:'Gletser, menara kristal dan aurora ungu-biru.'},
 {id:'thalassa',label:'Thalassa — planet samudra',kind:'planet',description:'Gelombang laut turquoise, pulau terapung dan planet cincin.'},
 {id:'mirror',label:'Neo Jojo — dimensi alternatif',kind:'dimension',description:'Kota paralel, langit ungu, gedung neon dan lorong magenta.'},
 {id:'ancient',label:'Bumi era purba',kind:'time',description:'Lembah hijau, gunung dan siluet vegetasi purba.'}
]
sceneTypes.portalDoor={family:'warung',label:'Pintu Multiverse',size:[4.4,7.1,3.4],variants:portalDestinations.map(x=>x.label),colors:portalDestinations.map(()=> '#12735f'),destinations:portalDestinations,description:'Pintu samping Jojo Mart. Variant 0 tertutup; 1–7 menunjukkan tujuan. Ulangi posisi dan skala ketika mengubah variant.'}
function portalVariant(id='orbit'){
 if(Number.isInteger(id)&&id>=0&&id<portalDestinations.length)return id
 const n=portalDestinations.findIndex(x=>x.id===id)
 if(n<0)throw Error('Tujuan portal tidak dikenal: '+id)
 return n
}
function warungPortalSet(ground='warungMalam',destination='orbit'){
 const set=warungSet(ground),v=portalVariant(destination)
 // Keep the normal set untouched. This opt-in version clears the side doorway.
 for(const o of set.items){if(o.type==='scooter'){o.x=-13.2;o.z=2.3}if(o.type==='light'&&o.x<0){o.x=-14.0;o.z=4.0}}
 set.items=set.items.filter(o=>o.type!=='ufo'&&o.type!=='penunggu')
 set.items.push({...sceneAsset('portalDoor',v),x:-9.12,z:.65})
 return set
}
const portalMaps=new Map()
function portalMap(T,v){
 if(portalMaps.has(v))return portalMaps.get(v)
 const cv=document.createElement('canvas');cv.width=768;cv.height=1600
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,seed=v*521+421
 let rng=seed
 const R=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
 const fill=(col,x,y,a,b)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
 const path=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 const ell=(col,x,y,a,b)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
 const sky=(a,b,d)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.56,b);g.addColorStop(1,d);fill(g,0,0,w,h)}
 const stars=(n,limit=.7)=>{for(let i=0;i<n;i++){let x=R()*w,y=R()*h*limit,r=.5+R()*2.4;ell('rgba(226,245,255,'+(.27+R()*.6)+')',x,y,r,r);if(i%24===0){fill('#f4f9ff80',x-r*2.4,y-.7,r*4.8,1.4);fill('#f4f9ff80',x-.7,y-r*2.4,1.4,r*4.8)}}}
 const glow=(x,y,r,col)=>{const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'#00000000');fill(a,x-r,y-r,2*r,2*r)}
 const planet=(x,y,r,a,b,ring=false)=>{if(ring){c.save();c.translate(x,y);c.rotate(-.33);c.strokeStyle='#c2e5ef72';c.lineWidth=r*.18;c.beginPath();c.ellipse(0,0,r*1.8,r*.42,0,0,Math.PI*2);c.stroke();c.restore()}const g=c.createRadialGradient(x-r*.45,y-r*.48,r*.06,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);ell(g,x,y,r,r);if(ring){c.save();c.translate(x,y);c.rotate(-.33);c.strokeStyle='#d7eff3ae';c.lineWidth=r*.14;c.beginPath();c.ellipse(0,0,r*1.8,r*.42,0,0,Math.PI);c.stroke();c.restore()}}
 const ridges=(color,y,amp=160,count=10)=>{const pts=[[0,h],[0,y]];for(let i=0;i<=count;i++)pts.push([i*w/count,y-(R()*.8+.12)*amp]);pts.push([w,h]);path(color,pts)}
 const sea=(y,col1,col2)=>{const a=c.createLinearGradient(0,y,0,h);a.addColorStop(0,col1);a.addColorStop(1,col2);fill(a,0,y,w,h-y);for(let i=0;i<75;i++){const yy=y+R()*(h-y),xx=R()*w,len=20+R()*140;fill('#c8fbf51d',xx,yy,len,2+R()*5)}}
 if(v===1){
   sky('#071826','#253458','#060d22');stars(290,1)
   for(let i=0;i<8;i++)glow(R()*w,R()*h,140+R()*300,['#6978da44','#8d4ca733','#229db226'][i%3])
   glow(122,280,128,'#ffb84bbb');planet(122,280,37,'#fff7bf','#f1b456');glow(595,490,145,'#8aebff99');planet(595,490,28,'#e9ffff','#77cfe7')
   planet(420,850,245,'#c8f3dd','#295073',true);planet(160,1070,84,'#d2b2f7','#393058')
   path('#61798e',[[105,1260],[211,1227],[338,1260],[254,1290]]);path('#23374b',[[134,1262],[252,1289],[318,1260],[304,1305],[191,1318]]);ell('#92f7ed',213,1243,32,14)
 }else if(v===2){
   sky('#2c214a','#c47862','#d68a55');stars(88,.5);glow(570,440,225,'#ffd0a680');planet(570,440,123,'#fff0c4','#e8a568');planet(148,260,70,'#d3b6db','#70608e')
   ridges('#76515a',850,200);ridges('#ad715d',1040,180);ridges('#be835c',1220,210);ridges('#845447',1410,200)
   for(let i=0;i<7;i++){const x=R()*w,y=1100+R()*430,r=15+R()*90;path('#624451',[[x-r,y],[x-r*.62,y-r*.8],[x+r*.2,y-r*1.7],[x+r*.7,y-r*.3],[x+r,y]])}
 }else if(v===3){
   sky('#102e40','#276c6d','#163a46');stars(100,.5);glow(548,380,200,'#73f9c36b');planet(548,380,120,'#b2f5df','#488779')
   ridges('#235b60',930,210);ridges('#194a54',1100,280)
   for(let i=0;i<16;i++){const x=R()*w,y=1090+R()*410,ht=130+R()*500,r=50+R()*105;path(i%2?'#22626a':'#163b45',[[x-16,y],[x+9,y-ht],[x+32,y]]);ell('#285b65',x+8,y-ht,r,r*.29);ell(i%2?'#47c9b0':'#329e9f',x+8,y-ht-8,r*.92,r*.23);for(let j=0;j<7;j++)ell('#9fffd178',x-r*.7+R()*r*1.45,y-ht+R()*20,4,5)}
   ridges('#112d37',1510,100)
 }else if(v===4){
   sky('#18283f','#526b90','#c2e1ef');stars(150,.65)
   for(let i=0;i<4;i++){c.beginPath();c.moveTo(-30,280+i*58);c.bezierCurveTo(200,150+i*42,456,650-i*62,800,260+i*38);c.strokeStyle=['#8ef7d76f','#a0aef961','#c3b0ff5a','#72bcec4e'][i];c.lineWidth=30+i*7;c.stroke()}
   planet(180,470,92,'#e0f7fc','#759ec8')
   ridges('#99bbd2',1030,300);ridges('#d4e9ec',1260,300);ridges('#699db8',1440,190)
   for(let i=0;i<10;i++){const x=R()*w,y=1200+R()*360,r=55+R()*65;path('#7eaec6',[[x-r,y],[x-r*.15,y-r*3.2],[x+r*.5,y-r*.75],[x+r,y]]);path('#d7fbff',[[x-r*.15,y-r*3.2],[x+r*.5,y-r*.75],[x+r,y],[x+r*.03,y-r*.26]])}
 }else if(v===5){
   sky('#153757','#7cbac4','#72c8ba');planet(478,453,218,'#e4f7e8','#6395c5',true);stars(44,.45)
   sea(920,'#469f9d','#10476c')
   for(let i=0;i<8;i++){const x=R()*w,y=800+R()*270,r=55+R()*105;ell('#7ac8b0',x,y,r,r*.15);path('#507b8c',[[x-r,y],[x-r*.45,y+r*.32],[x+r*.1,y+r*1.1],[x+r*.58,y+r*.28],[x+r,y]]);ell('#79b99c',x,y-7,r*.9,r*.16)}
   path('#b7e9db',[[0,1519],[163,1390],[344,1413],[513,1368],[768,1510],[768,1600],[0,1600]])
 }else if(v===6){
   sky('#251638','#704d85','#1c273d');stars(90,.5);glow(370,530,310,'#e89eeb66');planet(375,557,105,'#f1bfe8','#9665bb')
   for(let layer=0;layer<3;layer++)for(let i=0;i<10;i++){const bw=35+R()*73,x=i*84-22,y=1080+layer*135-(R()*390),col=['#4b4b6b','#34384e','#222c42'][layer];fill(col,x,y,bw,h-y);fill(i%2?'#e873ab':'#73d4e7',x+4,y+18,4,125+R()*80);for(let row=0;row<5;row++)for(let j=0;j<3;j++)if(R()>.45)fill('#b3e7de77',x+12+j*12,y+20+row*31,5,11)}
   path('#192338',[[0,1600],[281,1120],[475,1120],[768,1600]]);path('#d49ec855',[[0,1600],[281,1120],[302,1120],[48,1600]]);path('#5fe8ee55',[[720,1600],[455,1120],[475,1120],[768,1600]])
 }else {
   sky('#51768b','#d6b88c','#79765a');planet(590,445,145,'#fff5c6','#f6cc78');ridges('#788b86',965,280);ridges('#9c8870',1150,300);ridges('#667c5e',1320,240)
   for(let i=0;i<12;i++){const x=R()*w,y=1110+R()*430,ht=160+R()*270;path('#424c43',[[x-13,y],[x-6,y-ht],[x+13,y]]);for(let j=0;j<6;j++){const a=j*Math.PI/3;path('#4d7352',[[x,y-ht],[x+Math.cos(a)*ht*.43,y-ht+Math.sin(a)*ht*.15],[x+Math.cos(a)*ht*.24,y-ht+ht*.12]])}}
 }
 // Portal aperture edge taper and horizon depth; no spill beyond doorway.
 const vign=c.createLinearGradient(0,0,w,0);vign.addColorStop(0,'#071729aa');vign.addColorStop(.17,'#07172900');vign.addColorStop(.83,'#07172900');vign.addColorStop(1,'#071729aa');fill(vign,0,0,w,h)
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;portalMaps.set(v,tx);return tx
}
function buildPortalDoor({T,g,v,c,b,p,mesh}){
 const wood=0x704b37,brass=0xe6ac63,frame=0x4a503b,colors=[0x997264,0x6ddde5,0xff9666,0x7cefb8,0x9bcfff,0x70e1df,0xe79dda,0xffe1ae],col=colors[v]
 for(const s of [-1,1]){b(c,s*1.77,3.29,-.40,.48,6.58,1.38);b(wood,s*1.43,3.12,.14,.21,6.21,.38);b(brass,s*1.30,3.14,.35,.055,6.12,.055)}
 b(c,0,6.47,-.4,4.03,.65,1.38);b(0x26343a,0,6.98,-.22,4.30,.22,2.2);b(wood,0,6.19,.14,2.90,.25,.38);b(frame,0,.14,.28,3.67,.28,1.08);b(wood,0,.045,.36,4.05,.09,1.85)
 const cv=document.createElement('canvas');cv.width=768;cv.height=144;const ctx=cv.getContext('2d');ctx.fillStyle='#16433b';ctx.fillRect(0,0,768,144);ctx.fillStyle='#d8ba7c';ctx.fillRect(0,0,768,6);ctx.fillRect(0,138,768,6);ctx.fillStyle='#fff1c8';ctx.font='bold 68px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('PINTU SAMPING',384,72,725);let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 const plaque=mesh(g,new T.PlaneGeometry(3.1,.53),new T.MeshBasicMaterial({map:tex}),0,6.48,.32);plaque.userData.portalOwnedTexture=tex
 const hinge=new T.Group();g.add(hinge);hinge.position.set(-1.34,.20,.32)
 const leaf=(color,x,y,z,w,h,d)=>{const m=b(color,x,y,z,w,h,d);hinge.add(m);return m}
 leaf(wood,1.34,2.90,0,2.68,5.80,.13)
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)leaf(0x98704d,(i+.5)*.53,2.90,side*.075,.49,5.7,.055)
  for(const y of [1.45,4.8])leaf(0x49382d,1.34,y,side*.125,2.68,.16,.10)
  const knob=p(brass,2.38,2.85,side*.19,.14,.14,.14);hinge.add(knob)
 }
 if(!v)return
 hinge.rotation.y=-1.96
 const screen=mesh(g,new T.PlaneGeometry(2.62,5.84),new T.MeshBasicMaterial({map:portalMap(T,v),side:T.DoubleSide}),0,3.12,-.035)
 const edges=[]
 for(const s of [-1,1]){edges.push(mesh(g,new T.PlaneGeometry(.075,5.82),new T.MeshBasicMaterial({color:col,transparent:true,depthWrite:false,opacity:.70,blending:T.AdditiveBlending}),s*1.30,3.12,.015))}
 for(const y of [.23,6.02])edges.push(mesh(g,new T.PlaneGeometry(2.62,.074),new T.MeshBasicMaterial({color:col,transparent:true,depthWrite:false,opacity:.65,blending:T.AdditiveBlending}),0,y,.016))
 const geo=new T.BufferGeometry(),arr=new Float32Array(36*3);geo.setAttribute('position',new T.BufferAttribute(arr,3))
 const sparks=new T.Points(geo,new T.PointsMaterial({color:col,size:.051,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending}));sparks.frustumCulled=false;g.add(sparks);g.userData.portal={edges,sparks}
 updatePortalDoor(g,0)
}
function updatePortalDoor(g,t){
 const a=g.userData.portal;if(!a)return
 for(const [i,m] of a.edges.entries())m.material.opacity=.58+.25*Math.sin(t*3.2+i*.7)
 const pos=a.sparks.geometry.attributes.position
 for(let i=0;i<pos.count;i++){const f=(i*.173+t*.18)%1,x=Math.sin(i*3.17+t*.34)*1.18;pos.setXYZ(i,x,.38+f*5.5,.075)}
 pos.needsUpdate=true
 a.sparks.material.opacity=.55+.23*Math.sin(t*2.4)
}

const shiftNames={warungMalam:'Malam',warungGaib:'Jam gaib',warungSiang:'Siang'}
for(const [id,label] of Object.entries(shiftNames))sceneGrounds[id]={label:'Jojo Mart · '+label,color:({warungMalam:'#393750',warungGaib:'#252341',warungSiang:'#988c83'})[id]}
const shopStyles={
  mat:['Cak Mat','part','stripes','stache','#d43633','#263649',{hat:'peci',skin:'#c87e4e'},{height:100,build:118,head:99,brows:'thick',nose:'big',hairColor:'#25202b',shape:'square'}],
  imah:['Mbak Imah','buns','bib','mole','#fcaf39','#26776d',{skin:'#de935e',glasses:'round'},{height:97,build:102,eyeSize:111,hairColor:'#392439',shape:'oval'}]
}
Object.assign(stylesPack,shopStyles)
function warungSet(ground='warungMalam'){
  const items=[]
  const add=(type,v,x,z,yaw=0,scale=1)=>items.push({...sceneAsset(type,v),x,z,yaw,scale})
  add('kios',0,0,-3.6)
  add('pelataran',0,0,.54)
  add('pelataran',1,0,9.99,0,1.37)
  for(let i=-1;i<=1;i++)add('rakWarung',i+1,4.33*i,-5.97)
  add('kulkas',0,5.03,-1.94,-9)
  add('rakWarung',2,-5.43,-2.59,77,.88)
  add('etalase',0,-.45,.06)
  add('stoples',0,-2.65,.04)
  add('stoples',2,1.89,.05)
  add('renceng',0,-3.48,.42)
  add('renceng',1,3.46,.36)
  add('galon',1,-4.51,1.16,14)
  add('galon',0,5,1.44,-11)
  add('galon',2,-5.48,-.27)
  add('papan404',0,6.91,2.87,-28,.91)
  add('scooter',0,-8.3,1,-35)
  add('house',1,-15,-4,5)
  add('shop',2,15,-3,-5)
  add('light',1,-10,3)
  add('tree',1,10.6,-2.9)
  add('tree',2,-9.1,-6)
  if(ground!=='warungSiang'){
    add('ufo',2,1.12,-6.3,-6,.66)
    add('penunggu',ground==='warungGaib'?1:0,ground==='warungGaib'?1.94:2.42,1.39)
  }
  if(ground==='warungGaib'){add('censer',0,3.59,2.06,0,.76);add('mat',0,-.57,1.8,0,.74)}
  return {ground,items}
}
// A small shared atlas for original painted signs, packages and light falloff.
const shopMaps=new Map()
function shopMap(T,id){
  if(shopMaps.has(id))return shopMaps.get(id)
  const cv=document.createElement('canvas')
  const wide=id==='sign',small=id.startsWith('pack')
  cv.width=wide?1536:small?128:512;cv.height=wide?256:small?164:512
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
  const oval=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()}
  const txt=(s,x,y,size,col,mw=w,style='')=>{
    ctx.fillStyle=col;ctx.font=style+' 1000 '+size+'px "Arial Black",Arial,sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y,mw)
  }
  const cream='#fff3c1',yellow='#ffdb4e',red='#cb2c2b',green='#095847',ink='#132933'
  if(id==='sign'){
    rect(0,0,w,h,cream)
    rect(0,0,w,11,yellow);rect(0,h-11,w,11,yellow)
    for(const x of [0,1324])rect(x,0,212,h,green)
    oval(103,116,69,49,'#c2f36a')
    for(const s of [-1,1]){
      ctx.save();ctx.translate(103+s*27,115);ctx.rotate(-s*.45);oval(0,0,21,10,ink);ctx.restore()
      rect(102+s*28,48,5,31,'#c2f36a');oval(105+s*28,49,9,9,'#c2f36a')
    }
    for(const x of [58,105,152])txt('★',x,201,39,yellow)
    txt('JOJO MART',774,110,151,'#ffbd51',903,'italic')
    txt('JOJO MART',767,100,151,red,903,'italic')
    rect(212,181,1112,59,green);txt('S E M B A K O     •     K O P I     •     P U L S A',768,213,42,cream,1064)
    txt('BUKA',1430,35,48,cream);txt('24',1430,108,106,yellow);txt('JAM',1430,180,45,cream);txt('KECUALI KIAMAT',1430,229,22,cream,188)
  }else if(id==='glow'){
    const grad=ctx.createRadialGradient(256,256,0,256,256,255)
    for(const [pos,a] of [[0,.74],[.21,.34],[.6,.096],[1,0]])grad.addColorStop(pos,'rgba(255,255,255,'+a+')')
    rect(0,0,w,h,grad)
  }else if(small){
    const i=+id.slice(4),bg=['#d13528','#ffc134','#1ea591','#4468aa','#793f91','#723429'][i]
    rect(0,0,w,h,bg);rect(0,8,w,5,cream);rect(0,h-13,w,4,cream)
    oval(64,99,48,36,cream);oval(64,102,38,29,i%2?red:green)
    txt(['KOPI','MI','TEH','ES','UFO','SUSU'][i],64,42,32,i===1?red:cream,117,'italic')
    txt(['☕','≈','✿','❄','◉','★'][i],64,103,39,yellow)
  }else{
    const contents={
      open:[green,'BUKA','24','JAM'], pulsa:[red,'PULSA','KUOTA','TOKEN'], jimat:['#4f2966','JUAL','JIMAT','ECERAN'],
      cold:[red,'','DINGIN',''],rice:[green,'','BERAS',''],cash:[green,'','KASIR',''],
      drink:['#3362a5','','SEGAR',''],magic:['#582778','','ELIKSIR','']
    }[id]
    const [bg,a,b,c]=contents
    rect(0,0,w,h,cream);rect(13,13,w-26,h-26,bg)
    if(id==='open'){txt('BUKA',256,76,82,cream,438);txt('24',256,228,224,yellow,445);txt('JAM',256,366,89,cream,440);txt('KECUALI KIAMAT',256,455,34,cream,440)}else{txt(a,256,106,97,cream,438);txt(b,256,264,a?231:304,yellow,445);txt(c,256,424,91,cream,440)}
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  shopMaps.set(id,map);return map
}
function buildWarung({T,g,type,v,c,b,p,beam,column,mesh,scale,checkout,bay}){
  const ink=0x232039,wood=0x703c2d,light=0xffe4ac,white=0xfff8dc,red=0xd9382d,teal=0x11715d,brass=0xf5ac36
  const disk=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h)
  const colors=[red,brass,0x23a794,0x3c7db8,0x9c59bd,0x743f32]
  const lit=(col,x,y,z,w,h)=>{
    const mat=new T.MeshBasicMaterial({color:col,side:T.DoubleSide})
    return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z)
  }
  const sign=(id,x,y,z,w,h)=>{
    const plane=lit(0xffffff,x,y,z,w,h);plane.material.map=shopMap(T,id);return plane
  }
  const glow=(x,y,z,w,h,col,opacity=1)=>{
    const o=sign('glow',x,y,z,w,h)
    Object.assign(o.material,{color:new T.Color(col),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity})
    return o
  }
  const bottle=(x,y,z,col,s=1)=>{
    disk(col,x,y+.255*s,z,.144*s,.51*s)
    p(col,x,y+.485*s,z,.143*s,.102*s,.143*s)
    disk(col,x,y+.58*s,z,.085*s,.15*s);disk(red,x,y+.658*s,z,.091*s,.078*s)
    disk(white,x,y+.29*s,z,.151*s,.15*s)
  }
  if(type==='kios'){
    b(wood,0,4.6,-3.43,14,9.2,.33)
    b(c,0,4.7,-3.21,13.8,9.21,.15)
    for(const s of [-1,1]){
      b(c,s*6.89,4.42,0,.282,8.84,7.12)
      b(wood,s*6.68,3.77,3.56,.64,7.54,.63)
      b(c,s*6.68,3.79,3.91,.48,7.46,.14)
      for(let i=0;i<9;i++)b(light,s*(6.27-i*.066),3.57,3.45-i*.02,.043,7.14,.21)
      for(let j=0;j<6;j++)b(j%2?red:white,s*6.68,.27+j*.52,4.01,.6,.53,.15)
    }
    b(ink,0,9.69,0,14.68,.45,8.11)
    b(c,0,8.67,3.73,14.31,2.15,.51)
    sign('sign',0,8.75,4.006,10.41,2.01)
    for(const s of [-1,1])for(let j=0;j<3;j++)b(light,s*(5.63+j*.44),8.737,4.025,.177,1.854,.071).rotation.z=-.27
    for(const s of [-1,1])b(brass,0,8.75+s*1.049,4.022,14.33,.073,.103)
    for(let i=-11;i<=11;i++){
      const x=i*.62,col=i%2?red:light
      b(col,x,7.41,4.41,.625,.125,1.622).rotation.x=.216
      b(col,x,7.179,5.17,.624,.278,.125)
      p(col,x,7.071,5.17,.31,.168,.07)
    }
    for(const x of [-3.57,0,3.57]){
      b(ink,x,6.833,3.133,2.98,.218,.311)
      lit(0xfff9ce,x,6.797,3.31,2.83,.119)
      glow(x,6.788,3.33,5.11,1.74,0xffcd69,.83)
    }
    for(let x=-6;x<=6;x++)b(0x474342,x,9.96,0,.12,.18,8.12)
  }else if(type==='pelataran'){
    b(c,0,-.004,0,17,.008,8)
    if(v===1){
      for(let i=-2;i<=2;i++)b(light,i*3.5,.046,0,1.74,.019,.087)
      for(let i=0;i<27;i++){
        const x=Math.sin(17*i)*5.95,z=-3.69+i*.12
        p(i%2?0x46435a:0x807182,x,.009,z,.16+.12*(i%4),.007,.058)
      }
      for(const x of [-2.46,0,2.46]){
        const pool=glow(x,.032,-2.37,2.8,3.24,0xffad58,.46)
        pool.rotation.x=-Math.PI/2
      }
    }else{
      for(let i=-8;i<=8;i++)b(i%2?0x282634:0xe1d6bf,i,.043,3.932,1,.086,.204)
      for(let i=-8;i<=8;i++)b(0x544857,i,.0004,0,.024,.001,8)
      for(let i=-4;i<=4;i++)b(0x544857,0,.0004,i,17,.001,.023)
    }
  }else if(type==='etalase'){
    b(c,0,1.17,-.68,6.23,2.32,.193)
    for(let i=0;i<3;i++){
      const y=.313+i*.992
      b(c,0,y,0,6.239,.133,1.583)
      b(light,0,y+.063,.822,6.311,.093,.097)
      if(i===2)break
      for(let j=0;j<12;j++){
        const x=-2.73+j*.498,k=(Math.floor(j/3)+i+v)%6
        if(i===0||v===2)bottle(x,y+.074,.364,colors[k],1.1)
        else{b(colors[k],x,y+.434,.453,.45,.683,.432);sign('pack'+k,x,y+.437,.675,.419,.598)}
      }
    }
    for(let i=-2;i<=2;i++)b(c,i*1.523,1.263,.777,.087,2.203,.094)
    const glass=lit(0x95faff,0,1.302,.838,6.1,1.93)
    Object.assign(glass.material,{transparent:true,opacity:.12,depthWrite:false})
    for(const x of [-2.48,.633,2.39]){
      const ref=lit(0xfff9ec,x,1.32,.852,.12,1.84)
      ref.rotation.z=-.23;Object.assign(ref.material,{transparent:true,opacity:.32,depthWrite:false})
    }
    if(checkout||bay)return
    b(0x36323b,.727,2.53,0,1.092,.29,.819)
    b(ink,.727,2.801,0,.897,.391,.204)
    sign('cash',.727,2.79,.109,.819,.291)
  }else if(type==='rakWarung'||type==='kulkas'){
    const cold=type==='kulkas',w=cold?2.42:4.212
    b(c,0,3.171,-.675,w,6.27,.183)
    b(ink,0,3.049,-.548,w-.177,5.86,.093)
    for(const s of [-1,1])b(c,s*(w/2-.063),3.08,0,.139,6.16,1.37)
    for(let i=0;i<6;i++){
      if(bay&&i===2)continue
      const y=.344+1.076*i
      b(c,0,y,0,w,.127,1.467)
      b(light,0,y,.753,w,.074,.056)
      if(i===5)break
      for(let j=0;j<(cold?6:9);j++){
        const k=(i+Math.floor(j/3)+v)%6,x=(j-(cold?2.5:4))*(cold?.348:.439)
        if(bay&&i===1&&Math.abs(x)<.91)continue
        if(cold||v===1||v===2&&i%2)bottle(x,y+.071,.292,colors[k],1.112)
        else{
          b(colors[k],x,y+.514,.245,.403,.842,.68)
          b(white,x,y+.62,.597,.362,.142,.042)
          p(colors[(k+3)%6],x,y+.35,.618,.138,.099,.027)
        }
      }
      if(cold)lit(0x94ffff,0,y+.11,.69,w-.18,.047)
    }
    if(cold){
      b(c,0,6.09,0,w,.645,1.49)
      sign(['cold','drink','magic'][v],0,6.09,.76,w-.11,.548)
      if(!bay)b(ink,-.915,3.05,.85,.113,1.11,.117)
      glow(0,3.4,.84,3,7,0x51dbff,.28)
    }
  }else if(type==='renceng'){
    for(let j=-1;j<=1;j++){
      const k=(j+v*2+6)%6
      for(let i=0;i<5-Math.abs(j);i++){
        const y=6.51-i*.626,z=j*.07+i*.016
        b(c,j*.493,y,z,.459,.621,.071)
        sign('pack'+k,j*.493,y,z+.047,.441,.59)
      }
    }
  }else if(type==='galon'){
    for(const s of [-1,1]){
      const x=s*.56
      if(v===0){
        disk(c,x,.83,0,.509,1.54)
        for(let j=0;j<4;j++)disk(0x467ab9,x,.27+.371*j,0,.532,.094)
        p(c,x,1.625,0,.493,.257,.493);disk(c,x,1.92,0,.177,.246);disk(white,x,2.067,0,.18,.096)
      }else if(v===1){
        disk(0x517538,x,.136,0,.367,.243)
        p(c,x,.774,0,.521,.747,.521)
        disk(brass,x,1.56,0,.073,.24)
        for(const q of [-1,1])b(c,x+q*.224,1.524,0,.081,.386,.222)
        b(c,x,1.719,0,.511,.106,.256)
        b(light,x,.757,.522,.363,.132,.04)
      }else{
        p(light,x,.897,0,.612,.935,.63)
        b(c,x,1.658,0,.864,.233,.424)
        sign('rice',x,1,.636,.814,.351)
      }
    }
  }else if(type==='stoples'){
    const y=2.404/scale
    disk(c,0,y+.084,0,.593,.161);disk(c,0,y+1.312,0,.594,.174);disk(brass,0,y+1.454,0,.18,.139)
    for(let i=0;i<24;i++){
      const a=i*2.39,r=.404
      const x=Math.cos(a)*r,z=Math.sin(a)*r,h=y+.256+Math.floor(i/6)*.268
      p(v===0?light:v===1?colors[i%6]:0x96ed60,x,h,z,.179,.158,.176)
      if(v===2&&z>0){p(white,x,h,z+.117,.117,.121,.079);p(ink,x,h,z+.185,.044,.064,.032)}
    }
    for(const x of [-.505,.505])b(white,x,y+.704,.296,.039,1.129,.043)
  }else if(type==='papan404'){
    for(const s of [-1,1])for(const t of [-1,1])beam(wood,[s*1.21,0,t*.7],[s*1.21,4.05,0],.089)
    b(c,0,2.23,.139,2.78,3.4,.15);sign(['open','pulsa','jimat'][v],0,2.23,.221,2.57,3.18)
  }else if(type==='penunggu'){
    // Floating shop spirit. Local motion is sampled by timeline time.
    p(c,0,0,0,.643,.684,.543)
    p(c,0,-.47,0,.54,.531,.435)
    for(const s of [-1,1]){
      p(ink,s*.224,.057,.516,.103,.158,.043).rotation.z=s*-.3
      p(white,s*.22+.023,.092,.548,.03,.038,.021)
      p(0xfd8678,s*.389,-.086,.402,.093,.048,.057)
      p(c,s*.623,-.299,.08,.185,.309,.18).rotation.z=s*-.69
    }
    p(ink,0,-.17,.524,.108,.061,.04)
    for(let i=0;i<4;i++)p(c,.15*i,-.64-i*.141,0,.378-i*.071,.34-i*.064,.301-i*.06)
    const charm=lit(brass,0,.526,.48,.266,.413)
    charm.rotation.z=-.17
    for(let i=0;i<3;i++)b(red,0,.653-.088*i,.493,.135,.026,.089)
    glow(0,0,-.37,3.96,4.08,c,1.22)
    glow(0,-.55,.49,1.21,1.42,c,.56)
  }
}
function warungSky(ctx,w,h,id){
  const grad=ctx.createLinearGradient(0,0,0,h*.61)
  const [a,b,d]=id==='warungSiang'?['#6abddd','#acdfee','#ffe39a']:id==='warungGaib'?['#151335','#553285','#e68199']:['#101737','#25396a','#ce878e']
  grad.addColorStop(0,a);grad.addColorStop(.62,b);grad.addColorStop(1,d)
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  if(id==='warungSiang')return
  ctx.fillStyle='#e2eeff'
  for(let i=1;i<94;i++){
    const x=(i*.61803399%1)*w,y=(i*i*.388913%1)*h*.52,s=Math.max(1,h*.00112)*(i%5===0?1.55:.79)
    ctx.fillRect(x,y,s,s)
  }
}
const shopShots={depan:'Depan toko',kasir:'Meja kasir',jaga:'Ganti sif',gaib:'Penunggu',tamu:'Teras',portal:'Pintu Multiverse'}
function warungClip(shot='depan',ground=shot==='gaib'?'warungGaib':'warungMalam',destination='orbit'){
  if(!Object.hasOwn(shopShots,shot)||!Object.hasOwn(shiftNames,ground))throw Error('Cek nama tampilan dan suasana warung.')
  if(shot==='bakso')return baksoNightClip(ground);
  const person=(preset,x,z,yaw,action='idle')=>{const a=stylePreset(preset);a.rig={...a.rig,x,z,yaw};a.action=action;return a}
  const all={set:'customworld',scenery:warungSet(ground),pitch:6,duration:3,speaker:'guest0',cam:'custom',rig:{}}
  if(shot==='portal'){all.scenery=warungPortalSet(ground,destination);return {...all,extras:[person('mat',-6.08,1.8,-32,'idle')],zoom:.647,lift:.4,angle:-5,pov:'establishing',povActor:'auto'}}
  if(shot==='gaib'&&ground==='warungSiang')all.scenery.items.push({...sceneAsset('penunggu'),x:1.94,z:1.39})
  const views={
    depan:{cam:'ubi',rig:{ubi:{x:-1.52,z:2.48,yaw:21}},extras:[person('mat',.67,-1.59,-12)],lift:2,zoom:.68},
    kasir:{extras:[person('mat',0,-1.56,-8,'wave')],lift:.56,zoom:1.04,angle:7},
    jaga:{extras:[person('imah',-.22,-1.61,8,'wave')],lift:.58,zoom:1.02,angle:-8},
    gaib:{cam:'ubi',move:'shock',speaker:'ubi',rig:{ubi:{x:-.57,z:1.8,yaw:28,manpu:'panic',enter:.35,exit:.89}},lift:1.09,zoom:.816,angle:0},
    tamu:{cam:'pair',speaker:'mbah',mbah:'grin',jaka:'shrug',rig:{mbah:{z:2.37,yaw:-28},jaka:{z:2.49,yaw:23}},extras:[person('imah',.02,-1.65,0)],zoom:.88,lift:1.19}
  }
  return {...all,...views[shot]}
}
function warungProject(){
  return {name:'Jojo Mart',aspect:'9:16',clips:['depan','kasir','jaga','gaib'].map((key,i)=>({...defaultClip(),...warungClip(key,i===2?'warungSiang':undefined),travel:i===0?'push':i===2?'orbit':'still'}))}
}

