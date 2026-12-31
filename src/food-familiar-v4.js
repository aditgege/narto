// Food Familiar V4 — one continuous ghost volume, no primate anatomy.
const spiritV4Designs={
 gold:{skin:0xe6be65,light:0xffdd97,head:[.85,1.08,.70],bend:.43,flare:1,label:'WUJUD AWAL'},
 ember:{skin:0xe45e48,light:0xff9d67,head:[.93,.96,.70],bend:.53,flare:1.13,label:'SEBLAK'},
 bakso:{skin:0xb5835f,light:0xe2bb87,head:[.99,.97,.85],bend:.32,flare:1.06,label:'BAKSO'},
 violet:{skin:0xa88bd4,light:0xcbb8f5,head:[.70,1.18,.63],bend:-.48,flare:.95,label:'VARIAN UNGU'}
};
function foodFamiliarV4(T,world,kind='gold'){
 const cfg=spiritV4Designs[kind]||spiritV4Designs.gold,root=new T.Group(),anatomy=new T.Group();root.add(anatomy);world.add(root);root.name='food_familiar_v4_'+kind;
 const mat=new T.MeshStandardMaterial({color:cfg.skin,roughness:.47,metalness:0,emissive:cfg.skin,emissiveIntensity:.06});
 const geo=new T.SphereGeometry(1,64,48),p=geo.attributes.position;
 // Continuous mass: widest at the lower cheek; taper smoothly into a curled floating wisp.
 const [w,h,d]=cfg.head;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(y+1)*.5;
  const tail=Math.pow(Math.max(0,(.51-u)/.51),2.35);
  const width=1.05+.13*Math.sin(Math.PI*u)+.07*u;
  const k=T.MathUtils.clamp((.44-u)/.44,0,1);const taper=1-.78*k*k*(3-2*k);
  p.setXYZ(i,x*w*width*taper+cfg.bend*tail,(y+.10*Math.pow((1-y)*.5,3))*h+.10,z*d*width*taper-.22*tail);
 }
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const body=new T.Mesh(geo,mat);anatomy.add(body);
 // Two swept horns, fused at their roots.
 const hornMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.60,vertexColors:true});
 const horns=[];
 for(const side of [-1,1]){
  const height=kind==='ember'?.48:kind==='violet'?.42:kind==='bakso'?.32:.39;
  const points=new T.CatmullRomCurve3([new T.Vector3(side*w*.49,h*.77+.10,-.045),new T.Vector3(side*w*.59,h*.95+.10,-.045),new T.Vector3(side*w*.66,h*.95+.10+height*.60,-.08),new T.Vector3(side*w*.60,h*.95+.10+height,-.10)]);
  const pos=[],colors=[],idx=[],baseR=w*.19,steps=28,sides=26;
  const base=new T.Color(cfg.skin).multiplyScalar(.66),tip=new T.Color(cfg.light);
  for(let j=0;j<=steps;j++){
   let u=j/steps,c=points.getPoint(u),t=points.getTangent(u).normalize(),n=new T.Vector3(0,0,1).cross(t).normalize(),b=t.clone().cross(n).normalize(),r=Math.max(.005,baseR*Math.pow(1-u,.78));
   const col=base.clone().lerp(tip,Math.pow(u,1.2)*.9);
   for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2,v=c.clone().addScaledVector(n,r*Math.cos(a)).addScaledVector(b,r*Math.sin(a));pos.push(v.x,v.y,v.z);colors.push(col.r,col.g,col.b);if(j<steps){let m=j*sides+i,k=j*sides+(i+1)%sides;idx.push(m,k,m+sides,k,k+sides,m+sides)}}
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(idx);geom.computeVertexNormals();const horn=new T.Mesh(geom,hornMat);anatomy.add(horn);horns.push(horn);
 }

 // Squishy flippers, no ears, fingers, jaw, nose or belly patch.
 const arms=[];
 for(let s of [-1,1]){
  const a=new T.Group();a.position.set(s*w*.76,-h*.19,0);
  const g=new T.SphereGeometry(1,32,24),q=g.attributes.position;
  for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);q.setXYZ(i,x*.19*(1+.17*y)+s*.055*(1-y),y*.32,z*.17)}
  g.computeVertexNormals();const flipper=new T.Mesh(g,mat);flipper.position.set(s*.10,-.13,.04);a.add(flipper);anatomy.add(a);arms.push({a,s});
 }
 // Original 2D feature system, projected onto the real continuous volume.
 root.updateWorldMatrix(true,true);
 const face=createHybridFace2D(T,anatomy,[body],{kind:'cyclopsSpirit',skinColor:'#'+cfg.skin.toString(16).padStart(6,'0'),bounds:{left:-w*.86,right:w*.86,top:h*.71+.1,bottom:-h*.37+.1}});
 face.setEnabled(true);
 let tone=kind;
 function setColor(input){const next=input===0xe8b848?'gold':input===0x4c321c?'silhouette':input===0xe35a45?'ember':input===0xb07b50?'bakso':input===0x9577cf?'violet':kind;if(next===tone)return;tone=next;const c=spiritV4Designs[next];mat.color.set(c?c.skin:0x61432f);mat.emissive.copy(mat.color);for(let horn of horns){let ca=horn.geometry.attributes.color,base=new T.Color(c?c.skin:0x61432f).multiplyScalar(.66),tip=new T.Color(c?c.light:0x715139);for(let i=0;i<ca.count;i++){let u=Math.floor(i/26)/28,cl=base.clone().lerp(tip,Math.pow(u,1.2)*.9);ca.setXYZ(i,cl.r,cl.g,cl.b)}ca.needsUpdate=true}face.setEnabled(next!=='silhouette')}
 function update(t,energy=0,speech=0,emotion=null,viseme=null){
  energy=T.MathUtils.clamp(energy,0,1);speech=T.MathUtils.clamp(speech,0,1);
  anatomy.position.y=.085*Math.sin(t*3.4);anatomy.rotation.z=.06*Math.sin(t*2.7)-energy*.055;anatomy.rotation.x=.045*Math.cos(t*2.2);
  const squash=.04*Math.sin(t*4.0)+.045*energy;anatomy.scale.set(1+squash,1-squash*.8,1+squash*.5);
  for(const {a,s} of arms){a.rotation.z=s*(.34+.7*energy+.12*Math.sin(t*5+s));a.rotation.x=-.15-energy*.23+.12*Math.cos(t*4+s)}
  mat.emissiveIntensity=tone==='silhouette'?0:.035+.075*energy;
  face.update({emotion:emotion||(energy>.65?'angry':'neutral'),viseme:viseme||(speech>.12?'A':'REST'),open:speech,lookX:.11*Math.sin(t*1.7),lookY:0,blink:Math.pow(Math.max(0,Math.sin(1.2+t*1.21)),80),t})
 }
 update(0);return {root,kind,design:cfg,update,setColor,faceRig:{parent:anatomy,surfaces:[body],hidden:[]},face};
}





