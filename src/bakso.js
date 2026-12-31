// JOJO MART: reusable Mang Ujang, Indonesian bakso cart and late-night seating set.
Object.assign(humanOptions.outfit,{baksoApron:'Celemek Mang Ujang'});
Object.assign(stylesPack,{
 narto:['Bang Narto','shortWork','workShirt','stache','#8a804e','#383e35',{hat:'none',skin:'#ce935f'},{height:100,build:114,head:104,eyeSize:105,shape:'square',brows:'thick',nose:'big',hairColor:'#2f2425'}],
 ujangBakso:['Mang Ujang','silverPart','baksoApron','goatee','#bf9258','#41535a',{hat:'none',skin:'#bb8054'},{height:102,build:91,head:103,eyeSize:97,shape:'long',brows:'flat',nose:'long',hairColor:'#403c3b'}]
});
shopStyles.narto=stylesPack.narto;shopStyles.ujangBakso=stylesPack.ujangBakso;
marsBodyPoses.sitStool='Duduk santai di bangku';
marsBodyValues.sitStool=[.035,0,.025,0,[-.60,1.55,.71],[.62,1.55,.71],-.72];
function dressBaksoHuman({T,ball,group,tube,styles,details,outfits}){
 const g=outfits.baksoApron,navy=0x334c56,stitch=0x899e96,cloth=0xb8bb98,off=0xe6dcc1;
 const poly=(color,pts,z)=>{let sh=new T.Shape();pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();let m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.95}));g.add(m);m.position.z=z;return m;};
 poly(navy,[[-.39,2.55],[.39,2.55],[.62,1.38],[-.62,1.38]],.615);
 for(let s of [-1,1])tube(g,navy,.075,[[s*.30,2.55,.63],[s*.39,2.73,.44],[s*.43,2.77,.06],[s*.38,2.55,-.45]]);
 poly(0x2c4149,[[-.47,1.88],[.47,1.88],[.43,1.52],[-.43,1.52]],.65);
 tube(g,stitch,.018,[[-.46,1.86,.669],[.0,1.86,.669],[.46,1.86,.669]]);
 tube(g,stitch,.016,[[0,1.86,.668],[0,1.69,.668],[0,1.53,.668]]);
 tube(g,navy,.068,[[-.66,1.73,.25],[-.70,1.73,-.27],[.70,1.73,-.27],[.66,1.73,.25]]);
 // Towel tossed over a shoulder, practical and readable from a distance.
 ball(g,off,-.47,2.71,-.005,.19,.13,.47).rotation.z=.20;
 poly(cloth,[[-.63,2.68],[-.33,2.71],[-.26,2.07],[-.56,2.00]],.58);
 for(let j=0;j<2;j++)tube(g,0x708f86,.016,[[-.60+j*.06,2.60,.595],[-.57+j*.06,2.34,.595],[-.53+j*.06,2.08,.595]]);
 ball(g,0x705743,.36,2.26,.645,.055,.07,.033);
}
Object.assign(sceneTypes,{
 baksoCart:{family:'warung',label:'Gerobak Bakso Ujang',size:[6.4,5.64,3.1],variants:['Buka / jualan','Tutup / istirahat'],colors:['#8aa69a','#8aa69a'],description:'Gerobak asli 3D, dua roda berjari-jari, kaca, mangkuk, bakso, panci, gagang dorong, lampu dan tulisan. Depan menghadap +Z, gagang di -X; varian 0 panci beruap, 1 tertutup.'},
 baksoStool:{family:'warung',label:'Bangku plastik Ujang',size:[1.33,1.10,1.33],variants:['Hijau','Merah','Biru'],colors:['#759b72','#b75b4f','#5d859d'],description:'Tinggi 1.10 unit; cocok dengan bodyPose sitStool pada skala karakter 100%.'},
 baksoTeaTable:{family:'warung',label:'Meja kopi rendah',size:[2.35,1.69,1.70],variants:['Kayu','Hijau'],colors:['#8d6d4e','#739082'],description:'Meja rendah dua teman; permukaan Y=1.65.'},
 baksoBowl:{family:'warung',label:'Mangkuk Bakso',size:[.98,.52,.98],variants:['Meja rendah','Etalase','Lantai'],colors:['#f1e1c8','#f1e1c8','#f1e1c8'],description:'Mangkuk bakso isi bakso, mie, sawi dan sendok. Varian 0 Y=1.65, 1 Y=3.02, 2 dasar 0.'},
 baksoCoffee:{family:'warung',label:'Gelas kopi',size:[.57,.67,.57],variants:['Meja rendah','Etalase','Lantai'],colors:['#e7dfcf','#e7dfcf','#e7dfcf'],description:'Gelas kopi hitam berisi pada Y yang sama dengan mangkuk.'}
});
const baksoMaps=new Map();
function baksoSignTex(T,id){
 if(baksoMaps.has(id))return baksoMaps.get(id);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const c=cv.getContext('2d');
 if(id==='sign'){c.fillStyle='#f4dcab';c.fillRect(0,0,1024,256);c.fillStyle='#354f44';c.fillRect(12,12,1000,232);c.fillStyle='#f1e4bd';c.fillRect(23,23,978,210);c.fillStyle='#9d473c';c.font='900 105px Arial Black,Arial';c.textAlign='center';c.fillText('BAKSO',512,125);c.fillStyle='#2e514b';c.font='bold 63px Arial';c.fillText('MANG UJANG',512,203);}
 else if(id==='menu'){c.fillStyle='#e9d9af';c.fillRect(0,0,1024,256);c.fillStyle='#2d4038';c.font='bold 45px Arial';c.textAlign='center';c.fillText('BAKSO URAT  •  BAKSO HALUS',512,90);c.fillText('MIE  /  BIHUN  /  ES TEH',512,157);c.fillStyle='#aa4f3c';c.font='bold 42px Arial';c.fillText('HANGAT DAN SEGAR',512,222);}
 else {c.clearRect(0,0,1024,256);const g=c.createRadialGradient(512,128,3,512,128,126);g.addColorStop(0,'rgba(240,242,231,.69)');g.addColorStop(.38,'rgba(230,233,226,.35)');g.addColorStop(1,'rgba(219,225,225,0)');c.save();c.translate(512,128);c.scale(3.5,1);c.translate(-512,-128);c.fillStyle=g;c.fillRect(386,0,252,256);c.restore();}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;baksoMaps.set(id,tex);return tex;
}
function buildBaksoProp(T,g,type,v,c){
 g.userData.baksoOwned=true;
 const S=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.80,...opts}),B=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const wood=S(0x79503a),frame=S(0x3f574e),cream=S(0xe9d5ae),paint=S(c),black=S(0x303137),chrome=S(0xb8bfc0,{metalness:.58,roughness:.43}),steel=S(0x7e9296,{metalness:.45,roughness:.44}),glass=S(0xa6d6d5,{transparent:true,opacity:.16,depthWrite:false,roughness:.19}),meat=S(0xb69975),broth=S(0xaa7440),greens=S(0x5c943f),noodle=S(0xe5c57b),ceramic=S(0xf0dfbf),coffee=S(0x4c291d),red=S(0x9e3e31);
 const mesh=(geo,mat,x=0,y=0,z=0)=>{let m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
 const box=(m,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const cyl=(m,x,y,z,rt,rb,h,n=18)=>mesh(new T.CylinderGeometry(rt,rb,h,n),m,x,y,z);
 const ball=(m,x,y,z,a,b,d)=>{let o=mesh(new T.SphereGeometry(1,12,8),m,x,y,z);o.scale.set(a,b,d);return o};
 const stick=(m,a,b,r=.055)=>{let p=V(...a),q=V(...b),d=q.clone().sub(p);let o=cyl(m,0,0,0,r,r,d.length(),8);o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
 const tor=(m,x,y,z,R,r)=>mesh(new T.TorusGeometry(R,r,8,32),m,x,y,z);
 const lathe=(m,profile,x,y,z)=>mesh(new T.LatheGeometry(profile.map(i=>new T.Vector2(...i)),32),m,x,y,z);
 const sign=(id,x,y,z,w,h)=>mesh(new T.PlaneGeometry(w,h),B(0xffffff,{map:baksoSignTex(T,id)}),x,y,z);
 function bowl(x,y,z,filled=true){
  lathe(ceramic,[[.04,0],[.21,0],[.23,.04],[.31,.07],[.45,.29],[.44,.34],[.40,.35],[.36,.28],[.23,.10],[.04,.10]],x,y,z);
  let edge=tor(frame,x,y+.29,z,.438,.023);edge.rotation.x=Math.PI/2;
  if(!filled)return;
  cyl(broth,x,y+.232,z,.375,.33,.025,24);
  for(let j=0;j<5;j++){const a=j*2.399;ball(meat,x+Math.cos(a)*.21,y+.26+(j%2)*.035,z+Math.sin(a)*.21,.111,.102,.105);}
  for(let j=0;j<5;j++){let a=j*.79;let o=tor(noodle,x+.15*Math.cos(a),y+.256,z+.15*Math.sin(a),.092,.014);o.rotation.x=Math.PI/2;}
  for(let j=0;j<6;j++)ball(greens,x+.30*Math.cos(j*1.8),y+.26,z+.30*Math.sin(j*1.8),.055,.025,.036);
  stick(chrome,[x+.16,y+.23,z+.1],[x+.52,y+.50,z+.24],.027);ball(chrome,x+.18,y+.245,z+.10,.083,.028,.11);
 }
 function cup(x,y,z){lathe(ceramic,[[.02,0],[.20,0],[.23,.03],[.265,.55],[.255,.59],[.23,.59],[.225,.53],[.19,.05],[.02,.05]],x,y,z);cyl(coffee,x,y+.50,z,.235,.23,.023,24);let handle=tor(ceramic,x+.285,y+.30,z,.135,.038);handle.rotation.y=0;}
 if(type==='baksoStool'){
  box(paint,0,1.015,0,1.32,.17,1.32);
  for(let a of [-1,1])for(let b of [-1,1]){stick(paint,[a*.52,1.0,b*.52],[a*.63,.05,b*.63],.11);box(black,a*.63,.035,b*.63,.23,.07,.24);}
  for(let s of [-1,1]){stick(frame,[-.57,.40,s*.57],[.57,.40,s*.57],.041);stick(frame,[s*.57,.40,-.57],[s*.57,.40,.57],.041);}
 }else if(type==='baksoTeaTable'){
  box(paint,0,1.55,0,2.35,.20,1.72);for(let s of [-1,1])for(let z of [-.65,.65]){stick(wood,[s*.93,1.45,z],[s*1.04,.05,z],.102);box(frame,s*1.04,.04,z,.20,.08,.20);}
  for(let s of [-1,1])box(wood,0,1.18,s*.60,1.97,.13,.12);
 }else if(type==='baksoBowl'){bowl(0,v===0?1.65:v===1?3.02:0,0)}
 else if(type==='baksoCoffee'){cup(0,v===0?1.65:v===1?3.02:0,0)}
 else if(type==='baksoCart'){
  // Low varnished cabinet, painted fascia, stainless prep surface.
  box(wood,0,1.87,0,4.92,2.17,2.12);box(paint,0,1.78,1.10,4.71,1.91,.11);
  box(paint,0,1.78,-1.10,4.71,1.91,.13);box(frame,0,.93,0,5.08,.21,2.21);
  box(cream,0,2.87,0,5.13,.21,2.29);box(chrome,0,3.00,0,5.03,.09,2.19);
  for(let x of [-2.36,2.36])for(let z of [-1.12,1.12])box(frame,x,1.88,z,.15,2.1,.15);
  for(let x of [-1.75,0,1.75])box(frame,x,1.27,1.165,.045,.84,.046);
  sign('menu',0,2.11,1.177,3.99,1.03);
  box(cream,0,1.43,1.175,4.68,.075,.04);
  // Large spoke wheels and one supporting leg. Two independent tires share a central axle.
  stick(steel,[.30,.84,-1.39],[.30,.84,1.39],.082);
  for(let s of [-1,1]){
    let z=s*1.24;tor(black,.30,.84,z,.73,.115);tor(chrome,.30,.84,z,.61,.045);cyl(steel,.30,.84,z,.123,.123,.20).rotation.x=Math.PI/2;
    for(let k=0;k<12;k++){let a=k*Math.PI/6;stick(chrome,[.30,.84,z],[.30+.60*Math.cos(a),.84+.60*Math.sin(a),z],.022)}
    stick(frame,[2.12,.97,s*.90],[2.12,.10,s*.90],.075);
    stick(wood,[-2.42,2.86,s*.83],[-3.16,2.75,s*.83],.09);cyl(black,-3.16,2.79,s*.83,.135,.135,.30).rotation.z=Math.PI/2;
  }
  // Glass display compartment (left), serving counter (right).
  for(let x of [-2.36,.86])for(let z of [-.96,.96])box(frame,x,4.12,z,.12,2.17,.12);
  for(let y of [3.12,4.00,5.13]){
   box(frame,-.75,y,.98,3.22,.10,.11);box(frame,-.75,y,-.98,3.22,.10,.11);
  }
  box(cream,-.75,3.94,0,3.04,.11,1.89);
  // Tray of meatballs, noodles and greens, stacked bowls on the shelf.
  for(let x of [-1.93,-1.03,-.14]){
   box(chrome,x,3.17,.32,.78,.13,1.18);
   for(let j=0;j<8;j++)ball(x<-.6?meat:x<0?noodle:greens,x+(j%3-1)*.19,3.28+.035*Math.floor(j/3),.02+Math.floor(j/3)*.29,.104,.091,.10);
  }
  for(let i=0;i<5;i++)bowl(-1.78,4.05+i*.065,-.31,false);
  for(let i=0;i<4;i++)bowl(-.62,4.05+i*.065,-.31,false);
  for(let x of [.15,.56]){cyl(x===.15?red:greens,x,4.25,.52,.13,.15,.39);cyl(cream,x,4.49,.52,.072,.12,.12);}
  // Glass has its own material, never merged into opaque geometry.
  if(v===0){
   box(glass,-.75,4.07,1.002,3.08,1.94,.045);box(glass,-.75,4.07,-1.002,3.08,1.94,.045);
   box(glass,-2.35,4.07,0,.045,1.94,1.91);box(glass,.86,4.07,0,.045,1.94,1.91);
   const highlight=B(0xe4f5ea,{transparent:true,opacity:.24,depthWrite:false});
   for(let i=0;i<3;i++){let m=box(highlight,-1.78+i*.84,4.20,1.033,.044,1.75,.009);m.rotation.z=-.19}
  }else{box(paint,-.75,4.08,1.013,3.12,1.94,.08);box(paint,-.75,4.08,-1.01,3.12,1.94,.08);sign('sign',-.75,4.08,1.066,2.95,.73);}
  // Soup pot with rolled rim, lid or steaming broth; ladle, sauce bottles and chopsticks.
  const x=1.57,z=.11;
  lathe(chrome,[[.02,0],[.59,0],[.64,.10],[.67,.69],[.70,.76],[.69,.82],[.62,.82],[.60,.73],[.57,.11],[.02,.10]],x,3.035,z);
  let lip=tor(chrome,x,3.84,z,.65,.048);lip.rotation.x=Math.PI/2;
  for(let s of [-1,1]){let o=tor(steel,x+s*.70,3.55,z,.155,.045);o.rotation.y=Math.PI/2;}
  if(v===1){cyl(chrome,x,3.86,z,.69,.69,.085,28);cyl(black,x,3.95,z,.09,.11,.12);}
  else{
   cyl(broth,x,3.65,z,.59,.56,.05,28);
   for(let j=0;j<9;j++){let a=j*2.399;ball(meat,x+Math.cos(a)*(.14+j%3*.12),3.69,z+Math.sin(a)*(.14+j%3*.12),.10,.10,.10)}
   stick(chrome,[x-.20,3.67,z+.03],[x+.46,4.54,z-.25],.045);ball(chrome,x-.17,3.70,z+.03,.20,.075,.17);
   const steam=[];for(let j=0;j<7;j++){let mat=new T.SpriteMaterial({map:baksoSignTex(T,'steam'),color:0xf0ede1,transparent:true,opacity:.32,depthWrite:false});let a=new T.Sprite(mat);g.add(a);steam.push(a);}
   g.userData.baksoSteam=steam;
  }
  for(let j=0;j<5;j++)stick(wood,[1.95,3.14,-.74+j*.06],[2.11,3.68,-.75+j*.06],.021);
  // Roof canopy and hand-painted header; scalloped rain cover.
  for(let x of [-2.39,2.39])for(let z of [-1.02,1.02])box(frame,x,4.20,z,.11,2.28,.11);
  for(let j=0;j<11;j++){const o=box(j%2?cream:paint,-2.56+j*.512,5.51,0,.52,.12,2.70);o.rotation.x=.072;box(j%2?cream:paint,-2.56+j*.512,5.36,1.37,.52,.23,.10)}
  box(frame,0,4.99,1.25,4.89,.67,.12);sign('sign',0,4.99,1.32,4.77,.63);
  box(B(0xffdf8c),0,5.23,.67,2.82,.09,.18);if(v===0){const lamp=new T.PointLight(0xffd197,1.35,7,1.6);lamp.position.set(.1,5.17,1.30);g.add(lamp);}
 }
 updateBaksoProp(g,0);
}
function updateBaksoProp(g,t){
 if(!g.userData.baksoSteam)return;
 for(let j=0;j<g.userData.baksoSteam.length;j++){let a=g.userData.baksoSteam[j],u=(t*.27+j/7)%1;
  a.position.set(1.57+.22*Math.sin(t*1.3+j)+u*.22,3.83+u*1.42,.11+.19*Math.sin(j*1.5+t*.9));a.scale.set(.48+u*.78,.20+u*.42,1);a.material.opacity=.31*Math.sin(Math.PI*u);}
}
function baksoNightSet(ground='warungMalam'){
 const sc=warungSet(ground);sc.items=sc.items.filter(o=>!['ufo','penunggu'].includes(o.type));
 for(const o of sc.items){if(o.type==='scooter'){o.x=-14.0;o.z=1.6}if(o.type==='light'&&o.x<0){o.x=-13.4;o.z=3.0}}
 const add=(type,v,x,z,yaw=0,scale=1)=>sc.items.push({...sceneAsset(type,v),x,z,yaw,scale});
 add('baksoCart',0,-9.45,2.10,9);
 add('baksoStool',0,-5.85,3.03,26);
 add('baksoStool',1,-2.90,3.03,-26);
 add('baksoTeaTable',0,-4.38,4.35,0);
 add('baksoCoffee',0,-4.93,4.32,15);
 add('baksoCoffee',0,-3.82,4.32,-12);
 add('baksoBowl',0,-4.38,4.69,0,1);
 return sc;
}
function baksoNightClip(ground='warungMalam'){
 const n=stylePreset('narto'),u=stylePreset('ujangBakso');
 n.action='idle';u.action='idle';
 n.rig={...n.rig,x:-2.90,z:3.03,yaw:-28,bodyPose:'sitStool',emotion:'neutral',look:'left'};
 u.rig={...u.rig,x:-5.85,z:3.03,yaw:28,bodyPose:'sitStool',emotion:'joy',emotionStrength:.4,look:'right'};
 return {...defaultClip(),set:'customworld',scenery:baksoNightSet(ground),cam:'custom',extras:[n,u],speaker:'none',duration:6,pov:'twoShot',angle:0,pitch:8,zoom:.82,lift:-.15,captions:false};
}
shopShots.bakso='Tengah malam / Mang Ujang';

function disposeBaksoProp(g){const geos=new Set(),mats=new Set();g.traverse(m=>{if(m.isMesh&&m.geometry)geos.add(m.geometry);if(m.isMesh||m.isSprite){if(Array.isArray(m.material))m.material.forEach(a=>mats.add(a));else if(m.material)mats.add(m.material)}});geos.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());}

