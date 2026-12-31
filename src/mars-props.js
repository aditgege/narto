// Mars colony modular asset kit. Shared Studio scale: 3.3 units = 1 metre.
// +Z is the access/front face. All anchors sit on y=0.
const marsTypes={
 marsCabin:{label:'Habitat kapsul',size:[12,9,14],variants:['Standard','Panorama','Service'],colors:['#da8055','#5dabb1','#8298ad']},
 marsRoom:{label:'Interior pribadi',size:[12,7,14],variants:['Cozy','Lab pribadi','Kebun pribadi'],colors:['#dd8b5d','#66b8b1','#8ca865']},
 marsAirlock:{label:'Airlock',size:[7,8,7],variants:['Transit','Cargo','Emergency'],colors:['#e6a24e','#86a4b4','#d35b55']},
 marsCorridor:{label:'Koridor modular',size:[7,7,12],variants:['Tertutup','Panorama','Service'],colors:['#cf9159','#64aeb5','#8495aa']},
 marsGarden:{label:'Kubah taman',size:[18,10,14],variants:['Taman','Hidroponik','Kolam'],colors:['#77ac67','#5baab5','#64a7c8']},
 marsCommons:{label:'Ruang komunal',size:[16,7,13],variants:['Kantin','Lounge','Arcade'],colors:['#df9c57','#6eafab','#a58dcc']},
 marsSolar:{label:'Panel surya',size:[10,6,6],variants:['Twin array','Wide array','Compact'],colors:['#506c99','#5266a8','#447f91']},
 marsLife:{label:'Life support',size:[8,8,6],variants:['Oksigen','Air','Power'],colors:['#5bb5ad','#64a6cf','#e7ad4f']},
 marsRover:{label:'Rover',size:[7,5,10],variants:['Scout','Cargo','Rescue'],colors:['#dba05a','#859caa','#dd7768']},
 marsCargo:{label:'Cargo rack',size:[5,5,4],variants:['Supply','Food','Tools'],colors:['#ca955b','#7fb685','#81a3b7']}
}
for(const [id,d] of Object.entries(marsTypes))sceneTypes[id]={...d,family:'mars'}
sceneGrounds.mars={label:'Regolith Mars',color:'#b76c4b'}
function marsSet(){
 return checkScenery({ground:'mars',items:[
  {...sceneAsset('marsCabin',0),x:-13,z:-10},
  {...sceneAsset('marsCabin',1),x:13,z:-10},
  {...sceneAsset('marsCorridor',1),x:0,z:-12,yaw:90},
  {...sceneAsset('marsGarden',0),x:-13,z:10},
  {...sceneAsset('marsCommons',0),x:12,z:10},
  {...sceneAsset('marsSolar',0),x:-15,z:-22,scale:.8},
  {...sceneAsset('marsLife',0),x:15,z:-22,scale:.8},
  {...sceneAsset('marsAirlock',0),x:0,z:-3,scale:.78},
  {...sceneAsset('marsRover',0),x:0,z:20,scale:.8},
  {...sceneAsset('marsCargo',0),x:22,z:1,scale:.7}
 ]})
}
function buildMarsProp({T,g,type,v,c,b,p,beam,column,cone,mesh}){
 const hull=0xe9e1d1, ivory=0xfff2da, dark=0x263a46, rim=0x536570, glass=0x34798c, shine=0x75c9d1, amber=0xfac26c, rubber=0x283037, green=0x548f65;
 const disk=(col,x,y,z,r,h)=>column(g,col,x,y,z,r,h);
 const base=(w,d)=>{b(dark,0,.23,0,w,.46,d);b(rim,0,.56,0,w-.24,.21,d-.24)};
 const lamp=(x,y,z)=>{b(dark,x,y,z,.54,.3,.14);b(amber,x,y,z+.09,.42,.17,.08)};
 const panel=(x,y,z,w,h)=>{b(rim,x,y,z,w+.24,h+.24,.20);b(glass,x,y,z+.15,w,h,.12);b(shine,x-w*.31,y+h*.32,z+.23,w*.22,.12,.05)};
 const door=(x,z,y=3.4,w=3.4,h=5.85)=>{b(dark,x,y,z,w+.8,h+.5,.32);b(rim,x,y,z+.2,w+.40,h+.25,.25);b(c,x,y,z+.38,w,h,.21);panel(x,y+.95,z+.51,w*.66,1.36);b(dark,x+w*.33,y-.7,z+.55,.18,.66,.15);lamp(x,y+h*.5+.36,z+.37)};
 const plants=(x,z,y=.75,n=3)=>{b(dark,x,y+.35,z,3.1,.72,1.8);b(0x90654b,x,y+.74,z,2.85,.15,1.58);for(let j=0;j<n;j++){const xx=x+(j-(n-1)/2)*.88;beam(0x618956,[xx,y+.72,z],[xx,y+1.78,z],.055);for(let k=0;k<3;k++){const a=k*2.1+j*.7;const l=p(k%2?green:0x80ad69,xx+Math.sin(a)*.23,y+1.32+k*.18,z+Math.cos(a)*.22,.36,.19,.26);l.rotation.z=(k%2?1:-1)*.54}}};
 const chair=(x,z)=>{b(dark,x,1.0,z,1.5,.85,1.55);b(c,x,1.58,z,1.85,.35,1.7);b(c,x,2.23,z-.74,1.85,1.15,.3)};
 const table=(x,z,w=3.5)=>{b(dark,x,1.67,z,.55,2.1,.6);b(ivory,x,2.62,z,w,.29,2.4);b(c,x,2.52,z,w+.15,.13,2.52)};
 const rails=(w,d)=>{for(const s of [-1,1]){b(c,s*(w/2-.2),.84,0,.24,.37,d-.2);b(c,0,.84,s*(d/2-.2),w-.4,.37,.24)}};
 if(type==='marsCabin'){
  base(12,14);b(hull,0,4.15,0,11.25,7.1,12.7);
  for(const s of [-1,1]){b(rim,s*5.45,4.2,0,.55,7.25,12.9);b(c,s*4.2,7.8,0,2.9,.55,13.05);b(c,s*4.65,1.22,6.45,1.3,.48,.4);
   for(let z=-4.6;z<=4.6;z+=4.6){b(dark,s*5.76,4.55,z,.22,2.75,3.5);b(glass,s*5.9,4.55,z,.12,2.35,3.05);b(shine,s*5.99,5.4,z,.10,.14,2.65)}
   b(c,s*4.75,4.4,6.43,1.07,5.9,.35);
  }
  b(hull,0,8.06,0,9.8,.6,13.1);b(dark,0,8.48,-2,3.8,.20,5.8);for(let i=0;i<5;i++)b(rim,0,8.60,-4+i,3.6,.12,.14);
  door(0,6.42);panel(-3.47,4.4,6.47,v===1?2.25:1.45,2.1);panel(3.47,4.4,6.47,v===1?2.25:1.45,2.1);
  b(c,0,.27,7.20,4.1,.54,1.1);b(ivory,0,7.25,6.49,2.4,.48,.15);for(let i=0;i<3;i++)b(rim,-.7+i*.7,7.25,6.59,.42,.13,.06);
  if(v===2){b(rim,3.7,8.95,2.6,2.3,1.4,2.3);disk(c,3.7,9.7,2.6,.75,.25)}
 }else if(type==='marsRoom'){
  base(12,14);b(0xc6c2b5,0,.77,0,11.4,.24,13.4);b(hull,0,3.88,-6.7,12,6.3,.38);b(hull,-5.8,3.88,0,.37,6.3,13.5);
  b(c,0,6.8,-6.42,11.8,.34,.29);b(c,-5.55,6.8,0,.32,.34,13.4);
  panel(.5,4.6,-6.45,4.1,2.4);b(c,3.9,3.3,-5.3,2.8,5.1,1.6);b(rim,3.9,4.4,-4.45,2.5,.12,.08);
  b(dark,-3.6,1.05,-.7,3.5,.62,6.4);b(ivory,-3.6,1.55,-.7,3.25,.52,6.1);b(c,-3.6,1.93,.15,3.1,.29,4.3);p(ivory,-3.6,2.02,-2.75,1.30,.3,.68);b(rim,-3.6,2.85,-3.93,3.5,2.6,.25);
  b(c,1.4,.94,1.65,5.15,.08,4.9);b(ivory,3.5,2.48,-1.15,3.3,.28,2.1);b(dark,3.5,1.52,-1.15,.5,1.6,.5);chair(3.5,1.0);
  if(v===1){b(dark,3.5,3.22,-1.7,2.5,1.3,.25);panel(3.5,3.24,-1.52,2.12,.95)}else if(v===2){plants(2.7,-4.05);plants(3.6,5)}else {p(green,3.7,3.25,-1.7,.45,.57,.45);b(c,3.7,2.86,-1.7,.65,.48,.65)}
  b(amber,-4.7,4.6,-5.9,.37,.72,.3)
 }else if(type==='marsAirlock'){
  base(7,7);b(hull,0,3.95,0,6.5,6.8,6.5);b(c,0,7.42,0,6.8,.55,6.8);for(const s of [-1,1]){b(rim,s*3.15,4.0,0,.58,6.3,6.7);b(dark,s*2.55,3.7,3.42,.48,3.8,.45)}door(0,3.4,3.4,v===1?4.3:3.35,5.6);b(amber,0,.8,3.67,5.8,.18,.4)
 }else if(type==='marsCorridor'){
  base(7,12);for(const s of [-1,1]){b(hull,s*3.1,3.35,0,.45,5.6,11.7);if(v===1)for(let i=-1;i<=1;i++){b(rim,s*2.84,4.0,i*3.5,.16,2.8,3.1);b(glass,s*2.72,4.0,i*3.5,.1,2.45,2.75)}}
  // Roof ribs define the corridor, with open ends for snapping to habitat entrances.
  for(let z=-5.6;z<=5.6;z+=2.8){b(c,0,6.55,z,6.9,.42,.55);for(const s of [-1,1])b(rim,s*3.17,3.5,z,.42,6.4,.55)}
  if(v!==1)b(hull,0,6.24,0,6.05,.35,11.6);else for(let i=-2;i<=2;i++)b(shine,0,6.2,i*2.2,5.85,.16,1.68);
  b(c,0,.78,0,1.1,.13,11.5)
 }else if(type==='marsGarden'){
  base(18,14);b(0xc4b69f,0,.73,0,17.3,.14,13.2);rails(18,14);
  // Open cutaway pressure dome: structural arches and blue rear facets show the shell without blocking the interior.
  for(let z=-6;z<=6;z+=4){for(let i=0;i<10;i++){let a=Math.PI*i/10,aa=Math.PI*(i+1)/10;beam(i%2?rim:c,[8*Math.cos(a),.86+8.5*Math.sin(a),z],[8*Math.cos(aa),.86+8.5*Math.sin(aa),z],.16)}}
  for(const a of [.45,1.05,1.57,2.1,2.7])beam(rim,[8*Math.cos(a),.86+8.5*Math.sin(a),-6],[8*Math.cos(a),.86+8.5*Math.sin(a),6],.12)
  for(let x=-5.8;x<=5.8;x+=2.9){if(v===2&&Math.abs(x)<3.5)continue;plants(x,-3.0,.85,3);if(v!==2)plants(x,3.0,.85,3)}
  if(v===2){b(rim,0,.95,1.0,9.8,.38,7.0);b(0x58b6ce,0,1.17,1,9.1,.17,6.3);for(let i=0;i<4;i++)b(0x92dce1,0,1.27,-1.4+i*1.5,8.6,.04,.11)}
  else if(v===0){disk(green,0,.91,0,2.2,.17);p(green,0,3.1,0,1.8,1.6,1.5);beam(0x826144,[0,.8,0],[0,3.1,0],.22)}
  else {b(rim,0,1.4,0,4.6,1.3,1.35);b(shine,0,2.09,0,4.3,.18,1.15)}
 }else if(type==='marsCommons'){
  base(16,13);b(0xc2c4b7,0,.77,0,15.4,.2,12.4);b(hull,0,3.8,-6.2,16,6.3,.4);b(c,0,6.9,-6.0,16,.35,.32);panel(0,5.0,-5.94,6.5,1.85);
  for(const s of [-1,1]){b(rim,s*7.7,3.8,-4.8,.45,6.4,2.8);b(c,s*7.45,4.2,-4.65,.18,2.9,2.1)}
  if(v===0){b(rim,0,2.1,-3.38,10,2.65,1.75);b(c,0,3.55,-3.38,10.2,.3,2.05);for(let i=-3;i<=3;i++){p(amber,i*1.2,3.93,-3.38,.35,.34,.35)}}
  if(v===1){b(c,0,1.6,-3.4,9,.8,2.3);b(c,0,2.45,-4.36,9,1.3,.4);plants(6,-2)}
  if(v===2){for(let i=-2;i<=2;i++){b(dark,i*2.5,2.9,-4.5,1.85,4.1,1.7);panel(i*2.5,3.5,-3.58,1.45,1.3);b(c,i*2.5,2.04,-3.4,1.85,.35,.65)}}
  for(const x of [-4,4]){table(x,1.2);chair(x-2.3,1.2);chair(x+2.3,1.2)}
 }else if(type==='marsSolar'){
  base(v===2?6:10,5.6);disk(rim,0,1.7,0,.45,2.7);b(dark,0,3.05,0,8.9,.35,.4);
  for(const s of (v===2?[0]:[-1,1])){const a=s*(v===1?2.5:2.4);const m=b(rim,a,4.3,0,v===2?5.7:4.7,.22,4.8);m.rotation.x=-.25;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const z=-1.75+j*1.16;const t=b(c,a+(i-1.5)*(v===2?1.35:1.11),4.49+z*.247,z,v===2?1.22:1.01,.13,1.04);t.rotation.x=-.25}}
 }else if(type==='marsLife'){
  base(8,6);for(const x of [-2.15,2.15]){disk(hull,x,3.7,0,1.52,5.8);p(hull,x,6.6,0,1.52,.9,1.52);for(const y of [1.2,4.7])disk(c,x,y,0,1.61,.32);disk(rim,x,7.34,0,.55,.4);beam(c,[x,7.46,0],[x,7.46,1.8],.27);beam(c,[x,7.46,1.8],[x,3.1,1.8],.27);b(dark,x,3.4,1.53,1.1,1.7,.25);panel(x,3.47,1.69,.72,1.06)}
  b(rim,0,1.23,2.1,2.6,1.3,1.2);lamp(0,1.65,2.8)
 }else if(type==='marsRover'){
  b(rim,0,1.67,0,5.7,1.0,8.5);b(c,0,2.35,.6,5.9,.55,7.6);b(hull,0,3.23,1.6,4.9,2.0,4.4);b(glass,0,3.55,3.89,4.35,1.35,.15);b(rim,0,4.32,1.6,5.0,.3,4.6);
  for(const s of [-1,1]){b(glass,s*2.5,3.55,1.6,.17,1.30,3.1);for(const z of [-2.9,0,2.9]){let w=disk(rubber,s*3.12,1.11,z,1.1,.82);w.rotation.z=Math.PI/2;let h=disk(rim,s*3.59,1.11,z,.62,.22);h.rotation.z=Math.PI/2;for(let i=0;i<8;i++){let a=i*Math.PI/4;const t=b(dark,s*3.12,1.11+Math.cos(a)*1.08,z+Math.sin(a)*1.08,.85,.16,.18);t.rotation.x=a}}lamp(s*2.15,2.36,4.22)}
  if(v!==0){b(c,0,3.01,-2.65,4.9,1.25,2.0)}else beam(rim,[1.7,4.32,.2],[1.7,5.35,.2],.1)
 }else if(type==='marsCargo'){
  base(5,4);for(let y of [1.1,2.5,3.9]){for(let x of [-1.16,1.16]){b(c,x,y,0,2.04,1.2,3.12);for(const s of [-1,1]) b(rim,x+s*.84,y,1.62,.15,1.2,.13);b(ivory,x,y,1.73,.73,.33,.09)}}
  for(const x of [-2.36,2.36])for(const z of [-1.8,1.8])b(rim,x,2.8,z,.22,4.6,.22);for(let y of [1.77,3.15,4.55])b(dark,0,y,0,5,.16,4);
 }
}

