// FIRST COLONY / Story scenery. Original 3D models; contact plane y=0.
// Houses, furniture and spacecraft share 3.3 units/metre with the rest of Studio.
const storyTypes={
 storyRoom:{label:'Ruang rumah Jaka',size:[20,9,17],variants:['Sore','Siang','Malam'],colors:['#a6a38d','#c3bda1','#817e74']},
 storySofa:{label:'Sofa lama',size:[6.8,3.4,3.2],variants:['Hijau pudar','Kain cokelat','Bangku kayu'],colors:['#818975','#9e8168','#ad845f']},
 storyTable:{label:'Meja keluarga',size:[5.8,2.6,3],variants:['Makan sederhana','Tagihan & receh','Berkas warisan'],colors:['#89624a','#89624a','#89624a']},
 storyCupboard:{label:'Lemari & TV',size:[4.8,5.8,2.1],variants:['TV tabung','Lemari buku','Lemari tua'],colors:['#8e694c','#977a58','#83634d']},
 storyFan:{label:'Kipas & lampu',size:[2.3,6.0,2.3],variants:['Kipas meja','Kipas lantai','Lampu berdiri'],colors:['#b5b5a4','#889b94','#b29b79']},
 storyKitchen:{label:'Sudut dapur',size:[6.5,4,2.8],variants:['Dapur gas','Rak makan','Bak cuci'],colors:['#9b836a','#ac926e','#7a8982']},
 storyHouse:{label:'Rumah sederhana',size:[11,10,12],variants:['Plester usang','Atap seng','Rumah petak'],colors:['#a7aa91','#c6b296','#9caeab']},
 storyLane:{label:'Jalan kampung',size:[7,.05,30],variants:['Jalan tanah','Setapak','Halaman'],colors:['#ad946d','#b6a17d','#a5a07c']},
 storyShuttle:{label:'Pesawat koloni',size:[12,11,18],variants:['Landing','Supplies','Crew'],colors:['#d88f56','#9ab3b9','#76b3b0']}
}
for(const [id,d] of Object.entries(storyTypes))sceneTypes[id]={...d,family:'story'}
sceneGrounds.storyRoom={label:'Lantai rumah Jaka',color:'#a6a49a'}
sceneGrounds.storyYard={label:'Halaman kampung',color:'#87966a'}
function storySet(which='interior',variant=0){
 const item=(type,v,x,z,yaw=0,scale=1)=>({...sceneAsset(type,v),x,z,yaw,scale})
 if(which==='arrival')return checkScenery({ground:'mars',items:[item('storyShuttle',0,-10,-7,-15),item('marsCabin',0,13,-8),item('marsSolar',2,16,-20,.0,.75),item('marsLife',0,20,-6,0,.7),item('marsCargo',0,7,1,0,.7)]})
 if(which==='exterior')return checkScenery({ground:'storyYard',items:[item('storyLane',2,0,-5),item('storyHouse',variant,0,-7),item('storyLane',0,0,12.8,90,1.12),item('storyLane',1,0,5.0),item('fence',0,-8,1,90),item('tree',0,-12,-7,0,.9),item('bush',0,7,-4,0,.8),item('cart',1,13,3,0,.9),item('house',1,-17,-13,0,.85),item('house',2,17,-12,-10,.85),item('tree',2,19,-4,0,.87),item('bush',0,-10,4,0,1.1),item('bush',1,10,6,0,.9)]})
 return checkScenery({ground:'storyRoom',items:[
  item('storyRoom',variant,0,0),item('storySofa',0,-5,-4),item('storyTable',1,0,2),item('storyCupboard',0,.65,-6.7),
  item('storyFan',1,-8.1,.7),item('storyKitchen',0,8.1,.1,90,.9)
 ]})
}
function buildStoryProp({T,g,type,v,c,b,p,beam,column,cone,mesh}){
 const wood=0x73503d, dark=0x4a3f37, ivory=0xe7d9ba, floor=0xb5aa91, teal=0x6d8580, steel=0x777972, paper=0xded7bc, rust=0xa16e54;
 const disk=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h);
 const window=(x,y,z,w,h)=>{
   b(wood,x,y,z,w+.35,h+.32,.22);b(0x617478,x,y,z+.15,w,h,.12);
   b(0xb7c2aa,x,y,z+.23,w*.90,h*.87,.05);
   for(const s of [-1,1]){b(wood,x+s*w*.24,y,z+.28,.12,h,.13);b(0x828d80,x+s*w*.31,y+.12,z+.32,w*.31,.18,.04)}
   b(wood,x,y,z+.27,w,.12,.14);b(wood,x,y-h*.5,z+.35,w+.47,.18,.56);
 };
 const chairLegs=(x,z,w,d,h)=>{for(const a of [-1,1])for(const s of [-1,1])b(wood,x+a*w*.40,h*.5,z+s*d*.38,.20,h,.20)};
 const frame=(x,y,z,w,h)=>{b(wood,x,y,z,w,h,.18);b(ivory,x,y,z+.11,w-.25,h-.25,.05);b(0x779185,x,y,z+.15,w-.5,h-.5,.055);for(const s of [-1,1])p(0xc7a581,x+s*w*.19,y,z+.19,w*.12,h*.25,.035)};
 const cup=(x,y,z,col=ivory)=>{disk(col,x,y+.19,z,.24,.38);disk(dark,x,y+.39,z,.18,.018);p(col,x+.25,y+.19,z,.13,.12,.08)};
 if(type==='storyRoom'){
  // Floor top exactly at y=0. Open front and ceiling for shot reverse shots.
  b(0x837967,0,-.21,0,20,.38,17);b(floor,0,-.025,0,19.7,.05,16.7);
  // Worn tenement ceramic floor. Slightly varied tiles with fine grout.
  for(let ix=0;ix<10;ix++)for(let iz=0;iz<8;iz++){const t=(Math.imul(ix+5,37)+Math.imul(iz+9,17))%7;const cols=[0xb9b19f,0xb3aa99,0xbdb4a1,0xb8ac9b,0xb2a998,0xc0b5a3,0xb6ab97];b(cols[t],-8.85+ix*1.96,-.012,-7.28+iz*2.08,1.93,.022,2.05)}
  // Back wall split into plaster bands with dark skirting. Side walls do not block front camera.
  b(c,0,4.55,-8.2,20,9.1,.43);
  b(0x8c917e,0,1.40,-7.96,19.6,2.75,.04);b(wood,0,.17,-7.81,19.7,.28,.12);
  b(c,-9.78,4.55,-2.75,.42,9.1,10.9);b(c,9.78,4.55,-4.1,.42,9.1,8.1);
  for(const s of [-1,1]){b(0x828979,s*9.52,1.35,-4.0,.05,2.7,7.8);b(wood,s*9.43,.18,-4.0,.12,.28,7.8)}
  // Door frame on right; rear window and cloth curtains left.
  b(wood,5.55,3.34,-7.82,3.95,6.67,.23);b(0x947053,5.55,3.24,-7.66,3.49,6.15,.16);
  for(let i=0;i<3;i++)b(0x856348,5.55,1.35+i*1.70,-7.55,3.13,1.47,.07);
  p(steel,6.79,2.71,-7.41,.12,.125,.11);window(-4.2,5.25,-7.78,5.03,3.6);
  for(const s of [-1,1]){
   const xc=-4.2+s*2.05;for(let j=0;j<5;j++)b(0xb09a71,xc+s*j*.18,5.15,-7.30,.19,4.05,.34);
   b(wood,xc,7.29,-7.32,1.16,.15,.24)
  }
  frame(.78,6.36,-7.71,2.40,1.75);
  // Bare light fixture, cable and a few small plaster imperfections, not a glossy showroom.
  beam(dark,[.8,8.96,-7.58],[.8,7.82,-6.95],.035);
  disk(0x877b62,.8,7.83,-6.95,.46,.19);p(v===2?0xffe6a2:0xe8d9b0,.8,7.59,-6.95,.24,.25,.24);
  for(const [x,y,w,h]of [[-8.3,.73,1.1,.38],[-1.3,.88,1.6,.25],[2.7,2.12,.83,.19],[8.6,1.16,.85,.33],[-6.9,3.54,.48,.26]])b(0x99927f,x,y,-7.89,w,h,.013)
  // Gray utility outlet, wall calendar, woven mat; touches of daily life.
  b(ivory,2.3,1.4,-7.75,.62,.36,.10);for(const s of [-1,1])b(dark,2.3+s*.1,1.40,-7.69,.065,.11,.03);
  b(paper,2.9,5.60,-7.70,.94,1.34,.07);b(rust,2.9,6.16,-7.64,.94,.22,.03);
  for(let j=0;j<4;j++)b(0x9f9d90,2.9,5.86-j*.21,-7.64,.68,.033,.03);
  b(0x8d7865,-.4,.005,5,5.6,.018,2.9);for(let j=0;j<9;j++)b(0xab9476,-.4,.019,3.76+j*.31,5.4,.012,.08);
 }else if(type==='storySofa'){
  b(wood,0,.64,0,6.4,1.13,2.89);for(const s of [-1,1])for(const z of [-1,1])b(dark,s*2.7,.22,z*1.12,.32,.42,.32);
  if(v===2){b(c,0,1.42,0,6.6,.37,2.91);b(c,0,2.64,-1.30,6.6,1.9,.3)}
  else{
   p(c,0,2.63,-1.01,3.1,1.08,.66);for(const s of [-1,1]){p(c,s*1.53,1.51,.23,1.48,.37,1.10);p(c,s*2.98,1.82,.01,.40,.55,1.34);p(s<0?0xa79b81:0x9d8067,s*2.02,2.17,-.69,.57,.53,.22).rotation.z=s*.21}
   b(0xb19b81,-1.12,1.87,.72,.74,.085,.9)
  }
 }else if(type==='storyTable'){
  chairLegs(0,0,5.4,2.7,1.91);b(wood,0,1.78,0,5.56,.25,2.76);b(c,0,2.09,0,5.8,.34,3);b(0xa07858,-.2,2.27,0,5.25,.025,.037);
  if(v===0){for(const x of [-1.3,1.3]){disk(ivory,x,2.30,0,.67,.10);disk(0xa89a77,x,2.39,0,.41,.10);cup(x,2.28,-.91)}}
  else if(v===1){b(paper,-.71,2.30,.17,1.24,.034,.92).rotation.y=.14;b(paper,-.58,2.34,.28,1.14,.034,.82).rotation.y=-.12;for(let j=0;j<4;j++)b(0xa7a191,-.58,2.37,.03+j*.15,.71,.018,.028);for(let i=0;i<6;i++)disk(0xc6a16f,1.03+(i%3)*.29,2.34,-.19+Math.floor(i/3)*.30,.12,.038);cup(1.93,2.27,-.71,ivory)}
  else {b(0x9c7851,0,2.31,0,2.36,.07,1.56);b(ivory,0,2.37,0,2.02,.035,1.36);b(rust,0,2.405,-.46,1.5,.022,.2);for(let j=0;j<4;j++)b(0x979386,0,2.41,-.18+j*.19,1.56,.018,.028);disk(0xb69c71,.64,2.43,.43,.19,.025)}
 }else if(type==='storyCupboard'){
  b(c,0,1.57,0,4.65,2.82,1.8);b(wood,0,3.06,0,4.85,.22,2.03);
  for(const s of [-1,1]){b(0xa5815b,s*1.16,1.63,.94,2.14,2.31,.15);b(wood,s*.35,1.56,1.07,.16,.34,.1)}
  if(v===0){b(dark,0,4.29,-.06,3.45,2.37,1.62);p(0x657278,-.20,4.25,.80,1.31,.88,.12);b(steel,1.44,4.41,.83,.43,1.35,.13);p(0xada899,1.43,4.64,.96,.12,.12,.05);beam(steel,[-.16,5.50,-.34],[-.95,6.20,-.35],.045);beam(steel,[.12,5.50,-.34],[.65,6.2,-.35],.045)}
  else if(v===1){b(c,0,4.45,-.3,4.65,2.55,1.21);for(let i=0;i<8;i++)b([teal,ivory,rust,wood][i%4],-1.67+i*.46,4.22,-.06,.33,1.65,.58)}
  else {b(c,0,4.52,0,4.65,2.8,1.78);for(const s of [-1,1]){b(wood,s*1.17,4.54,.94,2.15,2.53,.16);b(steel,s*.28,4.15,1.04,.16,.41,.11)}}
 }else if(type==='storyFan'){
  const ht=v===0?3.3:5.2;
  disk(steel,0,.16,0,.94,.30);disk(c,0,ht*.5,0,.13,ht);if(v===2){disk(steel,0,ht,0,.30,.18);const shade=mesh(g,cone,c,0,ht+.38,0);shade.scale.set(.87,.86,.87);p(0xffe1a2,0,ht-.04,0,.26,.29,.26)}
  else {p(c,0,ht,0,.68,.68,.44);p(steel,0,ht,.37,.93,.93,.14);p(dark,0,ht,.50,.12,.12,.12);for(let i=0;i<3;i++){const a=i*2*Math.PI/3;const blade=p(teal,Math.cos(a)*.41,ht+Math.sin(a)*.41,.52,.38,.14,.055);blade.rotation.z=a+.5}for(let i=0;i<12;i++){let a=i*Math.PI/6;beam(steel,[0,ht,.61],[.91*Math.cos(a),ht+.91*Math.sin(a),.55],.021)}}
 }else if(type==='storyKitchen'){
  b(c,0,1.22,0,6.5,2.34,2.55);b(wood,0,2.51,0,6.63,.26,2.72);for(const x of [-2.08,0,2.08]){b(0x8f765c,x,1.2,1.32,1.83,2.02,.15);b(steel,x+.62,1.52,1.43,.13,.29,.12)}
  if(v===0){b(dark,-.65,2.78,0,3.0,.27,1.9);for(const x of [-1.43,.13]){disk(steel,x,2.95,0,.45,.12);disk(dark,x,3.01,0,.29,.08)}disk(steel,-1.43,3.19,0,.61,.42);disk(steel,-1.43,3.42,0,.65,.10);p(dark,-1.43,3.52,0,.16,.11,.16);disk(teal,2.25,3.03,-.35,.38,.62)}
  else if(v===1){for(let i=0;i<5;i++)disk(ivory,-2+i,2.72,0,.57,.16)}
  else{b(steel,-.65,2.67,0,2.25,.2,1.77);b(dark,-.65,2.79,0,1.88,.08,1.4);beam(steel,[-.65,2.8,-.7],[-.65,3.76,-.7],.085);beam(steel,[-.65,3.76,-.7],[-.65,3.76,-.12],.085)}
 }else if(type==='storyHouse'){
  b(0xb7a68b,0,.13,0,11,.26,12);b(c,0,3.70,-.8,10.4,7.2,10.4);
  b(wood,0,3.23,4.48,3.3,6.46,.18);b(0x88694e,0,3.15,4.62,2.95,6.05,.15);p(dark,1.03,2.68,4.76,.14,.14,.11);
  for(const s of [-1,1]){window(s*3.40,4.55,4.57,2.0,2.26);b(0x858779,s*5.1,1.28,0,.08,2.4,10.45);}
  for(const s of [-1,1]){const roof=b(v===1?steel:0x8f634a,s*2.76,8.23,-.8,6.35,.31,11.45);roof.rotation.z=-s*.34;for(let i=0;i<7;i++){const r=b(v===1?0x868983:0x9a7356,s*(.37+i*.81),9.12-i*.29,-.8,.11,.13,11.6);r.rotation.z=-s*.34}}
  b(dark,0,9.15,-.8,.29,.28,11.7);b(0xa89b87,0,.24,5.8,9,.47,2.1);b(wood,-4.23,3.46,5.82,.20,6.48,.20);b(wood,4.23,3.46,5.82,.20,6.48,.20);
  const canopy=b(0x928a7a,0,6.56,5.35,9.6,.19,2.74);canopy.rotation.x=.13;
  b(0x867c68,-3.1,.78,5.46,2.4,.25,.92);for(const s of [-1,1])b(wood,-3.1+s*.91,.40,5.46,.16,.80,.17)
 }else if(type==='storyLane'){
  const w=v===0?6.1:v===1?2.9:13.4,d=v===0?30:v===1?11.5:16;
  const shape=new T.Shape();let points=[];
  for(let i=0;i<=12;i++){let z=-d/2+i*d/12;points.push([-w/2+.38*Math.sin(i*1.8)+.19*Math.cos(i*2.9),z])}
  for(let i=12;i>=0;i--){let z=-d/2+i*d/12;points.push([w/2+.33*Math.cos(i*1.7)+.16*Math.sin(i*2.4),z])}
  shape.moveTo(...points[0]);for(const t of points.slice(1))shape.lineTo(...t);shape.closePath();
  const geo=new T.ShapeGeometry(shape),surface=mesh(g,geo,c,0,.006,0);surface.rotation.x=-Math.PI/2;
  for(let i=0;i<40;i++){const a=(i*47%101)/101,z=(i*23%107)/107;let x=(a-.5)*w*.77;
    p(i%3?0xb5a27f:0x9b8c69,x,.013,(z-.5)*d*.91,.13+.25*(i%4)/4,.008,.26+(i%5)*.08)
  }
  if(v===0)for(const side of [-1,1])for(let j=0;j<12;j++){let z=-d*.45+j*d*.075;p(0xb8a883,side*1.55+.13*Math.sin(j),.015,z,.42,.009,1.18)}
 }else if(type==='storyShuttle'){
  // Civilian passenger transport, with hatch and a continuous deployed access ramp.
  p(0xddd8c8,0,6.12,-1.0,4.5,3.8,6.7);p(c,0,4.37,-.85,4.51,1.45,6.5);
  p(0x355967,0,7.21,3.8,2.70,1.48,2.28);p(0x81b8c3,-.66,7.66,4.89,.55,.30,.57);
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){const z=-3.4+i*1.65;const xx=side*(4.47-.045*(z+1)**2);p(0x41616a,xx,6.38,z,.28,.62,.73)}
   p(0x857e73,side*4.0,4.05,-1.0,1.30,.68,4.1);
   for(const z of [-4.8,3.8]){beam(steel,[side*3.5,4.0,z],[side*4.55,.57,z],.23);b(dark,side*4.55,.22,z,1.55,.42,1.75)}
  }
  // A short integrated entry tunnel connects the hatch to the ellipsoid hull.
  b(c,0,4.85,4.80,3.35,4.71,2.03);b(0x46545a,0,4.85,5.91,2.80,4.35,.18);
  b(0x283b44,0,4.87,6.02,2.45,4.05,.15);
  const low=0.12,high=2.63,z0=6.12,z1=10.55,ang=Math.atan2(high-low,z1-z0),length=Math.hypot(high-low,z1-z0);
  const ramp=b(0x9b9991,0,(high+low)*.5,(z0+z1)*.5,2.58,.23,length);ramp.rotation.x=ang;
  for(let i=0;i<=8;i++){const u=i/8;const step=b(dark,0,high+(low-high)*u+.15,z0+(z1-z0)*u,2.45,.08,.10);step.rotation.x=ang}
  for(const side of [-1,1]){beam(steel,[side*1.3,high+.63,z0],[side*1.3,low+.63,z1],.065);for(const u of [0,.5,1])beam(steel,[side*1.30,high+(low-high)*u,z0+(z1-z0)*u],[side*1.30,high+(low-high)*u+.63,z0+(z1-z0)*u],.055)}
  b(c,0,9.93,-1.2,2.35,.30,4.2);b(ivory,0,10.12,-1.2,2.05,.16,3.9);

 }
}
