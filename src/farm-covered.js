// Original covered farmer costume for JOJO MART. No exposed anatomy; animated sleeves and planted boots.
function createFarmCovered(T,world){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),grp=p=>{let g=new T.Group();p.add(g);return g},root=grp(world);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,...o}),plastic=M(0x272b32,{roughness:.49,metalness:.04}),fold=M(0x42464c,{roughness:.50,metalness:.04}),dark=M(0x171b20,{roughness:.59}),tape=M(0x8c8371,{roughness:.85}),paper=M(0xa17c4e,{roughness:.95}),paperLight=M(0xba9867),paperDark=M(0x775438),clearTape=M(0xd6b586,{roughness:.56}),wood=M(0x93663c),iron=M(0x5d676a,{roughness:.48,metalness:.35}),ironEdge=M(0x9aa1a0,{roughness:.4,metalness:.35});
 const mesh=(p,g,m,x=0,y=0,z=0)=>{let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a};
 const box=(p,m,w,h,d,x=0,y=0,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function wrinkled(p,m,x,y,z,sx,sy,sz,seed){let g=new T.SphereGeometry(1,18,14),a=g.attributes.position;
  for(let i=0;i<a.count;i++){let xx=a.getX(i),yy=a.getY(i),zz=a.getZ(i),theta=Math.atan2(zz,xx),r=1+.065*Math.sin(theta*7+yy*8+seed)+.041*Math.sin(theta*11-yy*13+seed*2);a.setXYZ(i,xx*r,yy*(1+.026*Math.sin(theta*5+seed)),zz*r);}
  g.computeVertexNormals();const o=mesh(p,g,m,x,y,z);o.scale.set(sx,sy,sz);return o;}
 const torso=grp(root),sack=wrinkled(torso,plastic,0,2.05,0,.91,.98,.71,2);
 // Irregular glossy folds and silhouette, tying all sections together visually.
 for(let j=0;j<6;j++){let q=j*Math.PI/3;let f=wrinkled(torso,fold,.69*Math.cos(q),2.06+.13*Math.sin(j*2),.51*Math.sin(q),.13,.73,.11,j+4);f.rotation.y=-q;f.rotation.z=.10*Math.sin(q*2);}
 const waist=wrinkled(torso,plastic,0,1.51,0,.72,.30,.57,4);
 // A real rubbish-sack drape: crumpled rectangular pinched foil, uneven bottom hem and tied ears.
 const bagPoints=[];for(let j=0;j<=12;j++){const y=1.20+j*.14;let r=.68+.18*Math.sin(Math.PI*j/12);bagPoints.push(new T.Vector2(r,y));}const bagGeo=new T.LatheGeometry(bagPoints,24);let pp=bagGeo.attributes.position;for(let i=0;i<pp.count;i++){let x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),a=Math.atan2(z,x),d=.10*Math.sin(a*8+y*13)+.048*Math.cos(a*19-y*5);pp.setXYZ(i,x*(1+d),y+(y<1.37?.14*Math.sin(a*7):0),z*.83*(1+d));}bagGeo.computeVertexNormals();mesh(torso,bagGeo,plastic);for(let s of [-1,1]){let m=wrinkled(torso,fold,s*.23,2.91,-.04,.28,.19,.24,57+s);m.rotation.z=s*.6;let tail=box(torso,dark,.19,.41,.085,s*.43,2.85,-.12);tail.rotation.z=s*.73;}
 let collar=wrinkled(torso,dark,0,2.89,0,.40,.30,.35,5);box(torso,tape,.76,.085,.60,0,2.97,0);
 const head=grp(torso);head.position.set(0,3.93,0);box(head,paper,2.00,2.10,1.80,0,0,0);
 // Panels, tape seams, torn weathered corners and opaque dark side slots; no face.
 box(head,paperLight,1.96,.045,1.79,0,1.066,0);box(head,paperDark,.035,2.05,1.74,-1.016,0,0);box(head,paperLight,.035,2.05,1.74,1.016,0,0);
 box(head,clearTape,.23,.026,1.81,0,1.096,0);box(head,clearTape,.23,1.01,.025,0,.61,.916);box(head,clearTape,.23,.56,.025,0,-.77,-.916);
 for(let s of [-1,1]){box(head,paperDark,.018,.09,1.72,s*1.04,-.75,0);box(head,paperDark,.018,.09,1.72,s*1.04,.79,0);box(head,dark,.023,.17,.37,s*1.037,.29,.25);for(let i=0;i<3;i++)box(head,paperDark,.012,.03,.36,s*1.052,-.36-i*.07,-.45);}
 for(let i=0;i<5;i++)box(head,paperDark,.46,.026,.028,-.54,-.48-i*.073,.91);box(head,paperLight,.48,.31,.028,.57,-.62,.91);
 // Real sleeve shapes along a moving two-segment IK chain.
 const limbs=[];
 function sleeve(p,id,r1,r2){let a=wrinkled(p,plastic,0,0,0,r1,.50,r1,id),b=wrinkled(p,plastic,0,0,0,r2,.50,r2,id+1),j=wrinkled(p,fold,0,0,0,r1*.85,r1*.85,r1*.85,id+2);return {a,b,j}}
 const arms=[sleeve(torso,11,.29,.25),sleeve(torso,21,.29,.25)];const mittens=[wrinkled(torso,dark,0,0,0,.26,.27,.23,31),wrinkled(torso,dark,0,0,0,.26,.27,.23,32)];
 const feet=[],legs=[];
 for(let s of [-1,1]){legs.push(sleeve(root,40+s*3,.35,.29));const boot=grp(root);wrinkled(boot,dark,0,.20,.13,.35,.23,.53,42+s);wrinkled(boot,plastic,0,.44,-.05,.32,.39,.32,48+s);box(boot,tape,.57,.055,.57,0,.58,-.05);feet.push(boot);}
 const wristTies=mittens.map((m,i)=>{let g=grp(m);g.scale.set(1/.26,1/.27,1/.23);let bow=grp(g);box(bow,tape,.26,.07,.30,0,.14,0);let left=box(bow,plastic,.15,.29,.06,-.18,.15,.06);left.rotation.z=-.65;let right=box(bow,fold,.14,.24,.06,.18,.16,.03);right.rotation.z=.54;return g;});
 const tool=grp(root);mesh(tool,new T.CylinderGeometry(.059,.075,2.72,15),wood,0,.42,0);mesh(tool,new T.CylinderGeometry(.095,.09,.26,16),dark,0,1.69,0);
 const blade=grp(tool);blade.position.set(0,1.78,0);box(blade,iron,.62,.15,.63,0,.02,.31);box(blade,ironEdge,.65,.035,.16,0,.02,.65);box(blade,iron,.25,.20,.25,0,-.02,0);
 function link(obj,a,b,r){let d=b.clone().sub(a);obj.position.copy(a).lerp(b,.5);obj.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());obj.scale.set(r,d.length()*.57+r*.11,r);}
 function bend(shoulder,wrist,pole,L=.74,M=.68){let d=wrist.clone().sub(shoulder),D=d.length(),axis=d.clone().normalize(),safe=Math.min(L+M-.015,Math.max(.23,D));
   if(D>safe)wrist=shoulder.clone().addScaledVector(axis,safe);
   let a=(L*L-M*M+safe*safe)/(2*safe),h=Math.sqrt(Math.max(0,L*L-a*a)),p=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize();return {wrist,elbow:shoulder.clone().addScaledVector(axis,a).addScaledVector(p,h)}}
 function poseLeg(j,s,lean){let a=V(s*.46,1.54,0),b=V(s*.49,.87,.15+lean*.15),c=V(s*.52,.40,-.03);link(legs[j].a,a,b,.35);link(legs[j].b,b,c,.30);legs[j].j.position.copy(b);feet[j].position.set(s*.52,0,-.03)}
 function work(time,mode='work',progress=0){
  const moving=mode==='work',wave=mode==='wave';
  let phase=((time*1.12)%1+1)%1,cycle=phase<.57?phase/.57:(1-phase)/.43;
  let lift=moving?Math.pow(Math.max(0,Math.sin(Math.PI*.5*cycle)),1.36):0;
  const waveAmount=wave?Math.sin(Math.PI*Math.min(1,progress*1.35))**.5:0;
  const lean=.13+.17*(1-lift);torso.rotation.x=lean*.32;torso.position.y=-.09*(1-lift);head.rotation.x=-.08+lift*.04;head.rotation.y=wave?-.11:0;
  for(let j=0;j<2;j++)poseLeg(j,j?1:-1,lean);
  // Shaft angle: raise, strike soil, recover. Both covered mittens meet the shaft.
  let theta=2.58-1.61*lift,dir=V(0,Math.cos(theta),Math.sin(theta)),pivot=V(.06,1.64+.48*lift,.74+.10*lift);
  if(wave){theta=2.5;dir=V(.18,Math.cos(theta),Math.sin(theta)).normalize();pivot=V(-.43,1.59,.68)}
  tool.position.copy(pivot);tool.quaternion.setFromUnitVectors(V(0,1,0),dir);torso.updateMatrixWorld(true);root.updateMatrixWorld(true);
  let max=0;for(let j=0;j<2;j++){let s=j?1:-1,worldTarget=root.localToWorld(pivot.clone().addScaledVector(dir,j?.10:-.43));let local=torso.worldToLocal(worldTarget);
   if(wave&&j===1)local=V(.95+.20*Math.sin(time*12),2.92+.39*waveAmount,.29+.12*Math.cos(time*12));const shoulder=V(s*.66,2.55,.05);const q=bend(shoulder,local,V(s*.80,-.1,.32));max=Math.max(max,q.wrist.distanceTo(shoulder));link(arms[j].a,shoulder,q.elbow,.29);link(arms[j].b,q.elbow,q.wrist,.26);arms[j].j.position.copy(q.elbow);mittens[j].position.copy(q.wrist);mittens[j].rotation.set(.1,0,-s*.2);}
  return {max,phase,lift};
 }
 root.position.set(14.3,0,-4.0);root.rotation.y=.15;return {root,work,head,torso,tool};
}


