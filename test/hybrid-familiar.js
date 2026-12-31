// JOJO MART - food familiars v2. Original sculpted spectral creatures, reusable shared rig.
// +Z looks forward. Parent origin at center; no ring, human-like nudity, or external asset.
const foodFamiliarV2Designs={
 gold:{skin:0xd6b681,belly:0xf0d8a8,shade:0x9d795b,cheek:0xd28c74,eyes:0x674536,head:[.77,.74,.67],body:[.63,.62,.53],limb:1.0,label:'Wujud awal'},
 ember:{skin:0xd65b45,belly:0xf0a17b,shade:0x98392e,cheek:0xbb362d,eyes:0x764224,head:[.82,.59,.64],body:[.53,.54,.45],limb:.97,label:'Seblak'},
 bakso:{skin:0xa57552,belly:0xd6a57a,shade:0x754b36,cheek:0xba805f,eyes:0x403128,head:[.87,.74,.74],body:[.79,.67,.62],limb:1.13,label:'Bakso'},
 violet:{skin:0x9b83bb,belly:0xd4c2e4,shade:0x685583,cheek:0xb47aa6,eyes:0x534072,head:[.64,.82,.58],body:[.49,.70,.45],limb:.98,label:'Varian ungu'}
};
function foodFamiliar(T,world,kind){
 const cfg=foodFamiliarV2Designs[kind]||foodFamiliarV2Designs.gold;
 const root=new T.Group();root.name='food_familiar_v2_'+kind;world.add(root);
 const anatomy=new T.Group();root.add(anatomy);
 const mat=(v,opts={})=>new T.MeshStandardMaterial({color:v,roughness:.68,metalness:0,...opts});
 const skin=mat(cfg.skin,{roughness:.56}),belly=mat(cfg.belly,{roughness:.67}),shade=mat(cfg.shade,{roughness:.72}),cheek=mat(cfg.cheek,{roughness:.72}),sclera=mat(0xffead3,{roughness:.28}),iris=mat(cfg.eyes,{roughness:.28}),black=mat(0x251b28,{roughness:.29}),mouthMat=mat(0x391f24,{roughness:.56}),teeth=mat(0xffebcd,{roughness:.5}),tongueMat=mat(0xb84d53,{roughness:.63}),glint=new T.MeshBasicMaterial({color:0xfff7ea});
 const sphere=new T.SphereGeometry(1,28,20);
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function mesh(parent,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
 function ell(parent,m,x,y,z,sx,sy,sz){const a=mesh(parent,sphere,m,x,y,z);a.scale.set(sx,sy,sz);return a}
 function group(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 function tube(parent,m,r,points,segments=16){return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),segments,r,8,false),m)}
 function sculpt(parent,m,x,y,z,dims,mode){
  const geo=new T.SphereGeometry(1,42,30),a=geo.attributes.position;const [W,H,D]=dims;
  for(let i=0;i<a.count;i++){let X=a.getX(i),Y=a.getY(i),Z=a.getZ(i); let scaleX=mode==='head'?1+.075*(1-Y)*.5:1-.17*Y;let cheekBump=mode==='head'?(.075*Math.exp(-Math.pow((Y+.17)/.4,2))*Math.max(0,Z)*Math.abs(X)):0;let front=mode==='head'?1+.04*Math.cos(X*3):1+.12*Math.max(0,-Y)*Math.max(0,Z);a.setXYZ(i,X*W*scaleX,Y*H,Z*D*front+cheekBump)}
  geo.computeVertexNormals();return mesh(parent,geo,m,x,y,z)
 }
 const bodyRoot=group(anatomy,0,-.40,.02),body=sculpt(bodyRoot,skin,0,0,0,cfg.body,'body');
 // Soft belly patch is shallow and fused to the body rather than a floating medallion.
 const patch=ell(bodyRoot,belly,0,-.09,cfg.body[2]*.80,cfg.body[0]*.72,cfg.body[1]*.72,.13);
 const dimple=ell(bodyRoot,shade,0,-.30,cfg.body[2]+.035,.045,.036,.020);
 const lower=group(bodyRoot,0,-.40,-.10);
 // A single tapering spectral lower body, fused to the belly: no humanoid legs.
 const swing=kind==='violet'?-.37:kind==='bakso'?.30:.46;
 const tailCurve=new T.CatmullRomCurve3([v(0,.06,0),v(swing*.12,-.25,-.05),v(swing*.48,-.47,-.10),v(swing,-.61,-.18),v(swing*1.25,-.49,-.24)]);
 const radius=[cfg.body[0]*.68,cfg.body[0]*.54,.22,.095,.012],tailGeo=new T.BufferGeometry(),positions=[],indices=[];
 for(let j=0;j<=24;j++){let u=j/24,center=tailCurve.getPoint(u),tan=tailCurve.getTangent(u).normalize(),side=v(0,0,1).cross(tan).normalize(),bin=tan.clone().cross(side).normalize(),j0=Math.min(3,Math.floor(u*4)),r=T.MathUtils.lerp(radius[j0],radius[j0+1],u*4-j0);for(let k=0;k<20;k++){let an=k*Math.PI*2/20,q=center.clone().addScaledVector(side,Math.cos(an)*r).addScaledVector(bin,Math.sin(an)*r*.84);positions.push(q.x,q.y,q.z);if(j<24){let a=j*20+k,b=j*20+(k+1)%20,c=a+20,d=b+20;indices.push(a,b,c,b,d,c)}}}
 tailGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));tailGeo.setIndex(indices);tailGeo.computeVertexNormals();mesh(lower,tailGeo,skin);
 // Stubby spectral legs, rounded feet and toes; visible in front, side and back.
 const legs=[];for(let s of [-1,1]){
  const g=group(bodyRoot,s*.27,-.47,.02);ell(g,skin,0,-.12,0,.20,.29,.20);ell(g,skin,.02*s,-.32,.14,.22,.14,.30);for(let k=0;k<3;k++)ell(g,skin,-.13+k*.13,-.32,.34,.085,.080,.10);g.rotation.z=-s*.10;g.visible=false;legs.push(g)
 }
 const arms=[];for(let s of [-1,1]){
  const a=group(bodyRoot,s*(cfg.body[0]*.80),.23,.02);
  ell(a,skin,s*.10,-.06,0,.19,.29,.21).rotation.z=s*.31;
  ell(a,skin,s*.21,-.24,.075,.168,.26,.18).rotation.z=-s*.25;
  const hand=group(a,s*.23,-.46,.14);ell(hand,skin,0,0,0,.185,.17,.135);
  for(let j=0;j<3;j++)ell(hand,skin,-.13+j*.115,-.115,.055,.072,.105,.086);ell(hand,skin,-s*.15,.025,.08,.08,.105,.09);
  arms.push({g:a,side:s,hand});
 }
 const neck=ell(anatomy,skin,0,.15,-.035,.34,.29,.34);
 const headRoot=group(anatomy,0,.50,-.025),head=sculpt(headRoot,skin,0,0,0,cfg.head,'head');
 // Jaw and cheeks are sculpted in the same color. Puffy cheeks, tiny flat nose and uneven facial features.
 ell(headRoot,skin,0,-.31,.22,.53,.34,.45);
 for(let s of [-1,1]){
  ell(headRoot,skin,s*.45,-.16,.38,.19,.21,.19);
  const ear=group(headRoot,s*(cfg.head[0]*.91),-.025,-.015);ear.rotation.z=-s*.45;ear.rotation.y=-s*.22;let eSize=kind==='bakso'?.56:kind==='violet'?.77:.67;ell(ear,skin,s*.06,.02,0,.23*eSize,.32*eSize,.14);ell(ear,cheek,s*.09,.025,.095,.13*eSize,.20*eSize,.052);
  ell(headRoot,cheek,s*.45,-.20,.60,.14,.085,.036).rotation.z=-s*.20
 }
 const eyeGroups=[];for(let i=0;i<2;i++){
  const s=i?1:-1,x=s*.26,y=.08+(i?.018:-.012),z=cfg.head[2]*.82;
  const e=group(headRoot,x,y,z);e.rotation.y=s*.13;
  ell(e,shade,0,-.006,.006,.244,.232,.105);
  const eye=ell(e,sclera,0,0,.049,.205,.202,.125),pupilGroup=group(e,0,-.008,.169);
  ell(pupilGroup,iris,0,0,0,.090,.127,.028);ell(pupilGroup,black,0,0,.018,.050,.088,.022);ell(pupilGroup,glint,-.024,.047,.041,.020,.025,.007);
  const lid=ell(e,skin,0,.150,.097,.224,.102,.127);lid.rotation.z=(i?1:-1)*.12;
  const lowerLid=ell(e,skin,0,-.163,.070,.210,.050,.106);
  const brow=ell(e,shade,0,.252,.052,.213,.046,.070);brow.rotation.z=(i?1:-1)*.1;
  eyeGroups.push({e,eye,pupilGroup,lid,lowerLid,brow,side:s});
 }
 const nose=ell(headRoot,skin,0,-.075,cfg.head[2]*.97,.122,.096,.123);
 ell(headRoot,cheek,-.053,-.106,cfg.head[2]+.077,.024,.018,.016);ell(headRoot,cheek,.053,-.106,cfg.head[2]+.077,.024,.018,.016);
 const mouth=group(headRoot,.045,-.292,cfg.head[2]+.010);mouth.rotation.z=-.09;
 const lip=ell(mouth,cheek,0,0,-.006,.212,.116,.062);
 const opening=ell(mouth,mouthMat,0,.006,.023,.171,.071,.052);
 const jaw=ell(mouth,skin,0,-.095,.02,.18,.065,.055);
 const toothA=ell(mouth,teeth,-.095,.034,.073,.043,.052,.017),toothB=ell(mouth,teeth,-.020,.038,.073,.040,.051,.017);
 const tongue=ell(mouth,tongueMat,.025,-.028,.063,.070,.034,.021);
 // Subtle skin folds make the design bald, awkward, and expressive rather than a smooth emoji.
 const folds=group(headRoot);for(let j=0;j<2;j++){let y=cfg.head[1]*(.52+j*.12),z=cfg.head[2]*Math.sqrt(1-(y/cfg.head[1])**2);tube(folds,shade,.010,[[-.25,y,z-.035],[0,y+.018,z+.009],[.25,y,z-.035]],15)}
 // Distinguishing marks are food texture, not a costume. Ember has spice mottles, bakso coarse freckles.
 const spots=group(headRoot);const count=kind==='bakso'?18:kind==='ember'?11:kind==='violet'?5:3;
 for(let j=0;j<count;j++){let ang=j*2.39996;let Y=.08+.30*Math.sin(j*1.83),X=.40*Math.cos(ang),Z=Math.sqrt(Math.max(.05,1-(X/cfg.head[0])**2-(Y/cfg.head[1])**2))*cfg.head[2];if(Math.abs(X)<.24&&Y<.41)continue;let a=ell(spots,j%3===0?belly:shade,X,Y,Z+.012,.043+.017*(j%3),.038+.015*(j%2),.020);a.rotation.y=X*.6}
 // Pale ghost wisp trails behind the torso; no halo or emoji disc.
 const wisp=group(anatomy,0,-.72,-.31),spiritMat=mat(cfg.belly,{transparent:true,opacity:.45,depthWrite:false,emissive:cfg.belly,emissiveIntensity:.12});
 const wispBits=[];for(let i=0;i<3;i++)wispBits.push(ell(wisp,spiritMat,.025*i,-.09-i*.13,-.18-i*.10,.27-.065*i,.21-.035*i,.24-.045*i));
 let colorMode=kind;function tint(mode){
  const c=foodFamiliarV2Designs[mode]||foodFamiliarV2Designs.gold;skin.color.set(c.skin);belly.color.set(c.belly);shade.color.set(c.shade);cheek.color.set(c.cheek);iris.color.set(c.eyes);spiritMat.color.set(c.belly);spiritMat.emissive.set(c.belly);
  if(mode==='silhouette'){skin.color.set(0x61432f);belly.color.set(0x715139);shade.color.set(0x3a2320);cheek.color.set(0x4d3026)}
  spots.visible=mode!=='gold'&&mode!=='silhouette';
 }
 function setColor(input){const mode=input===0xe8b848?'gold':input===0x4c321c?'silhouette':input===0xe35a45?'ember':input===0xb07b50?'bakso':input===0x9577cf?'violet':kind;if(mode!==colorMode){tint(mode);colorMode=mode}}
 function update(t,energy=0,speech=0){
  energy=Math.min(1,Math.max(0,energy));speech=Math.min(1,Math.max(0,speech));
  root.position.y+=.10*Math.sin(t*3.1+.42);anatomy.rotation.z=.045*Math.sin(t*2.8);
  bodyRoot.scale.set(1+.025*Math.sin(t*4),1-.027*Math.sin(t*4),1+.02*Math.sin(t*4));lower.rotation.z=.09*Math.sin(t*3.8);lower.rotation.x=.07*Math.cos(t*3.4);
  headRoot.rotation.set(.06*Math.sin(t*2.9)-energy*.055,.12*Math.sin(t*1.5),.055*Math.sin(t*2.4+.5));
  for(const a of arms){const s=a.side;a.g.rotation.z=s*(.28+energy*.78+.12*Math.sin(t*5.2+s));a.g.rotation.x=-.13-energy*.32+.15*Math.sin(t*4+s);a.hand.rotation.x=.12*Math.sin(t*5+s)}
  legs.forEach((g,i)=>{g.rotation.x=.13*Math.sin(t*4.6+i*2.3);g.rotation.z=(i?1:-1)*(.08+.18*energy)});
  const blink=Math.pow(Math.max(0,Math.sin(t*1.02+1.9)),36),narrow=.25*energy;
  for(let i=0;i<eyeGroups.length;i++){const o=eyeGroups[i];o.eye.scale.y=.202*(1-.86*blink-.08*narrow);o.pupilGroup.scale.y=1-.85*blink;o.pupilGroup.position.x=.040*Math.sin(t*1.9+i*.1);o.pupilGroup.position.y=-.008-.035*energy;o.lid.position.y=.15-.125*blink-.050*energy;o.lid.scale.y=.102+.07*blink+.025*energy;o.lid.rotation.z=o.side*(.10+.26*energy);o.brow.rotation.z=o.side*(.10+.30*energy);o.brow.position.y=.25-.04*energy;}
  const open=.52+speech*1.28+energy*.19;opening.scale.y=.071*open;lip.scale.y=.116*(.78+.38*open);jaw.position.y=-.095-.055*speech;tongue.visible=speech>.28;toothA.visible=speech>.18;toothB.visible=speech>.50;wisp.rotation.z=.15*Math.sin(t*4);wispBits.forEach((a,i)=>a.position.x=.09*Math.sin(t*4+i*.8));
  skin.emissive.set(colorMode==='silhouette'?0x1a0c09:skin.color);skin.emissiveIntensity=colorMode==='silhouette'?0:.035+.12*energy;
 }
 tint(kind);update(0,.12,.12);return {root,kind,update,setColor,design:cfg,faceRig:{parent:headRoot,surfaces:[head,headRoot.children[1]],hidden:headRoot.children.filter((o,i)=>i>1&&!(o.isGroup&&Math.abs(o.position.x)>.5))}}
}


