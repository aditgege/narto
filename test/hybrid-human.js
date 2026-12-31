// Parametric parts live on a pooled human rig. No geometry is rebuilt during playback.
const humanOptions={
  base:{'human@1':'Human','alien@cephalid':'Cephalid','alien@cyclops':'Cyclops','alien@insectoid':'Insectoid','alien@gelatin':'Gelatin','alien@bumkin':'Bumkin (Kepala Belah)','alien@chronid':'Chronid (Cranial Fan)'},
  shape:{oval:'Oval',round:'Bulat',square:'Kotak',long:'Lonjong'},
  hair:{messy:'Acak',part:'Klimis',curl:'Keriting',bob:'Bob',bun:'Cepol',twins:'Kuncir',hawk:'Mohawk',bald:'Botak'},
  brows:{flat:'Datar',thick:'Tebal',mad:'Galak',sad:'Sendu'},
  nose:{small:'Kecil',big:'Bulatan',long:'Mancung'},
  detail:{none:'Polos',stache:'Kumis',beard:'Janggut',spots:'Bintik',blush:'Pipi merah'},
  outfit:{hoodie:'Hoodie',polo:'Kemeja',stripes:'Garis',jacket:'Jaket',bib:'Overall',tee:'Kaos'}
}
const humanBounds={height:[75,120],build:[70,148],head:[80,120],eyeSize:[70,120]}
const humanDefault={base:'human@1',name:'Nara',height:98,build:96,head:103,eyeSize:105,shape:'round',hair:'twins',hairColor:'#442340',brows:'thick',nose:'small',detail:'blush',outfit:'bib',action:'idle',rig:{skin:'#e39a62',shirt:'#ff674d',accent:'#254477'}}
function checkExtras(raw){
  if(!Array.isArray(raw)||raw.length>4)throw Error('Gunakan maksimal 4 tokoh tambahan per klip.')
  return raw.map((input,i)=>{
    const fail=k=>{throw Error('Tokoh '+(i+1)+' · periksa '+k)}
    if(!input||typeof input!=='object'||Array.isArray(input))fail('data tokoh')
    if(Object.hasOwn(input,'preset')){
      const {preset,...overrides}=input
      if(typeof preset!=='string'||!Object.hasOwn(stylesPack,preset))fail('preset')
      const design=stylePreset(preset)
      input={...design,...overrides,rig:{...design.rig,...checkRig(overrides.rig??{},'jaka')}}
    }
    for(const k of Object.keys(input))if(!Object.hasOwn(humanDefault,k))fail(k)
    const v={...humanDefault,...input}
    if(!Object.hasOwn(humanOptions.base,v.base))fail('base')
    if(typeof v.name!=='string'||!v.name.trim()||v.name.length>28)fail('nama (1–28 huruf)')
    if(typeof v.hairColor!=='string'||!/^#[0-9a-f]{6}$/i.test(v.hairColor))fail('hairColor')
    for(const [k,m] of Object.entries({...humanOptions,action:tracks.jaka})){
      if(typeof v[k]!=='string'||!Object.hasOwn(m,v[k]))fail(k)
    }
    for(const [k,[lo,hi]] of Object.entries(humanBounds)){
      if(!Number.isFinite(v[k])||v[k]<lo||v[k]>hi)fail(k+' ('+lo+'–'+hi+')')
    }
    v.rig={...humanDefault.rig,...checkRig(v.rig,'jaka')}
    return v
  })
}
const personThumbs=new Map()
function humanThumb(v){
  const key=JSON.stringify(v)
  if(!personThumbs.has(key)){
    const cv=document.createElement('canvas')
    cv.width=cv.height=100
    draw(cv,{...defaultClip(),cam:'custom',bg:'#cbead9',extras:[{...v,rig:{...v.rig,x:0,z:0,via:[],endX:0,endZ:0,yaw:0}}]},1)
    if(personThumbs.size>=100)personThumbs.delete(personThumbs.keys().next().value)
    personThumbs.set(key,cv.toDataURL())
  }
  return personThumbs.get(key)
}
function humanStyle(parts,{T,ball,mat,lathe,group,tube}){
  const {K,torso,face,fringe,hood,badge,strings,brows,hips,jaw,nose,eyesK,legsK}=parts
  const hair=mat(0x251d26).clone(),trim=mat(0x28344c).clone()
  const shirt=0xffb719,pants=0x28344c,cream=0xffefd6
  fringe.traverse(o=>{if(o.isMesh)o.material=hair})
  hood.material=trim
  const styles={messy:fringe},details={},outfits={}
  for(const k of Object.keys(humanOptions.hair))if(k!=='messy')styles[k]=group(face)
  for(const k of Object.keys(humanOptions.detail))details[k]=group(face)
  for(const k of Object.keys(humanOptions.outfit))outfits[k]=group(torso)
  const {part,curl,bob,bun,twins,hawk}=styles
  const {stache,beard,spots,blush}=details
  const {polo,stripes,jacket,bib,tee}=outfits
  for(const g of [part,curl,bob,bun,twins]){
    ball(g,hair,0,.56,-.12,1.115,.72,.98)
    ball(g,hair,0,.19,-.44,1.05,.96,.62)
  }
  for(const g of [part,bun,twins]){
    ball(g,hair,-.285,.725,.55,.776,.356,.454).rotation.z=.32
    ball(g,hair,.612,.685,.5,.49,.34,.41).rotation.z=-.44
  }
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6
    ball(curl,hair,Math.sin(angle)*.96,.589+.087*Math.cos(angle*5),Math.cos(angle)*.797,.4,.401,.382)
    ball(curl,hair,Math.sin(angle)*.655,1.03+.08*Math.sin(angle*3),Math.cos(angle)*.546,.391)
  }
  ball(curl,hair,0,1.213,0,.504,.375,.528)
  ball(bun,hair,0,1.277,-.44,.62,.542,.59)
  ball(bun,shirt,0,1.065,-.422,.571,.191,.553)
  for(let i=-2;i<=2;i++){
    ball(bob,hair,i*.37,.736,.741-i*i*.064,.33,.43,.272).rotation.z=.1
    ball(hawk,hair,0,.872-i*i*.087,i*.39,.249,.72-i*i*.059,.312).rotation.x=i*.34
  }
  ball(bob,hair,0,-.18,-.512,1.15,.986,.603)
  for(const s of [-1,1]){
    ball(bob,hair,s*.991,-.153,.051,.305,1.054,.6).rotation.z=s*.107
    ball(twins,shirt,s*.991,.681,-.22,.244,.26,.232)
    ball(twins,hair,s*1.252,.39,-.317,.383,.611,.418).rotation.z=s*.41
    ball(twins,hair,s*1.411,-.118,-.315,.29,.352,.29)
    ball(stache,hair,s*.209,-.46,.924,.303,.102,.1).rotation.z=-s*.23
    ball(beard,hair,s*.322,-.764,.596,.251,.307,.156).rotation.z=-s*.726
    ball(blush,0xeb6556,s*.633,-.404,.664,.158,.082,.05).rotation.y=s*.73
    for(let j=0;j<3;j++)ball(spots,0x793b32,s*(.421+j*.107),-.377-.078*(j%2),.797-.056*j,.032)
  }
  ball(beard,hair,0,-.938,.497,.421,.344,.34)
  // Wrap garment panels all the way around the torso.
  const band=(g,col,y,y2,w,w2)=>lathe(g,col,[[0,y],[w,y],[w2,y2],[0,y2]],.782)
  for(let j=0;j<4;j++)band(stripes,cream,1.651+j*.255,1.748+j*.255,.781-.024*j,.771-.024*j)
  for(const g of [polo,jacket]){
    for(const s of [-1,1])ball(g,g===polo?cream:pants,s*.218,2.595,.45,.155,.287,.092).rotation.z=s*.491
  }
  for(let j=0;j<4;j++)ball(polo,cream,0,1.686+j*.224,.601-.013*j,.046)
  tube(jacket,cream,.029,[[0,1.425,.533],[0,1.662,.661],[0,2.372,.552],[0,2.77,.479]])
  for(const s of [-1,1]){
    tube(jacket,pants,.047,[[s*.536,2.024,.418],[s*.447,1.884,.506],[s*.32,1.764,.561]])
    for(const d of [-1,1])tube(bib,pants,.087,[[s*.344,2.133,d*.509],[s*.412,2.671,d*.463],[s*.403,2.819,d*.323],[s*.383,2.791,0]])
    ball(bib,cream,s*.344,2.139,.606,.059)
  }
  band(bib,pants,1.365,1.705,.698,.798)
  ball(bib,pants,0,1.932,.489,.504,.44,.141)
  ball(bib,0x5984bb,0,1.899,.614,.262,.166,.025)
  ball(tee,cream,0,2.155,.562,.327,.327,.045)
  for(const s of [-1,1])ball(tee,0x24202b,.107*s,2.21,.608,.029,.061,.018)
  tube(tee,0x24202b,.02,[[-.15,2.084,.604],[0,1.948,.628],[.15,2.084,.604]])
  dressHuman({T,ball,group,tube,lathe,styles,details,outfits,shirt,pants,hair,cream,band})
  if(typeof dressMarsHuman==='function')dressMarsHuman({T,ball,group,tube,lathe,styles,details,outfits,shirt,pants,hair,cream,band})
  if(typeof dressBaksoHuman==='function')dressBaksoHuman({T,ball,group,tube,styles,details,outfits});
  const costume=typeof buildCostumePack==='function'?buildCostumePack({T,ball,group,tube,lathe,mat,torso,outfits}):null;
  const alien=typeof buildAlienParts==='function'?buildAlienParts(parts,{T,ball,mat,lathe,group,tube}):null;
  parts.alienStyle=alien;parts.styleDetails=details;
  function select(map,key){for(const [id,obj] of Object.entries(map))obj.visible=id===key}
  return v=>{
    select(styles,v.hair);select(details,v.detail);select(outfits,v.outfit)
    hair.color.set(v.hairColor)
    trim.color.set(v.rig.shirt).multiplyScalar(.71)
    costume?.(v)
    hood.visible=badge.visible=v.outfit==='hoodie'
    strings.forEach(m=>m.visible=hood.visible)
    const w=v.build/100,h=v.height/100,size=v.head/100
    parts.marsBody=['workShirt','fatherShirt','baksoApron'].includes(v.outfit)||['wearyFace','fatherFace'].includes(v.detail)||!!(typeof costumePack!=='undefined'&&costumePack[v.outfit]&&!v.base.startsWith('alien@'));
    if(parts.leftPalm){parts.leftPalm.visible=parts.marsBody;parts.leftHand.visible=!parts.marsBody;}
    for(const leg of legsK)if(leg.trouser){leg.trouser.visible=parts.marsBody;leg.top.visible=leg.low.visible=leg.knee.visible=!parts.marsBody;leg.shoe.material.color.set(parts.marsBody?(v.outfit==='fatherShirt'?'#6e6152':'#44494c'):'#327b63');}
    const depth=.6+.4*w
    K.scale.y=h
    torso.scale.set(w,1,depth)
    hips.scale.x=.68*w
    for(const leg of legsK)for(const m of [leg.top,leg.low,leg.knee])m.scale.x=.255*(.52+.48*w)
    const [x,y]=({round:[1.1,.925],oval:[1,1],square:[1.035,.97],long:[.87,1.09]})[v.shape]
    face.scale.set(size*x/w,size*y/Math.sqrt(h),size/depth)
    face.position.y=3.905+.78*(face.scale.y-1)
    jaw.scale.set(v.shape==='square'?1.039:.916,v.shape==='square'?.777:.728,.798)
    nose.scale.set(...({small:[.111,.087,.105],big:[.183,.158,.175],long:[.102,.131,.269]})[v.nose])
    for(const b of brows){
      b.scale.y=v.brows==='thick'?.079:.044
      b.rotation.z=Math.sign(b.position.x)*({flat:0,thick:.097,mad:.371,sad:-.37})[v.brows]
    }
    for(const {eyeK} of eyesK)eyeK.scale.x=v.eyeSize/100;alien?.apply(v);
  }
}

