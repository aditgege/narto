// Reusable, deterministic offline world assets. Ground y=0; 3.3 units ≈ 1m.
const sceneTypes={
 house:{label:'Rumah',size:[10,12,8],colors:['#e8bf89','#8bb4a0','#d9a0a3'],variants:['Genteng','Kayu','Plester']},
 shop:{label:'Warung',size:[9,9,6],colors:['#e0b679','#81b5ad','#e39879'],variants:['Tenda','Bambu','Kios']},
 tree:{label:'Pohon',size:[7,10,7],colors:['#608e47','#91a951','#a7a053'],variants:['Rindang','Pinus','Palem']},
 bush:{label:'Semak',size:[3,2,3],colors:['#609b4d','#8e9c57','#b5a45d'],variants:['Daun','Bunga','Rimbun']},
 table:{label:'Meja',size:[4.5,2.6,3],colors:['#ac764d','#c7a77c','#63877e'],variants:['Kayu','Bundar','Piknik']},
 chair:{label:'Kursi',size:[2,3.2,2],colors:['#bf8753','#7ba4a0','#c99076'],variants:['Sandaran','Bangku','Plastik']},
 crate:{label:'Peti',size:[2,1.9,2],colors:['#b58852','#997558','#83a198'],variants:['Kayu','Keranjang','Karung']},
 light:{label:'Lampu jalan',size:[1.5,8,1.5],colors:['#755746','#476d68','#8f7f60'],variants:['Lentera','Tiang','Ganda']},
 fence:{label:'Pagar',size:[6,2.5,1],colors:['#ba8a5e','#d0bc9c','#7d9789'],variants:['Kayu','Bambu','Piket']},
 rock:{label:'Batu',size:[3.5,2.1,3],colors:['#91928a','#c0a68c','#606f79'],variants:['Bulat','Karang','Bertumpuk']},
 road:{label:'Jalan',size:[7,.03,12],colors:['#c99566','#b5a7a0','#aa916d'],variants:['Tanah','Batu','Setapak']},
 cart:{label:'Gerobak',size:[5,4.8,3],colors:['#d0a167','#7ca492','#c17d5e'],variants:['Atap','Terbuka','Kain']}
}
const sceneGrounds={grass:{label:'Rumput kampung',color:'#89ad54'},sand:{label:'Tanah kering',color:'#d4b28b'},paving:{label:'Halaman batu',color:'#b6b0a2'}}
const emptyScenery=()=>({ground:'grass',items:[]})
const sceneAsset=(type,variant=0,color=sceneTypes[type].colors[variant])=>({type,variant,color,x:0,z:0,yaw:0,scale:1})
function checkScenery(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['ground','items'].includes(k))||!Object.hasOwn(sceneGrounds,v.ground)||!Array.isArray(v.items)||v.items.length>60)throw Error('Set: pilih tanah yang dikenal dan maksimal 60 objek.')
 return {ground:v.ground,items:v.items.map((r,i)=>{
 if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!['type','variant','color','x','z','yaw','scale'].includes(k))||!Object.hasOwn(sceneTypes,r.type))throw Error('Objek '+(i+1)+' tidak dikenal.')
 const d={...sceneAsset(r.type,r.variant??0),...r}; if(!Number.isInteger(d.variant)||d.variant<0||d.variant>=sceneTypes[d.type].variants.length||!/^#[0-9a-f]{6}$/i.test(d.color))throw Error('Varian/warna objek '+(i+1)+' salah.')
 for(const [key,lo,hi] of [['x',-24,24],['z',-24,24],['yaw',-180,180],['scale',.5,1.5]])if(!Number.isFinite(d[key])||d[key]<lo||d[key]>hi)throw Error('Objek '+(i+1)+': '+key+' harus '+lo+'..'+hi)
 return d
 })}
}
function buildScenery({T,world,group,mesh,ball,shadow,terrainDetail=true}){
 const root=group(world),land=group(root),objects=group(root)
 const boxGeo=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,9),leaf=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,12),gable=new T.CylinderGeometry(1,1,1,3)
 const box=(g,c,x,y,z,w,h,d)=>{let m=mesh(g,boxGeo,c,x,y,z);m.scale.set(w,h,d);return m}
 const puff=(g,c,x,y,z,a,b,d,geo=sphere)=>ball(g,c,x,y,z,a,b,d,geo)
 const column=(g,c,x,y,z,r,h)=>{let m=mesh(g,cyl,c,x,y,z);m.scale.set(r,h,r);return m}
 const stick=(g,c,a,b,r)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);let m=column(g,c,0,0,0,r,d.length());m.position.copy(p).lerp(q,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 const dirt=box(land,new T.MeshStandardMaterial({color:0x89ad54,roughness:.9}),0,-.16,0,110,.30,110)
 const wood=0x855236,trim=0x68402e,glass=0x5998ab,cream=0xffe7bb,roof=0xb75238
 const triangle=new T.Shape();triangle.moveTo(-4.6,0);triangle.lineTo(4.6,0);triangle.lineTo(0,2.35);triangle.closePath();const gableGeo=new T.ExtrudeGeometry(triangle,{depth:7,bevelEnabled:false});
 const hill=group(land)
 for(let i=0;i<18;i++){const a=i*Math.PI/9;puff(hill,i%2?0x789a77:0x679080,Math.sin(a)*49,-1,Math.cos(a)*49,11,6+i%4*1.6,11,leaf)}
 // Measure the actual variant in local axes before instancing or adding shadows.
 const measures=new Map()
 function bounds(o){
  const key=o.type+':'+o.variant
  if(!measures.has(key))build(o,true)
  return measures.get(key)
 }
 function build(o,measureOnly=false,checkout=false,bay=false){
  const g=group(objects),c=o.color,v=o.variant,type=o.type
  const b=(col,x,y,z,w,h,d)=>box(g,col,x,y,z,w,h,d)
  const p=(col,x,y,z,w,h,d,geo)=>puff(g,col,x,y,z,w,h,d,geo)
  const post=(x,z,h,r=.17,col=wood)=>column(g,col,x,h/2,z,r,h)
  const beam=(col,a,b,r=.12)=>stick(g,col,a,b,r)
  const tile=(x,y,z)=>b(trim,x,y,z,.13,.13,.13)
  if(type==='house'){
   b(wood,0,.25,0,9.55,.5,7.4)
   b(c,0,4.1,0,9.2,7.7,7)
   // Real 6.5-unit door relative to 5.6-unit person; facade framed in timber.
   b(trim,0,3.28,3.53,2.9,6.55,.19);b(v===1?0x9a6639:0x76513b,0,3.21,3.67,2.48,6.2,.12)
   b(cream,0,4.7,3.76,1.82,1.9,.11);b(glass,0,4.7,3.84,1.58,1.65,.09)
   p(0xffcf6c,.81,2.86,3.86,.12,.12,.12)
   for(const s of [-1,1]){
    b(wood,s*3.35,4.4,3.58,2.1,2.4,.2);b(glass,s*3.35,4.4,3.7,1.8,2.04,.12)
    b(cream,s*3.35,4.4,3.8,.12,2.07,.12);b(cream,s*3.35,4.4,3.8,1.8,.13,.12)
    b(trim,s*3.35,3.12,3.8,2.3,.22,.5)
    b(trim,s*4.52,4.1,3.45,.22,7.7,.22)
    b(wood,s*4.62,4.6,0,.16,2.45,2.3);b(glass,s*4.73,4.6,0,.1,2.05,1.9)
    const r=b(v===0?roof:v===1?0x816143:0x758d86,s*2.57,9.22,0,6.25,.48,8.5);r.rotation.z=-s*.48
    for(let j=0;j<6;j++){const y=10.58-j*.48,x=s*(.35+j*.92);const rr=b(v===0?0x92402c:trim,x,y,0,.12,.16,8.7);rr.rotation.z=-s*.48}
   }
   mesh(g,gableGeo,c,0,7.91,-3.5)
   // Cover gable gap with beams, roof ridge and steps.
   b(trim,0,10.72,0,.4,.45,8.8);b(wood,0,7.91,0,10,.26,7.4)
   b(wood,0,.15,4.32,3.7,.3,1.45)
   if(v===1)for(let i=0;i<7;i++)b(0x936c4c,0,.85+i,3.51,9.2,.065,.035)
  }else if(type==='shop'){
   b(0x9d7a50,0,.17,0,8.8,.34,5.5);b(c,0,3.75,-2.63,8.55,7,.22)
   for(const x of [-4,4])for(const z of [-2.45,2.42])post(x,z,7.05,.16)
   b(trim,0,2.15,1.5,8,4.1,1.45);b(c,0,2.25,2.28,7.65,3.65,.2)
   b(wood,0,4.19,1.5,8.45,.32,2.0)
   for(let i=0;i<5;i++){b(cream,-3.1+i*1.5,4.55,1.5,.8,.55,.65);p([0xd37b33,0x568b4a,0xe0ab37][i%3],-3.1+i*1.5,4.9,1.5,.35,.32,.35)}
   for(const y of [2.35,4.25,5.9]){b(wood,0,y,-2.18,8,.18,.75);for(let i=0;i<7;i++)b([cream,0x7caa7a,0xcd8663][i%3],-3.4+i*1.1,y+.43,-2.12,.56,.67,.46)}
   for(let i=0;i<9;i++){const a=b(v===0?(i%2?cream:c):v===1?0xb39b60:roof,-4+i,7.35,0,1.02,.23,6.6);a.rotation.x=.12;b(i%2?cream:c,-4+i,6.92,3.17,1.01,.64,.13)}
   b(trim,0,7.85,2.26,5.2,.95,.3);b(cream,0,7.85,2.44,4.85,.67,.06)
   for(let i=0;i<5;i++)b(wood,-1.6+i*.8,7.85,2.49,.48,.09,.05)
  }else if(type==='tree'){
   if(v===2){beam(wood,[0,0,0],[.6,8.1,0],.43);for(let i=0;i<8;i++){let a=i*Math.PI/4;const m=p(c,.6+Math.sin(a)*1.8,8.4,Math.cos(a)*1.8,1.25,.32,3.2,leaf);m.rotation.y=a;m.rotation.x=.25}for(let i=0;i<3;i++)p(wood,.4+i*.3,7.9,.4,.36,.44,.36)}
   else if(v===1){post(0,0,8.5,.34);for(let i=0;i<4;i++){let m=mesh(g,cone,i%2?0x518252:c,0,3.75+i*1.65,0);m.scale.set(3.2-i*.55,3.8-i*.25,3.2-i*.55)}}
   else {post(0,0,7.4,.47);for(let i=0;i<5;i++){const a=i*1.256,x=Math.sin(a)*1.55,z=Math.cos(a)*1.55;beam(wood,[0,3.2,0],[x,6.7,z],.25);p(i%2?0x6fa34c:c,x,7.2+(i%2)*.55,z,2.2,2.0,2.1,leaf)}p(c,0,8.85,0,2.35,1.8,2.25,leaf)}
  }else if(type==='bush'){
   for(let i=0;i<6;i++){const a=i*1.25;p(i%2?c:0x78a44f,Math.sin(a)*.78,.75+(i%2)*.32,Math.cos(a)*.75,1.03,.97,1.01,leaf);if(v===1)p(i%2?0xffbf56:0xe78b9b,Math.sin(a)*1.2,1.55,Math.cos(a)*1.2,.19,.18,.19)}
  }else if(type==='table'){
   if(v===1){column(g,c,0,2.35,0,2.1,.3);post(0,0,2.3,.28);column(g,trim,0,.15,0,1.35,.3)}
   else{b(c,0,2.38,0,4.5,.28,3);for(const x of [-1.9,1.9])for(const z of [-1.17,1.17])post(x,z,2.3,.17);for(let i=0;i<4;i++)b(trim,0,2.54,-1.1+i*.75,4.45,.018,.035);if(v===2)for(const s of [-1,1]){b(c,0,1.32,s*2.1,4.45,.22,.7);for(const x of [-1.7,1.7])post(x,s*2.1,1.26,.15)}}
  }else if(type==='chair'){
   b(c,0,1.36,0,1.9,.24,1.9);for(const x of [-.75,.75])for(const z of [-.72,.72])post(x,z,1.25,.12)
   if(v!==1){for(const x of [-.78,.78])b(c,x,2.3,-.82,.2,2,.2);b(c,0,2.76,-.83,1.8,.66,.17);if(v===2)b(c,0,2.22,-.83,1.8,.4,.17)}
  }else if(type==='crate'){
   if(v===2){p(c,0,.87,0,.94,.88,.8);p(trim,0,1.74,0,.36,.17,.35)}
   else {b(c,0,.87,0,1.86,1.74,1.86);for(const s of [-1,1]){for(const y of [.2,1.57]){b(trim,0,y,s*.96,2,.19,.1);b(trim,s*.96,y,0,.1,.19,2)}for(const x of [-.85,.85])b(wood,x,.87,s*.96,.16,1.73,.12)}for(let i=0;i<4;i++)b(wood,0,.43+i*.3,.94,1.75,.055,.08)}
  }else if(type==='light'){
   post(0,0,6.9,.15,c);column(g,trim,0,.25,0,.55,.5)
   for(const s of (v===2?[-1,1]:[0])){beam(c,[0,6.6,0],[s*1.25,7.2,0],.12);b(trim,s*1.25,7.13,0,1.03,1.2,1.03);b(0xffd474,s*1.25,7.16,.54,.78,.85,.05);b(0xffd474,s*1.25,7.16,-.54,.78,.85,.05);let m=mesh(g,cone,c,s*1.25,7.95,0);m.scale.set(.86,.65,.86)}
  }else if(type==='fence'){
   for(let x=-2.75;x<=2.76;x+=1.1){b(c,x,1.18,0,.24,2.35,.23);if(v===2){let m=mesh(g,cone,c,x,2.47,0);m.scale.set(.19,.33,.19)}}
   for(const y of [.65,1.78])b(v===1?0xc1aa6d:wood,0,y,0,6,.17,.19)
  }else if(type==='rock'){
   for(let i=0;i<(v===2?4:3);i++){let m=p(i%2?c:0x928f86,(i-1)*.75,.65+i%2*.4,(i%2)*.52,1.05,1.1+i%2*.25,.95,leaf);m.rotation.set(i*.24,i*.72,.08*i)}
  }else if(type==='road'){
   b(c,0,.004,0,7,.025,12)
   if(v===1)for(let i=0;i<8;i++)for(let j=0;j<4;j++)b(i%2?0xaaa096:0xbab0a5,-2.55+j*1.7,.023,-5.25+i*1.5,1.61,.018,1.4)
   if(v===2)for(let i=0;i<8;i++)p(0xb49c80,Math.sin(i)*.7,.035,-5+i*1.4,1.8,.035,.54,leaf)
  }else if(type==='cart'){
   b(c,0,2.15,0,4.7,2.1,2.4);b(wood,0,3.25,0,4.8,.22,2.7)
   for(const x of [-1.65,1.65]){const m=column(g,trim,x,.83,1.32,.83,.18);m.rotation.x=Math.PI/2;p(wood,x,.83,1.45,.23,.23,.12);const n=column(g,trim,x,.83,-1.32,.83,.18);n.rotation.x=Math.PI/2}
   if(v!==1){for(const x of [-2,2])for(const z of [-1.05,1.05])beam(wood,[x,3.25,z],[x,4.65,z],.1);b(v===2?cream:c,0,4.73,0,5,.21,3.05)}
  }
  if(type==='jojoPlasticChair')makeJojoPlasticChair(T,g,c,v===2?5:v===1?6:1)
  else if(type==='jojoNoodleCartons'){
    for(let i=0;i<5;i++){
      const y=.16+i*.34;b(c,0,y,0,.86,.32,.53);b(0xd9bd8c,0,y+.161,0,.13,.02,.53);
      b(0xc04432,0,y+.085,.271,.78,.08,.012);b(0xf4e8c8,0,y-.01,.272,.64,.10,.012);
      b(0x446c34,-.424,y,-.12,.016,.12,.20);
    }
  }
  else if(type==='alienGalon')buildAlienGalon(T,g,c,v)
  else if(type==='portalDoor')buildPortalDoor({T,g,v,c,b,p,mesh})
  else if(type.startsWith('bakso'))buildBaksoProp(T,g,type,v,c)
  else if(sceneTypes[type].family==='warung')buildWarung({T,g,type,v,c,b,p,beam,column,mesh,scale:o.scale,checkout,bay})
  if(sceneTypes[type].family==='kota')buildKota({T,g,type,v,c,b,p,beam,column,mesh})
  if(sceneTypes[type].family==="mars")buildMarsProp({T,g,type,v,c,b,p,beam,column,cone,mesh})
  if(sceneTypes[type].family==="story")buildStoryProp({T,g,type,v,c,b,p,beam,column,cone,mesh})
  if(sceneTypes[type].family==="farm")buildFarmProp({T,g,type,v,c,b,p,beam,column,cone,mesh})
  if(sceneTypes[type].owner)buildSignature({g,type,v,c,b,p,beam,column,cone})
  const key=type+':'+v
  if(!measures.has(key)){
   g.updateMatrixWorld(true)
   const box=new T.Box3().setFromObject(g,true)
   const size=box.getSize(new T.Vector3()).toArray()
   size[1]=box.max.y
   measures.set(key,{size,center:box.getCenter(new T.Vector3())})
  }
  if(measureOnly){if(g.userData.baksoOwned){disposeBaksoProp(g);objects.remove(g);return}g.traverse(m=>{if(m.userData.portalOwnedTexture)m.userData.portalOwnedTexture.dispose();if(m.material?.isMeshBasicMaterial||m.isPoints){m.geometry.dispose();m.material.dispose()}});objects.remove(g);return}
  const d=measures.get(key).size
  if(!['kotaTrotoar','kotaJalan','kotaTiang','pelataran','penunggu','renceng','stoples','alienGalon','baksoBowl','baksoCoffee'].includes(type)&&type!=='road'&&type!=='storyRoom'&&type!=='storyLane'&&!['farmMeadow','farmPath','farmBed','farmPond'].includes(type)){
    const mark=shadow(g,0,0,d[0]*1.3,d[2]*1.25,.32)
    if(type==='ufo')g.userData.groundShadow=mark
  }
  // Merge solid meshes per geometry; transform is stored independently.
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert(),byGeo=new Map()
  if(type!=='alienGalon'&&!g.userData.baksoOwned)g.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial){if(!byGeo.has(m.geometry))byGeo.set(m.geometry,[]);byGeo.get(m.geometry).push(m)}})
  for(const [geo,list] of byGeo){const ins=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length);list.forEach((m,i)=>{ins.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));ins.setColorAt(i,m.material.color);m.removeFromParent()});g.add(ins)}
  return g
 }
 let active=[],marsTerrain=null
 function update(data,time=0,checkout=false,transfer=null){
  const sc=data||emptyScenery();dirt.material.color.set(sceneGrounds[sc.ground].color);hill.visible=sc.ground==='grass'
  if(sc.ground==='mars'&&terrainDetail&&typeof buildMarsTerrain==='function'&&!marsTerrain){marsTerrain=buildMarsTerrain(T);land.add(marsTerrain)}
  if(marsTerrain)marsTerrain.visible=sc.ground==='mars';dirt.visible=!marsTerrain||sc.ground!=='mars'
  // Retain unchanged object geometry while dragging, orbiting and playing.
  for(let i=0;i<Math.max(active.length,sc.items.length);i++){
   const o=sc.items[i],old=active[i]
   const bay=!!(transfer&&(transfer.source===i||transfer.target===i))
   const key=o&&[bay,o.type,o.variant,o.color,o.type==='stoples'?o.scale:'',o.type==='etalase'&&checkout].join('|')
   if(old&&old.key!==key){if(old.g.userData.baksoOwned)disposeBaksoProp(old.g);else if(old.g.userData.alienGalon)old.g.traverse(m=>{if(m.isMesh||m.isLine){m.geometry.dispose();m.material.dispose()}});else old.g.traverse(m=>{if(m.userData.portalOwnedTexture)m.userData.portalOwnedTexture.dispose();if(m.isPoints){m.geometry.dispose();m.material.dispose()}else if(m.isSprite)m.material.dispose();else if(m.isInstancedMesh){m.dispose();m.material.dispose()}else if(m.isMesh&&m.material.isMeshBasicMaterial){m.geometry.dispose();m.material.dispose()}});objects.remove(old.g);active[i]=undefined}
   if(!o)continue
   if(!active[i])active[i]={key,type:o.type,g:build(o,false,checkout,bay)}
   const g=active[i].g;g.position.set(o.x,0,o.z);g.rotation.y=o.yaw*Math.PI/180;g.scale.setScalar(o.scale)
   if(o.type==='portalDoor')updatePortalDoor(g,time)
   if(o.type==='alienGalon')updateAlienGalon(g,time)
   if(g.userData.baksoOwned)updateBaksoProp(g,time)
   if(o.type==='penunggu'){
    g.position.y=4.24+.25*Math.sin(time*2.59)
    g.position.x+=Math.sin(time*1.9)*.18
    g.rotation.z=.128*Math.sin(time*2)
   }
   if(o.type==='ufo'&&o.variant){
    const high=typeof shiftNames!=='undefined'&&Object.hasOwn(shiftNames,sc.ground)
    g.position.y=(high?8.31:0)+.22*o.scale*Math.sin(2.62*time)
    if(high&&!g.userData.halo){
      const haze=new T.Sprite(new T.SpriteMaterial({map:shopMap(T,'glow'),blending:T.AdditiveBlending,color:0x48fffa,depthWrite:false}))
      haze.position.set(0,-1.48,0)
      g.userData.halo=haze;g.add(haze)
    }
    if(g.userData.halo){
      g.userData.halo.visible=high
      g.userData.halo.scale.set(7,2.83+.56*Math.sin(time*4),1)
    }
    const mark=g.userData.groundShadow
    if(mark){mark.visible=!high;mark.position.y=.003-g.position.y/o.scale}
    g.rotation.y+=time*(o.variant===2?.69:.31)
   }
  }
  active.length=sc.items.length
 }
 return {root,update,bounds,qcObjects:()=>root.visible?active.map((a,i)=>a?{index:i,type:a.type,root:a.g}:null).filter(Boolean):[]}
}




