// JOJO MART / Petani Baru: reusable original farm set, same 3.3 units/m scale.
const farmTypes={
 farmMeadow:{label:'Lahan kebun luas',size:[26,.08,37],variants:['Rumput desa','Gersang'],colors:['#82a74f','#ad9a66']},
 farmBed:{label:'Bedeng tanaman',size:[9.0,1.9,9.5],variants:['Terbengkalai','Baru dicangkul','Bibit tumbuh','Kubis siap panen','Tomat berbuah','Jagung siap panen','Habis panen'],colors:['#8b8854','#87573b','#87573b','#87573b','#87573b','#87573b','#87573b']},
 farmPath:{label:'Jalur kebun',size:[2.8,.08,33],variants:['Tanah padat','Setapak batu'],colors:['#c4a274','#b4a48b']},
 farmPond:{label:'Kolam ikan',size:[7,.36,6],variants:['Kolam jernih','Kolam berlumut'],colors:['#4d9aaa','#729c72']},
 farmCoop:{label:'Kandang ayam',size:[5.5,5.1,5],variants:['Bersih','Kandang tua'],colors:['#be8056','#86694b']},
 farmWell:{label:'Sumur kebun',size:[3.5,5,3.5],variants:['Batu','Bata'],colors:['#a2a093','#bd815a']},
 farmScarecrow:{label:'Orang-orangan sawah',size:[2.8,4,1.2],variants:['Baju biru','Kemeja merah'],colors:['#507b9e','#b25843']},
 farmBasket:{label:'Keranjang panen',size:[1.5,1.1,1.5],variants:['Kosong','Sayuran','Tomat'],colors:['#b38a52','#b38a52','#b38a52']},
 farmGrave:{label:'Makam kakek',size:[2,1.5,4],variants:['Makam sederhana','Bunga kenangan'],colors:['#96948a','#96948a']},
 farmToolRack:{label:'Peralatan berkebun',size:[3.5,3.8,1.5],variants:['Cangkul & sekop','Peralatan tua'],colors:['#b28a62','#886747']}
};
for(const [id,d] of Object.entries(farmTypes))sceneTypes[id]={...d,family:'farm'};
function farmSet(phase='grown',ground='warungSiang'){
 const set=warungSet(ground); set.ground=ground==='warungSiang'?'grass':ground;
 set.items=set.items.filter(o=>!['shop','house','tree','papan404','ufo','penunggu','pelataran','scooter','light'].includes(o.type));
 const add=(type,v,x,z,yaw=0,scale=1)=>set.items.push({...sceneAsset(type,v),x,z,yaw,scale});
 // Keep Jojo Mart intact. Its right porch opens directly to a pedestrian entrance.
 add('pelataran',0,0,1.6);add('pelataran',2,0,7.0,0,1.12);add('kotaJalan',0,0,17.0);add('kotaJalan',0,16,17.0);add('kotaJalan',0,-16,17.0);
 add('kotaTrotoar',0,0,8.4);add('kotaTrotoar',2,16,8.4);add('kotaTrotoar',1,-16,8.4);
 add('storyHouse',1,-14,-6,0,1.05);add('tree',2,-12,-15,0,.8);add('tree',0,-18,-19,0,1);add('kotaHunian',1,-23,-7,0,1);add('kotaRusun',1,-21,-21,0,.72);add('kotaHunian',0,-9,-23,0,.84);
 add('farmMeadow',0,19,-8);add('farmPath',0,18.5,-7,0,.92);add('farmPath',0,16.1,7.5,90,.62);
 add('storyHouse',0,0,-19.1,0,1.04);add('farmCoop',1,7.5,-23,0,.88);add('farmWell',0,7.6,-15,0,.9);
 const map={overgrown:[0,0,0,0,0,0],cleared:[1,1,1,1,1,1],sprouts:[2,2,2,1,2,1],grown:[3,4,5,3,4,5],harvested:[6,6,4,6,6,5]},vs=map[phase]||map.grown;
 [[13,-7.9],[24,-7.9],[13,2.3],[24,2.3],[13,-18.1],[24,-18.1]].forEach(([x,z],i)=>add('farmBed',vs[i],x,z));
 add('farmPond',0,17.8,-24,0,.72);
 add('farmScarecrow',0,17.9,-12.8,0,.85);add('farmBasket',phase==='grown'?1:0,16.8,-.5,0,.83);add('farmToolRack',0,7.4,-9.7,0,.87);
 add('farmGrave',1,-6.7,-13.3,0,.78);
 // A few low wooden rails frame the entrance without blocking filming.
 for(let z of [-2.9,-8.9,-14.9])add('fence',0,7.9,z,90,.9);
 add('tree',0,24,-24,0,.77);add('bush',1,8.3,-10.5,0,.66);add('bush',0,23.9,7.5,0,.55);add('tree',2,-24,3.0,0,.68);add('tree',0,-22,3.6,0,.72);add('bush',1,-20,6.9,0,.65);
 add('baksoStool',0,5.7,3.0,48);add('baksoTeaTable',0,7.4,3.8,0,.80);
 return checkScenery(set);
}
function buildFarmProp({T,g,type,v,c,b,p,beam,column,cone,mesh}){
 const wood=0x956442,dark=0x6b4c32,steel=0x778082,grass=0x73954c;
 const disk=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h);
 const seed=(i)=>{const a=Math.sin(i*12.9898+78.233)*43758.5453;return a-Math.floor(a)};
 function puddle(w,d,col,y){const s=new T.Shape();for(let i=0;i<32;i++){let a=i*Math.PI/16,rad=1+.045*Math.sin(i*1.9);let x=Math.cos(a)*w*.5*rad,z=Math.sin(a)*d*.5*rad;i?s.lineTo(x,z):s.moveTo(x,z)}s.closePath();let o=mesh(g,new T.ShapeGeometry(s),col,0,y,0);o.rotation.x=-Math.PI/2;return o}
 function leaf(x,y,z,w,h,angle,col){let a=p(col,x,y,z,w,h,w*.43);a.rotation.y=angle;a.rotation.z=Math.sin(angle)*.54;return a}
 if(type==='farmMeadow'){
   const sh=new T.Shape();const pts=[[-13,-17.5],[-11.7,-18.5],[10,-18.5],[13,-17],[13.1,15.7],[10.8,18],[-10.7,18.5],[-13,16]];pts.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();
   const o=mesh(g,new T.ShapeGeometry(sh),c,0,.018,0);o.rotation.x=-Math.PI/2;
   for(let i=0;i<32;i++){let x=(seed(i)*2-1)*12,z=(seed(i+47)*2-1)*17;let a=p(i%2?0x749b4b:0x8db35b,x,.025,z,.54+seed(i+18)*.9,.024,.35+seed(i+21)*.9);a.rotation.y=i;}
 }else if(type==='farmBed'){
   // Five curved raised soil furrows with actual crop geometry. Identical bounds across growth variants.
   b(0x786245,0,.045,0,9.0,.09,9.5);
   if(v===0){
     for(let i=0;i<36;i++){let x=-4+seed(i)*8,z=-4.2+seed(i*17+25)*8.4;let h=.27+seed(i+7)*.48;for(let k=0;k<3;k++){const a=k*2.094+i;beam(i%2?0x66863c:0x8ca347,[x,.08,z],[x+Math.cos(a)*.22,h, z+Math.sin(a)*.30],.055)}if(i%7===0)p(0xb0a58a,x,.17,z,.24,.14,.24)}
     for(let i=0;i<3;i++)p(0x857458,-3+seed(i)*6,.21,-3+seed(i+5)*6,.44,.18,.35);
   }else{
     for(let j=0;j<5;j++){let x=-3.52+j*1.76; p(c,x,.12,0,.65,.15,4.42);for(let k=0;k<5;k++)p(j%2?0x936548:0x98694a,x+.08*Math.sin(k+j),.24,-3.4+k*1.70,.57,.095,.63);
       for(let k=0;k<5;k++){let z=-3.4+k*1.7,yy=.29;
         if(v===2){beam(0x557e39,[x,yy,z],[x,yy+.27,z],.035);leaf(x-.09,yy+.24,z,.17,.05,1.2,0x78a744);leaf(x+.10,yy+.20,z,.17,.05,-1,0x8bbd50)}
         if(v===3){for(let a=0;a<5;a++){let q=a*1.256;let m=p(a%2?0x89b458:0x679c48,x+Math.cos(q)*.23,yy+.25,z+Math.sin(q)*.23,.34,.18,.27);m.rotation.y=q;}p(0xaecb68,x,yy+.35,z,.28,.29,.28)}
         if(v===4){beam(0x546e39,[x,yy,z],[x,yy+1.2,z],.055);beam(wood,[x+.24,yy,z],[x+.24,yy+1.30,z],.038);for(let a=0;a<4;a++){let q=a*1.57;leaf(x+.20*Math.cos(q),yy+.40+a*.16,z+.20*Math.sin(q),.29,.07,q,0x699447)}for(let a=0;a<3;a++){let q=a*2.1;p(a%2?0xe37542:0xd34d35,x+.23*Math.cos(q),yy+.48+a*.15,z+.23*Math.sin(q),.13,.14,.14)}}
         if(v===5){beam(0x6d8c44,[x,yy,z],[x,yy+1.7,z],.075);for(let a=0;a<4;a++){let q=a*1.8;leaf(x+.21*Math.cos(q),yy+.48+a*.29,z+.21*Math.sin(q),.39,.085,q,0x6ca049)}let cob=p(0xe0bb48,x+.15,yy+1.22,z+.08,.12,.31,.15);cob.rotation.z=-.35;p(0xd9bd6a,x,yy+1.69,z,.10,.20,.09)}
         if(v===6&&k%2===0)beam(0x9c874b,[x,yy,z],[x+.04,yy+.19,z],.045)
       }
     }
   }
 }else if(type==='farmPath'){b(c,0,.045,0,2.8,.08,33);for(let i=0;i<22;i++){let x=(seed(i)-.5)*2.2,z=-15.2+i*1.44;p(v?0xaaa08b:0xb99a6c,x,.09,z,.18+seed(i+8)*.32,.025,.24)}}
 else if(type==='farmPond'){p(0x777f51,0,.12,0,3.48,.18,2.86);puddle(6.50,5.1,c,.29);for(let i=0;i<18;i++){let a=i*Math.PI/9;p(i%2?0x9d9783:0x878d7a,Math.cos(a)*3.18,.22,Math.sin(a)*2.53,.29+seed(i)*.18,.16,.28)}for(let i=0;i<4;i++){let x=-1.8+i*1.1,z=Math.sin(i*2.4)*1.3;p(0x759456,x,.32,z,.38,.035,.29);if(i===1||i===3)p(0xe4c6be,x,.40,z,.13,.11,.13)}}
 else if(type==='farmCoop'){b(dark,0,.27,0,5.2,.54,4.5);b(c,0,1.98,-.6,4.45,2.88,3.4);b(dark,0,1.8,1.18,1.7,2.5,.18);b(0x664b37,0,1.8,1.29,1.25,2.1,.06);for(let s of [-1,1]){let r=b(0xb65c40,s*1.23,3.76,-.65,2.78,.25,4);r.rotation.z=-s*.34;}b(0x9c6340,0,4.25,-.65,.18,.22,4);for(let i=0;i<5;i++)b(wood,-2.1+i*1.05,.92,2.1,.15,1.6,.15);for(let y of [.57,1.44])b(wood,0,y,2.1,4.35,.13,.14);for(let i=0;i<2;i++){let x=i?1.2:-1.4,z=i?.85:1.4;p(0xe9dfc5,x,.53,z,.39,.34,.30);p(0xe9dfc5,x,.83,z+.20,.20,.21,.20);p(0xd04b38,x,.99,z+.20,.09,.11,.08);p(0xe5ab46,x,.80,z+.41,.09,.07,.15);for(let s of [-1,1])beam(0xbe934d,[x+s*.09,.11,z],[x+s*.09,.32,z],.026)}}
 else if(type==='farmWell'){for(let j=0;j<3;j++)for(let i=0;i<11;i++){let a=i*2*Math.PI/11+j*.1;let x=Math.sin(a)*1.36,z=Math.cos(a)*1.36;let o=b(i%2?c:0x929185,x,.23+j*.43,z,.75,.40,.44);o.rotation.y=a}disk(0x475f61,0,.11,0,1.18,.11);for(let s of [-1,1])beam(wood,[s*1.43,0,0],[s*1.43,3.7,0],.13);b(wood,0,3.71,0,3.09,.20,.20);for(let s of [-1,1]){let o=b(0xa46a47,s*.88,4.08,0,1.9,.17,2.8);o.rotation.z=-s*.4;}beam(0x7b5940,[0,3.65,0],[0,1.62,0],.042);disk(steel,0,1.42,0,.37,.48)}
 else if(type==='farmScarecrow'){beam(wood,[0,0,0],[0,3.5,0],.11);beam(wood,[-1.35,2.35,0],[1.35,2.35,0],.10);b(c,0,2.05,0,.70,1.05,.43);for(let s of [-1,1]){let o=b(c,s*.78,2.34,0,.80,.29,.35);o.rotation.z=s*.09;}p(0xc5aa70,0,3.07,0,.40,.46,.34);disk(0xa37c44,0,3.40,0,.64,.09);disk(0xc29755,0,3.49,0,.37,.28);for(let s of [-1,1])p(0x40372c,s*.13,3.06,.30,.052,.052,.038)}
 else if(type==='farmBasket'){disk(c,0,.39,0,.60,.74);disk(0x705034,0,.79,0,.55,.05);for(let j=0;j<4;j++)disk(0x9b774a,0,.15+j*.16,0,.61,.035);if(v)for(let i=0;i<7;i++){let a=i*2.4,r=.12+seed(i)*.32;p(v===1?0x81a651:0xe15c40,Math.cos(a)*r,.82+seed(i+7)*.16,Math.sin(a)*r,.18,.16,.18)}}
 else if(type==='farmGrave'){b(0x82714e,0,.20,0,1.75,.39,3.25);b(c,0,.43,0,1.83,.15,3.35);b(c,0,.91,-1.24,.92,.96,.22);p(0xaaa79b,0,1.38,-1.24,.47,.18,.12);if(v)for(let i=0;i<7;i++){let x=(seed(i)-.5)*1.1,z=-.5+seed(i+4)*1.9;beam(0x6c954a,[x,.5,z],[x,.70,z],.021);p(i%2?0xf0c4bb:0xe5d6b0,x,.74,z,.09,.07,.08)}}
 else if(type==='farmToolRack'){for(let s of [-1,1])beam(wood,[s*1.4,0,0],[s*1.4,3.0,0],.12);b(wood,0,2.70,0,3.12,.20,.30);b(wood,0,.45,0,3.12,.18,.35);for(let i=0;i<3;i++){let x=-.92+i*.92;beam(i%2?0x87603b:0xb88c57,[x,.34,.33],[x,2.95,.12],.062);let blade=b(steel,x,.47,.40,i===0?.60:.52,.44,.09);blade.rotation.x=i===0?.80:.15;}}
}


