// Reusable decor kit: separate outdoor and three indoor dressing groups.
// All geometry remains behind actors or at floor level to preserve camera clearance.
function createGamerNeighborhood(T,world){
 const g=(p=world)=>{let q=new T.Group();p.add(q);return q},M=(c,opts={})=>new T.MeshStandardMaterial({color:c,roughness:.88,...opts}),B=c=>new T.MeshBasicMaterial({color:c});
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,M(c));return mats.get(c)};
 const mesh=(p,geo,m,x,y,z)=>{let a=new T.Mesh(geo,typeof m==='number'?mat(m):m);p.add(a);a.position.set(x,y,z);return a};
 const box=(p,x,y,z,w,h,d,c)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const ell=(p,x,y,z,sx,sy,sz,c)=>{let a=mesh(p,new T.SphereGeometry(1,10,7),c,x,y,z);a.scale.set(sx,sy,sz);return a};
 const cyl=(p,x,y,z,r1,r2,h,c)=>mesh(p,new T.CylinderGeometry(r1,r2,h,10),c,x,y,z);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function beam(p,a,b,r,c){let x=V(...a),y=V(...b),d=y.clone().sub(x),o=mesh(p,new T.CylinderGeometry(r,r,d.length(),7),c,...x.lerp(y,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
 function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 function plane(p,x,y,z,w,h,t,flat=false){let o=mesh(p,new T.PlaneGeometry(w,h),M(0xffffff,{map:t,roughness:1,side:T.DoubleSide}),x,y,z);if(flat)o.rotation.x=-Math.PI/2;return o;}
 const dirt=0x6c5339;
 function plant(p,x,z,s=1,pot=0xad775a,kind=0){let q=g(p);q.position.set(x,0,z);q.scale.setScalar(s);cyl(q,0,.35,0,.47,.31,.7,pot);cyl(q,0,.68,0,.49,.45,.10,pot);cyl(q,0,.74,0,.42,.42,.025,dirt);
  for(let j=0;j<7;j++){let a=j*2.399,hei=.56+(j%4)*.19,tx=Math.sin(a)*(.34+hei*.4),tz=Math.cos(a)*(.34+hei*.4);beam(q,[0,.73,0],[tx,.85+hei,tz],.035,0x497437);let leaf=ell(q,tx, .82+hei,tz,kind?.30:.16,kind?.47:.66,kind?.14:.15,[0x567e42,0x79954f,0x3e6947,0x8ba45a][j%4]);leaf.rotation.z=-Math.sin(a)*.66;leaf.rotation.y=a;}
 return q;}
 function potCluster(p,x,z){plant(p,x,z,.85,0xa76d4c);plant(p,x+.91,z+.2,.59,0x507c72,1);plant(p,x-.75,z+.35,.5,0xc49b65,1);}
 function rug(p,x,z,w,d,base,edge){const t=texture(256,384,(c,W,H)=>{c.fillStyle=base;c.fillRect(0,0,W,H);for(let n=0;n<5;n++){c.strokeStyle=n%2?'#e8ccb2':edge;c.lineWidth=n%2?2:5;c.strokeRect(8+n*7,8+n*7,W-16-n*14,H-16-n*14)}for(let y=58;y<H-50;y+=45)for(let x=48;x<W-30;x+=40){c.strokeStyle=edge;c.lineWidth=2;c.beginPath();c.moveTo(x,y-15);c.lineTo(x+10,y);c.lineTo(x,y+15);c.lineTo(x-10,y);c.closePath();c.stroke()}for(let y=0;y<H;y+=3){c.fillStyle='#ffffff0b';c.fillRect(0,y,W,1)}});plane(p,x,.035,z,w,d,t,true);}
 function print(p,x,y,z,w,h,kind,rot=0){let q=g(p);q.position.set(x,y,z);q.rotation.y=rot;box(q,0,0,0,w+.20,h+.20,.13,0x78523d);
 const t=texture(192,240,(c,W,H)=>{c.fillStyle='#eadcc0';c.fillRect(0,0,W,H);
 if(kind==='land'){c.fillStyle='#8eaff0';c.fillRect(9,9,174,222);c.fillStyle='#d5b870';c.beginPath();c.arc(140,55,28,0,7);c.fill();for(let i=0;i<3;i++){c.fillStyle=['#456b63','#76905e','#b1aa6e'][i];c.beginPath();c.moveTo(9,170+i*15);c.lineTo(38+i*18,78+i*22);c.lineTo(91,147+i*12);c.lineTo(143,99+i*27);c.lineTo(183,165+i*16);c.lineTo(183,231);c.lineTo(9,231);c.fill();}}
 else if(kind==='calendar'){c.fillStyle='#90534b';c.fillRect(0,0,W,49);c.font='bold 20px Arial';c.fillStyle='#fff3d8';c.textAlign='center';c.fillText('DESEMBER',W/2,30);for(let j=0;j<31;j++){c.fillStyle=j%7===0?'#b14e48':'#655f53';c.font='18px Arial';c.fillText(j+1,18+(j%7)*26,74+Math.floor(j/7)*27)}}
 else{c.fillStyle='#9aa58e';c.fillRect(11,11,170,218);for(let a=0;a<3;a++){let x=47+a*48;c.fillStyle=['#d1a076','#ba8566','#e1b792'][a];c.beginPath();c.arc(x,91+a%2*12,22,0,7);c.fill();c.fillStyle=['#85645b','#5f7f71','#bc965c'][a];c.beginPath();c.ellipse(x,160+a%2*12,27,46,0,0,7);c.fill();}}});
 plane(q,0,0,.08,w,h,t);return q;}
 function clock(p,x,y,z){let q=g(p);q.position.set(x,y,z);let t=texture(160,160,(c,W,H)=>{c.fillStyle='#efe3ca';c.beginPath();c.arc(80,80,79,0,7);c.fill();c.fillStyle='#5e554f';c.textAlign='center';c.font='bold 15px Arial';for(let j=0;j<12;j++){let a=j*Math.PI/6;c.fillText(j||12,80+Math.sin(a)*59,85-Math.cos(a)*59)}c.strokeStyle='#52453c';c.lineWidth=5;c.beginPath();c.moveTo(80,80);c.lineTo(48,63);c.moveTo(80,80);c.lineTo(98,35);c.stroke();});let rim=cyl(q,0,0,0,1,1,.17,0x725d50);rim.rotation.x=Math.PI/2;let o=mesh(q,new T.CircleGeometry(.88,32),M(0xffffff,{map:t}),0,0,.10);}
 function sideStand(p,x,z,col){let q=g(p);q.position.set(x,0,z);for(let s of [-1,1])for(let t of [-1,1])box(q,s*.64,.56,t*.39,.13,1.12,.13,0x685344);box(q,0,1.18,0,1.65,.16,1.16,col);box(q,0,.45,0,1.45,.10,1.02,col);return q;}
 function book(p,x,y,z,col,w=.53){box(p,x,y,z,w,.11,.67,col);box(p,x,y+.006,z+.005,w*.91,.07,.68,0xdad0b4);}
 const ext=g(),rooms={a:g(),b:g(),g:g()},practicals=[];
 function houseDress(x,z,yaw,idx){let q=g(ext);q.position.set(x,0,z);q.rotation.y=yaw;
  const colors=[0x997c65,0x497a77,0xb9a18b];let cl=colors[idx%3];box(q,0,1.22,4.71,10.30,2.18,.085,cl);box(q,0,2.36,4.78,10.3,.13,.09,0xd4c5a1);
  // Preserve doors and glazed openings or cover only the empty lower facade.
  box(q,0,1.18,4.82,2.98,2.20,.08,0x88694e);
  for(let j of [-1,1]){box(q,j*3.4,3.25,4.88,2.52,.16,.29,0xc7b69a);box(q,j*3.4,5.86,4.90,2.69,.14,.35,0x776c5e);}
  box(q,0,.49,6.33,3.0,.12,1.12,0x8d8365);for(let j=0;j<10;j++)box(q,0,.56,5.89+j*.09,2.65,.013,.025,0xb8a280);
  potCluster(q,-5.35,5.88);potCluster(q,5.40,5.65);
    // House number and simple porch clutter, distinct each resident.
  let plate=texture(128,64,(c,W,H)=>{c.fillStyle='#485955';c.fillRect(0,0,W,H);c.strokeStyle='#cfccb1';c.strokeRect(4,4,W-8,H-8);c.textAlign='center';c.fillStyle='#fff1cf';c.font='bold 37px Arial';c.fillText(['12','17','08'][idx],64,46)});box(q,-1.98,4.5,4.76,.85,.48,.12,0x604c40);plane(q,-1.98,4.50,4.83,.78,.40,plate);
  let bench=g(q);bench.position.set(-3.20,.0,5.53);box(bench,0,.89,.18,2.03,.13,.72,0x927655);for(let t of [-.77,.77])box(bench,t,.42,.18,.14,.85,.53,0x6d5944);if(idx===0){box(bench,.40,1.09,.19,.54,.28,.47,0x8f7e62);box(bench,.40,1.25,.19,.55,.05,.48,0xccb38e);}else {ell(bench,-.35,1.08,.16,.43,.18,.27,0x77927b);}
  // porch sconce, downspout, two hanging planters
  for(let j of [-1,1]){let s=g(q);s.position.set(j*2.36,5.15,4.97);box(s,0,.08,0,.38,.55,.34,0x5e564e);let bm=M(0xffd6a2,{emissive:0xda842f,emissiveIntensity:.15});box(s,0,-.09,.22,.32,.36,.15,bm);practicals.push(bm);}
  beam(q,[4.94,6.4,4.73],[4.94,.35,4.73],.085,0x757e78);
  for(let j=0;j<4;j++){box(q,-5.1+j*.55,.14,7.07,.46,.19,.65,0x9b9380)}
 }
 [[-13.7,-6.3,0],[-13.5,23.4,Math.PI],[17,-7.9,0]].forEach((a,i)=>houseDress(...a,i));
 // roadside verges, garden borders and small plants. Do not block camera across road.
 for(let e of [-1,1]){let z=e<0?1.5:23.4;for(let x of [-31,-26,25,30]){box(ext,x,.04,z,4.1,.08,3.0,0x5e7450);for(let j=0;j<3;j++)plant(ext,x-1.25+j*1.3,z+.25,.64+(j%2)*.18,0x9c785f,1);}}
 for(let x of [-26,-22,23,27])for(let z of [-11,25]){let q=g(ext);q.position.set(x,0,z);box(q,0,.28,0,4.1,.56,.45,0xaca58b);for(let j=0;j<6;j++)box(q,-1.72+j*.69,.83,0,.10,.85,.13,0x686e69);box(q,0,1.18,0,3.95,.105,.12,0x686e69);}
 // Roadside drainage strips, seams and patch repairs.
 for(let z of [5.38,19.58]){box(ext,0,.03,z,47,.06,.45,0x666962);for(let x=-22;x<24;x+=2.8){box(ext,x,.08,z,.55,.035,.47,0x77786e);for(let j=0;j<4;j++)box(ext,x-.18+j*.12,.106,z,.045,.008,.38,0x454a49)}}
 for(let j=0;j<16;j++){let x=-22+(j*9.61)%45,z=7.45+(j*3.67)%10;let q=box(ext,x,.018,z,1.15+(j%3)*.46,.025,.38+(j%4)*.11,j%2?0x4b4b53:0x41434b);q.rotation.y=.1*Math.sin(j)}
 // Poles and overhead cable are out of the shot-reverse-shot center.
 for(let x of [-26,24]){cyl(ext,x,5.2,3.15,.14,.22,10.4,0x77776f);box(ext,x,9.63,3.15,1.5,.16,.18,0x4b4b47);beam(ext,[x,9.1,3.1],[x,9.1,5.3],.065,0x797e7e);box(ext,x,9.03,5.32,.75,.18,.68,0x606e70);let l=M(0xe4c993,{emissive:0xe6b75b,emissiveIntensity:.35});box(ext,x,8.91,5.32,.57,.06,.53,l);practicals.push(l);}
 for(let j=0;j<16;j++){let x=-26+j*50/16,xx=x+50/16;let yy=x=>9.8-1.9*Math.sin((x+26)/50*Math.PI);for(let z of [2.85,3.47])beam(ext,[x,yy(x),z],[xx,yy(xx),z],.025,0x343737);}
 // Small shop-front plant pots and broom beside the pillars, away from the actors.
 plant(ext,-11.6,-.6,.91,0xb69166,1);plant(ext,-17.5,.5,.92,0x79928c,1);plant(ext,-10.1,20.0,.88,0x98765e,1);plant(ext,-18.0,19.7,.74,0xc49b75,1);plant(ext,8.2,1.1,.85,0x96725b);plant(ext,-7.8,1.55,.84,0x608274);plant(ext,-7.03,1.88,.62,0xc59f62,1);
 for(let [x,z] of [[-8.7,1.3],[8.7,1.2]]){box(ext,x,.19,z,1.4,.38,.65,0x9b8c71);}
 for(let [id,p] of Object.entries(rooms)){
  const grandma=id==='g',a=id==='a',palette=grandma?['#9c737d','#e9c8ac']:a?['#6d8277','#d9c197']:['#876b60','#debc92'];
  rug(p,grandma?-.0:0,grandma?0:1.25,grandma?6.1:5.25,grandma?8.3:4.6,...palette);
  // Raised skirting and colour band give the room depth without opaque foreground panels.
  for(let k=0;k<8;k++)box(p,-8.72+k*2.45,2.74,-7.89,2.37,.09,.07,grandma?0xa38483:a?0x8b9b84:0xb18e73);
  for(let s of [-1,1]){box(p,-4.2+s*2.31,5.2,-7.12,.57,4.06,.09,grandma?0xa97d88:a?0x7d9486:0xae886e);for(let j=0;j<5;j++)box(p,-4.2+s*(2.03+j*.12),5.15,-7.035,.07,3.94,.075,grandma?0xc3989b:a?0x9cb19c:0xc8a58d);}
  clock(p,grandma?2.6:(a?-1.15:1.8),7.62,-7.52);print(p,grandma?-.3:8.02,5.72,-7.48,1.55,1.97,'land');
  print(p,grandma?8.96:-9.39,5.48,-3.8,1.95,2.45,grandma?'family':'calendar',grandma?-Math.PI/2:Math.PI/2);
  print(p,grandma?8.96:-9.39,5.48,-.8,1.65,2.0,'land',grandma?-Math.PI/2:Math.PI/2);
    // Family rooms have different soft furnishings, wall colours and personal objects.
  if(!grandma){let sx=a?-5:4.6,sz=a?-4.6:-3.8;for(let j=0;j<3;j++){let c=a?[0xc6ae70,0x678f84,0xcfc1a0][j]:[0x9e6558,0xbda57e,0x718681][j];let q=ell(p,sx-1.9+j*1.5,2.2,sz-.1,.58,.53,.27,c);q.rotation.z=(j-1)*.18;}
  // Colourful fabric draped across the sofa arm, visible behind the seated player.
  let tx=sx+(a?2.64:-2.64);box(p,tx,1.99,sz+.4,.75,.085,1.39,a?0x517b77:0xb68a61);box(p,tx+(a?-.34:.34),1.62,sz+.4,.09,.70,1.39,a?0x517b77:0xb68a61);for(let j=0;j<5;j++)box(p,tx,2.043,sz-.15+j*.25,.76,.012,.022,0xd9c6a0);
  let shelfX=a?.4:-3.0;box(p,shelfX,3.63,-7.27,2.65,.16,.68,0x8b6d54);for(let j=0;j<5;j++){box(p,shelfX-1.01+j*.26,4.10,-7.12,.21,.80+(j%2)*.19,.46,[0x97775c,0x6d8c86,0xb39b72,0x9e5e51][j%4])}cyl(p,shelfX+.76,3.98,-7.16,.24,.18,.54,0xba995e);
  }
  if(!grandma){let s=sideStand(p,a?-6.9:6.9,-.75,a?0x846e52:0x8e6d54);book(s,-.22,1.34,-.19,0xae7e51);book(s,-.22,1.45,-.19,0x587b77);book(s,-.22,1.56,-.19,0x895d4e);cyl(s,.48,1.41,.12,.21,.18,.32,0xe0cdb6);cyl(s,.48,1.58,.12,.19,.19,.02,0x573a28);
  plant(p,a?-8.2:8.0,-5.8,.83,0xa87d5b,1);
  // Low shelf with everyday books and woven storage basket, no obstruction.
  let q=g(p);q.position.set(a?7.2:-7.4,0,-.9);box(q,0,.15,0,1.6,.30,1.15,0x7c674d);box(q,0,.9,0,1.6,.12,1.15,0x8d7456);for(let x of [-.72,.72])box(q,x,.52,0,.12,.8,1.0,0x6f5a47);for(let j=0;j<5;j++)box(q,-.52+j*.23,.58,-.12,.17,.53,.56,[0x9e6954,0x78958a,0xbdab81][j%3]);}
  else{plant(p,-6.5,4.0,.94,0xaa8264,1);let q=sideStand(p,-4.3,-3.1,0x957b5c);book(q,0,1.38,.08,0xb98e6d);book(q,0,1.49,.08,0x788e79);box(q,.36,1.38,-.32,.35,.25,.22,0xd3c1a4);let b=g(p);b.position.set(5.5,0,1.6);cyl(b,0,.46,0,.62,.47,.91,0xa28a62);for(let j=0;j<8;j++)cyl(b,0,.1+j*.1,0,.62-j*.006,.62-j*.006,.035,0xc0a77a);ell(b,.18,.93,.1,.42,.22,.35,0xc6a0aa);}
 }
 function update(zone){ext.visible=zone==='day'||zone==='night';for(let k in rooms)rooms[k].visible=zone===k;for(let m of practicals)m.emissiveIntensity=zone==='night'?.75:.07;}
 return {update,ext,rooms};
}



