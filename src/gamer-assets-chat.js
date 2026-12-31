// Original reusable JOJO MART gamer kit. Independent of episode-specific cameras.
// Phone shows an invented game, not a branded/copyrighted screen.
function createJojoGamerAssets(T,parent){
 const group=(p=parent)=>{let g=new T.Group();p.add(g);return g},M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),B=(c,o={})=>new T.MeshBasicMaterial({color:c,...o}),mesh=(p,g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z),ball=(p,m,x,y,z,sx,sy,sz)=>{let o=mesh(p,new T.SphereGeometry(1,18,12),m,x,y,z);o.scale.set(sx,sy,sz);return o};
 const wood=M(0x855b42),wDark=M(0x533e32),cloth=M(0xc9bca1),teal=M(0x627b76),rose=M(0xa96b81),trim=M(0x74534d),cream=M(0xece0c7);
 function gamingPhone(color=0x343941){
  let root=group(),body=M(color,{roughness:.38}),edge=M(0x161e25,{roughness:.52}),c=document.createElement('canvas');c.width=768;c.height=416;const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  box(root,body,0,0,0,1.62,.90,.105);box(root,edge,0,0,.059,1.54,.84,.026);const display=mesh(root,new T.PlaneGeometry(1.47,.793),B(0xffffff,{map:texture}),0,0,.076);box(root,M(0x676973),0,-.462,-.001,.25,.02,.04);ball(root,M(0x15171d),-.67,.33,-.06,.085,.085,.026);ball(root,M(0x42677c),-.67,.33,-.08,.036,.036,.018);
  let old='';
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)},text=(str,x,y,s,col='#fff',align='center')=>{ctx.fillStyle=col;ctx.font='900 '+s+'px Arial';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y)},circle=(x,y,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
  function update(t,state='battle',side='a'){
   let frame=Math.floor(t*12),key=state+frame+side;if(key===old)return;old=key;
   rect(0,0,768,416,'#1c2635');rect(12,62,744,310,'#5f886b');
   // An original abstract arena with bushes, ridges and animated fantasy projectiles.
   for(let i=0;i<20;i++){let x=40+(i%10)*72,y=95+Math.floor(i/10)*240;rect(x,y,42,25,i%2?'#43664f':'#53785d');}
   rect(60,195,648,68,'#c0a885');rect(345,75,76,284,'#c0a885');
   const people=[[180+32*Math.sin(t*3),218+23*Math.cos(t*3),'#61a8f7','BAPAK_01'],[300+21*Math.sin(t*4),265+17*Math.cos(t*2),'#9ab8ff','BAPAK_02'],[541+48*Math.cos(t*3),206+38*Math.sin(t*3),'#f3b25c','NENEK_BENGIS']];
   for(let [x,y,col,name] of people){circle(x,y,22,'#25323c');circle(x,y-4,16,col);rect(x-22,y-31,44,6,'#25323c');rect(x-22,y-31,name==='NENEK_BENGIS'?44:Math.max(6,28-((t*14)%21)),6,name==='NENEK_BENGIS'?'#edd56b':'#56d6ac');text(name,x,y+31,13,'#fff8dc');}
   const p=(t*2.4)%1;circle(541+(180-541)*p,206+(218-206)*p,8+4*Math.sin(p*9),'#ffd772');
   circle(79,336,39,'#d0e0db66');circle(79+13*Math.sin(t*6),336+13*Math.cos(t*6),15,'#f1f3dcbb');for(let i=0;i<3;i++)circle(669+i%2*40,335-i*20,17,'#273f5dbe');
   rect(0,0,768,62,'#162036');text('ARENA KAMPUNG',384,19,20,'#f3dfad');text('02   VS   17',384,43,23,'#f9f3d9');text('02:48',62,29,19,'#dcebe8');
   if(['lose','win','loseChat','winChat'].includes(state)){const victory=state.startsWith('win');
    rect(0,0,768,416,'rgba(11,17,28,.82)');rect(106,77,556,260,victory?'#2d5950':'#49354b');rect(106,77,556,8,victory?'#e6c477':'#e77767');
    text(victory?'MENANG!':'KALAH!',384,126,60,victory?'#f7d270':'#ff9a8a');
    text('MVP',384,185,23,'#f0c270');circle(384,227,27,'#f4bd73');circle(384,219,14,'#654a36');
    text('NENEK_BENGIS',384,279,34,'#fff5d5');text('17 / 0 / 2',384,316,23,'#e2deb9');
    if(state.endsWith('Chat')){rect(24,351,720,55,'#101820');rect(24,351,7,55,'#e6be70');rect(43,362,70,33,'#42576b');text('ALL',78,379,22,'#e4e8ed');text('NENEK_BENGIS:',129,379,26,'#eac477','left');text('easy game',412,379,32,'#fff8e9','left');}
   }else if(state==='topup'){
    rect(0,0,768,416,'#273e48');text('ISI KUOTA',384,91,44);rect(170,143,428,150,'#e7dbc2');text('10 GB',384,193,57,'#255641');text('Paket Data',384,251,27,'#224e42');
   }
   texture.needsUpdate=true;
  }
  update(0);return {root,display,update};
 }
 function mug(parent2=parent,color=0xe5d7b9){let g=group(parent2),cer=M(color);mesh(g,new T.CylinderGeometry(.20,.16,.43,24),cer,0,.215,0);mesh(g,new T.CylinderGeometry(.175,.175,.012,24),M(0x493024),0,.433,0);let h=mesh(g,new T.TorusGeometry(.142,.04,8,22),cer,.225,.19,0);h.rotation.y=Math.PI/2;return g;}
 function bed(parent2=parent){
  let root=group(parent2);for(let x of [-1.8,1.8])for(let z of [-3.4,3.4])box(root,wDark,x,.33,z,.28,.66,.28);
  box(root,wood,0,.64,0,4.38,.36,7.65);box(root,cloth,0,.91,0,4.20,.40,7.45);
  box(root,wood,0,1.64,-3.76,4.38,2.0,.22);for(let x of [-1.9,1.9])box(root,wDark,x,1.58,-3.73,.20,2.4,.25);
  ball(root,cream,0,1.25,-2.71,1.58,.24,.78);box(root,rose,0,1.16,1.47,4.24,.14,3.65);
  for(let i=0;i<11;i++)box(root,trim,0,1.238,-.19+i*.32,4.25,.018,.047);
  // Folded blanket end hangs naturally over the edge.
  box(root,rose,2.13,.83,1.48,.08,.72,3.64);
  return root;
 }
 function sideTable(parent2=parent){let g=group(parent2);for(let x of [-.6,.6])for(let z of [-.44,.44])box(g,wDark,x,.53,z,.15,1.05,.15);box(g,wood,0,1.12,0,1.6,.16,1.25);box(g,wood,0,.72,0,1.45,.18,1.13);box(g,trim,0,.76,.59,.28,.07,.04);return g;}
 function bedsideLamp(parent2=parent){let g=group(parent2);mesh(g,new T.CylinderGeometry(.26,.34,.12,18),wDark,0,.06,0);mesh(g,new T.CylinderGeometry(.06,.06,.68,14),wood,0,.42,0);mesh(g,new T.CylinderGeometry(.33,.54,.48,18),M(0xffd59a,{emissive:0xaa6426,emissiveIntensity:.5}),0,.90,0);return g;}
 return {gamingPhone,mug,bed,sideTable,bedsideLamp};
}

