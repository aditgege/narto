// Reusable extraterrestrial base anatomy, sharing the existing puppet locomotion,
// gaze, voice visemes and hand/prop rig. Geometry lives in each pooled slot.
const alienBaseDefaults={
 'alien@bumkin':{base:'alien@bumkin',height:87,build:114,head:117,eyeSize:96,shape:'round',hair:'bald',brows:'thick',nose:'small',detail:'none',outfit:'space',rig:{skin:'#e3a8c4',shirt:'#c5dfc9',accent:'#456979',hat:'none',glasses:'none',gear:'none'}},
 'alien@cephalid':{base:'alien@cephalid',height:105,build:85,head:111,eyeSize:107,shape:'long',hair:'bald',brows:'flat',nose:'small',detail:'none',outfit:'space',rig:{skin:'#8bd4b6',shirt:'#dce5e8',accent:'#385567',hat:'none',glasses:'none',gear:'none'}},
 'alien@cyclops':{base:'alien@cyclops',height:86,build:113,head:113,eyeSize:103,shape:'round',hair:'bald',brows:'thick',nose:'small',detail:'none',outfit:'bib',rig:{skin:'#bfa2e4',shirt:'#f1b55e',accent:'#574b7c',hat:'none',glasses:'none',gear:'none'}},
 'alien@insectoid':{base:'alien@insectoid',height:119,build:76,head:101,eyeSize:107,shape:'long',hair:'bald',brows:'flat',nose:'small',detail:'none',outfit:'armor',rig:{skin:'#d7b965',shirt:'#596660',accent:'#383e4e',hat:'none',glasses:'none',gear:'none'}},
 'alien@chronid':{base:'alien@chronid',height:94,build:92,head:108,eyeSize:115,shape:'oval',hair:'bald',brows:'sad',nose:'small',detail:'none',outfit:'space',rig:{skin:'#db9670',shirt:'#657c89',accent:'#35495a',hat:'none',glasses:'none',gear:'none'}},
 'alien@gelatin':{base:'alien@gelatin',height:76,build:141,head:119,eyeSize:111,shape:'round',hair:'bald',brows:'sad',nose:'small',detail:'none',outfit:'tee',rig:{skin:'#74b6db',shirt:'#9c5b91',accent:'#574069',hat:'none',glasses:'none',gear:'none'}}
}
const alienSpeciesNames={'alien@bumkin':'Bumkin','alien@cephalid':'Cephalid Explorer','alien@cyclops':'Cyclops Merchant','alien@insectoid':'Chitin Traveller','alien@gelatin':'Gelatin Drifter','alien@chronid':'Chronid'}
for(const [base,d] of Object.entries(alienBaseDefaults)){
 const {hair,outfit,detail,rig,...body}=d
 const id=base.split('@')[1]
 stylesPack['alien_'+id]=[alienSpeciesNames[base],hair,outfit,detail,rig.shirt,rig.accent,{...rig},{...body}]
}
function buildAlienParts(parts,{T,ball,mat,group,tube}){
 const {K,torso,face,skull,jaw,nose,ears,eyesK,brows,legsK,bodyMesh}=parts;
 const skin=0xd98449,skinMat=new T.MeshStandardMaterial({color:0x8bd4b6,roughness:.68}),darkMat=new T.MeshStandardMaterial({color:0x38635c,roughness:.71});
 const brightMat=new T.MeshStandardMaterial({color:0xc2f5e0,roughness:.54});
 const glossy=new T.MeshStandardMaterial({color:0x172538,roughness:.19,metalness:.1});
 const membrane=new T.MeshStandardMaterial({color:0x75becc,transparent:true,opacity:.62,roughness:.32,depthWrite:false});
 const B=(g,col,x,y,z,a,b=a,c=a)=>ball(g,col,x,y,z,a,b,c);
 const cord=(g,col,r,...points)=>tube(g,col,r,points,14);
 const heads={},bodies={},appendages={};for(const type of Object.keys(alienBaseDefaults)){heads[type]=group(face);bodies[type]=group(torso);appendages[type]=[]}
 const ce=heads['alien@cephalid'],ceBody=bodies['alien@cephalid'];
 for(const s of [-1,1]){
   const fan=group(ce,s*.89,.18,-.08);
   for(let i=0;i<3;i++){
    const y=.18+i*.29,dx=.30+.14*i;
    cord(fan,skinMat,t=>.106*(1-t)+.015,[0,y,0],[s*dx,y+.10,-.047],[s*(dx+.38),y+.37,-.08]);
    const fin=B(fan,brightMat,s*(dx+.15),y+.16,-.035,.16,.28,.085);fin.rotation.z=-s*(.58+.13*i);
   }
   appendages['alien@cephalid'].push({g:fan,angle:s*.06,amp:s*.09,axis:'z'});
 }
 const third=group(ce,0,.59,.90);B(third,darkMat,0,0,-.04,.29,.24,.15);B(third,0xfff7dd,0,0,.03,.245,.19,.095);const thirdPupil=B(third,0x18283b,0,-.015,.121,.083,.10,.03);
 B(ce,brightMat,0,1.15,-.13,.38,.30,.49);
 for(const s of [-1,1]){B(ceBody,darkMat,s*.49,2.53,-.38,.26,.54,.26);B(ceBody,brightMat,s*.49,2.75,-.41,.18,.13,.16)}
 const cy=heads['alien@cyclops'],cyBody=bodies['alien@cyclops'];
 for(const s of [-1,1]){
   const horn=group(cy,s*.69,.62,-.10);
   cord(horn,darkMat,t=>.24*(1-t)+.035,[0,0,0],[s*.29,.34,-.06],[s*.45,.73,.05],[s*.36,.85,.13]);
   B(horn,brightMat,s*.36,.84,.13,.083,.081,.075);
   appendages['alien@cyclops'].push({g:horn,angle:s*.04,amp:s*.04,axis:'z'});
   B(cy,skinMat,s*.86,-.31,-.02,.31,.41,.29);
   B(cy,brightMat,s*.95,-.37,.19,.08,.18,.035);
 }
 B(cyBody,skinMat,0,2.02,-.49,.82,.79,.36);
 for(let i=0;i<3;i++)B(cyBody,brightMat,0,1.58+.31*i,-.79,.23,.095,.035);
 const ins=heads['alien@insectoid'],insBody=bodies['alien@insectoid'];
 for(const s of [-1,1]){
   const antenna=group(ins,s*.40,.82,-.10);
   cord(antenna,darkMat,t=>.092*(1-t)+.026,[0,0,0],[s*.13,.38,0],[s*.43,.71,.17],[s*.52,1.02,.26]);
   B(antenna,brightMat,s*.52,1.02,.26,.105,.133,.100);
   appendages['alien@insectoid'].push({g:antenna,angle:s*.05,amp:s*.15,axis:'z'});
   const mand=group(ins,s*.52,-.45,.43);
   cord(mand,darkMat,t=>.15*(1-t)+.03,[0,0,0],[s*.16,-.20,.21],[s*.07,-.45,.34],[-s*.19,-.40,.39]);
   B(ins,skinMat,s*.75,.26,-.11,.27,.58,.48).rotation.z=s*.22;
   for(let i=0;i<4;i++)B(ins,brightMat,s*(.62-.06*i),.78-.13*i,.46+.07*i,.075,.046,.036);
   let plate=B(insBody,darkMat,s*.36,2.10,-.48,.47,.92,.34);plate.rotation.z=s*.07;
   for(let i=0;i<3;i++)B(insBody,brightMat,s*.40,1.53+.44*i,-.77,.27,.035,.043);
 }
 B(insBody,darkMat,0,1.58,-.73,.52,.53,.42);
 for(let i=0;i<3;i++)B(insBody,skinMat,0,1.4+.17*i,-1.05,.38+.04*i,.085,.14);
 // Chronids have a continuous broad cranial fan, narrow chin and paired
 // mobile sensory vanes. The expressive human eye/lid and mouth rig remains
 // independent from the species' anatomy.
 const ch=heads['alien@chronid'],chBody=bodies['alien@chronid'];
 const chGeo=new T.SphereGeometry(1,64,48),chVert=chGeo.attributes.position;
 for(let i=0;i<chVert.count;i++){
   const x=chVert.getX(i),y=chVert.getY(i),z=chVert.getZ(i);
   const fan=1.0+.50*Math.exp(-Math.pow((y-.36)/.51,2));
   const chin=1-.20*Math.exp(-Math.pow((y+.78)/.37,2));
   const crest=.15*Math.max(0,y)*(1-Math.abs(x));
   chVert.setXYZ(i,x*fan*chin,y*1.16+crest+.10,z*(.91+.035*Math.max(0,y)));
 }
 chVert.needsUpdate=true;chGeo.computeVertexNormals();chGeo.computeBoundingSphere();
 for(const s of [-1,1]){
   const vane=group(ch,s*1.10,.32,-.15);
   cord(vane,skinMat,t=>.25*(1-t)+.035,[0,0,0],[s*.29,.25,-.03],[s*.49,.61,-.20],[s*.43,.93,-.34]);
   const pad=B(vane,darkMat,s*.35,.37,-.05,.185,.36,.085);pad.rotation.z=-s*.42;
   for(let i=0;i<3;i++){
     const y=.19+i*.16;
     B(vane,brightMat,s*(.24+i*.11),y,.025,.09,.045,.032).rotation.z=s*.45;
   }
   appendages['alien@chronid'].push({g:vane,angle:s*.035,amp:s*.11,axis:'z'});
   // Bioluminescent cheek freckles, placed on lateral skin behind the eyes.
   for(let i=0;i<3;i++)B(ch,brightMat,s*(.88+i*.10),-.38+i*.075,.68-i*.055,.070,.039,.032);
   B(chBody,darkMat,s*.43,2.02,-.44,.27,.58,.19);
   for(let i=0;i<3;i++)B(chBody,brightMat,s*.43,1.73+i*.23,-.60,.13,.055,.038);
 }
 B(ch,skinMat,0,1.12,-.34,.29,.37,.37);
 for(let i=0;i<3;i++)B(ch,darkMat,0,.75+i*.19,-.88+i*.18,.155,.07,.06);
 const ge=heads['alien@gelatin'],geBody=bodies['alien@gelatin'];
 B(ge,membrane,0,.28,-.15,1.36,1.14,.93);
 for(let i=0;i<7;i++){const th=i*Math.PI*2/7,dx=Math.cos(th),dz=Math.sin(th);const f=group(ge,dx*1.02,-.25,dz*.64-.07);B(f,skinMat,0,-.12,0,.23,.45,.22).rotation.z=-dx*.32;B(f,brightMat,0,-.43,.04,.095,.14,.09);appendages['alien@gelatin'].push({g:f,angle:0,amp:.11*dx,axis:'z'});}
 for(const s of [-1,1]){const feeler=group(ge,s*.47,.9,-.03);cord(feeler,skinMat,t=>.137*(1-t)+.044,[0,0,0],[s*.15,.36,.07],[s*.38,.51,.11]);B(feeler,brightMat,s*.39,.51,.1,.15,.14,.15);appendages['alien@gelatin'].push({g:feeler,angle:s*.06,amp:.15*s,axis:'z'});}
 B(geBody,skinMat,0,1.78,-.54,.94,.67,.42);
 for(let i=0;i<5;i++)B(geBody,brightMat,(i-2)*.28,1.33,-.46,.16,.23,.15);
 // Bumkin has a continuous two-lobed head, not two intersecting floating balls.
 // Keep the active mouth shader on this custom geometry, including at the cleft.
 const buBody=bodies['alien@bumkin'],originalSkull=skull.geometry;
 const bumGeo=new T.SphereGeometry(1,64,48),verts=bumGeo.attributes.position;
 const distance=(x,y,z)=>{
   const d=[-1,1].map(side=>Math.hypot((x-side*.61)/.86,(y-.09)/1.01,z/.94)-1);
   const mouthBridge=.72*Math.exp(-Math.pow((y+.55)/.31,2))*Math.max(0,Math.min(1,(z+.05)*2));
   const k=.115+mouthBridge,h=Math.max(0,k-Math.abs(d[0]-d[1]))/k;
   return Math.min(...d)-k*h*h*.25;
 };
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
   let lo=0,hi=2;
   for(let j=0;j<22;j++){const m=(lo+hi)*.5;if(distance(x*m,y*m,z*m)<0)lo=m;else hi=m;}
   const r=(lo+hi)*.5;verts.setXYZ(i,x*r,y*r,z*r);
 }
 verts.needsUpdate=true;bumGeo.computeVertexNormals();bumGeo.computeBoundingSphere();
 for(const s of [-1,1])B(buBody,skinMat,s*.42,2.05,-.42,.45,.61,.30);
 // Reuse the two articulated lids. Clone only per-slot ocular pigment so
 // switching a human and alien through the same pool cannot leak materials.
 const ocular=eyesK.map(({eyeK,pupil})=>{const sclera=eyeK.children[0];sclera.material=sclera.material.clone();pupil.material=pupil.material.clone();return {sclera,pupil,white:sclera.material.color.clone(),black:pupil.material.color.clone(),rough:sclera.material.roughness};});
 // Closed travel boots for every alien base. Use the existing foot pivot so
 // planted contact, foot roll, sitting and locomotion stay unchanged.
 // Materials are per pooled actor, re-tinted from the costume accent.
 const bootUpper=new T.MeshStandardMaterial({color:0x36495a,roughness:.74});
 const bootToe=new T.MeshStandardMaterial({color:0x405466,roughness:.71});
 const bootCuff=new T.MeshStandardMaterial({color:0x293440,roughness:.67});
 const bootSole=new T.MeshStandardMaterial({color:0x202a33,roughness:.9});
 const bootTrim=new T.MeshStandardMaterial({color:0xb4c1c0,roughness:.79});
 const feet=legsK.map(leg=>{
  const originals=leg.foot.children.slice(1);
  const boot=group(leg.foot);
  B(boot,bootSole,0,.080,.135,.326,.075,.454);
  B(boot,bootTrim,0,.145,.135,.322,.052,.444);
  B(boot,bootUpper,0,.255,.095,.307,.185,.414);
  B(boot,bootToe,0,.238,.305,.302,.145,.246);
  B(boot,bootCuff,0,.400,-.045,.266,.175,.255);
  B(boot,bootUpper,0,.489,-.04,.267,.061,.253);
  // Small wrap-around seam/fastener, not exposed toes.
  B(boot,bootTrim,0,.320,.224,.224,.046,.112).rotation.x=-.24;
  B(boot,bootSole,0,.346,.239,.063,.047,.058);
  boot.visible=false;
  return {boot,originals};
 });
 let current='human@1',eyeY=1,pup=1,faceSize=1;
 function apply(v){
   current=v.base;faceSize=v.eyeSize/100;eyeY=1;pup=1;
   const isAlien=Object.hasOwn(heads,current);
   const bootWidth=({'alien@insectoid':.89,'alien@cephalid':.94,'alien@cyclops':1.04,'alien@gelatin':1.08,'alien@bumkin':1.03,'alien@chronid':1})[current]??1;
   for(const f of feet){
     f.originals.forEach(o=>o.visible=!isAlien);
     f.boot.visible=isAlien;
     f.boot.scale.set(bootWidth,1,1);
   }
   if(isAlien){
     bootUpper.color.set(v.rig.accent).lerp(new T.Color('#45515a'),.28);
     bootToe.color.copy(bootUpper.color).lerp(new T.Color('#c6ced2'),.12);
     bootCuff.color.copy(bootUpper.color).multiplyScalar(.70);
     bootSole.color.copy(bootUpper.color).multiplyScalar(.42);
     bootTrim.color.copy(bootUpper.color).lerp(new T.Color('#d6ddd8'),.66);
   }
   for(const key of Object.keys(heads)){heads[key].visible=bodies[key].visible=key===current}
   for(const ear of ears)ear.visible=!isAlien;
   nose.visible=!isAlien;
   skull.visible=true;jaw.visible=true;skull.geometry=originalSkull;skull.position.set(0,-.013,0);skull.scale.set(1.026,1.069,.893);
   if(bodyMesh)bodyMesh.scale.set(1,1,.767);
   for(let i=0;i<2;i++){
     const s=i===0?-1:1,{eyeK,pupil}=eyesK[i],o=ocular[i];
     eyeK.visible=true;eyeK.position.set(s*.413,-.103,.818);eyeK.rotation.set(0,s*.293,0);eyeK.scale.x=faceSize;
     pupil.material.color.copy(o.black);o.sclera.material.color.copy(o.white);o.sclera.material.roughness=o.rough;
     brows[i].visible=true;brows[i].position.x=s*.443;brows[i].position.z=.805;
   }
   if(!isAlien)return;
   skinMat.color.set(v.rig.skin);darkMat.color.copy(skinMat.color).multiplyScalar(.52);brightMat.color.copy(skinMat.color).lerp(new T.Color(0xffffff),.45);membrane.color.copy(skinMat.color).lerp(new T.Color(0xffffff),.25);
   if(current==='alien@bumkin'){
     skull.geometry=bumGeo;skull.position.y=.02;skull.scale.set(1,1,1);
     jaw.visible=false;
     eyesK.forEach(({eyeK},i)=>{const s=i===0?-1:1;eyeK.position.set(s*.65,-.065,.95);eyeK.rotation.y=s*.11;eyeK.scale.x=faceSize*.99;brows[i].position.x=s*.65;brows[i].position.z=.96;});eyeY=1.06;pup=1.42;
   }else if(current==='alien@cephalid'){
     skull.position.y=.12;skull.scale.set(1.10,1.27,.91);
     eyesK.forEach(({eyeK},i)=>{const s=i===0?-1:1;eyeK.position.set(s*.50,-.04,.88);eyeK.scale.x=faceSize*1.18});eyeY=1.16;pup=1.38;
   }else if(current==='alien@cyclops'){
     skull.position.y=.055;skull.scale.set(1.11,1.12,.93);
     const e=eyesK[0].eyeK;e.position.set(0,.075,1.00);e.rotation.y=0;e.scale.x=faceSize*2.25;eyesK[1].eyeK.visible=false;
     brows[0].position.x=0;brows[1].visible=false;eyeY=2.08;pup=2.65;
   }else if(current==='alien@insectoid'){
     skull.position.y=.11;skull.scale.set(.89,1.26,.83);jaw.scale.x=.70;
     for(let i=0;i<2;i++){const s=i===0?-1:1,{eyeK,pupil}=eyesK[i];eyeK.position.set(s*.53,.055,.76);eyeK.rotation.y=s*.51;eyeK.scale.x=faceSize*1.28;ocular[i].sclera.material.color.copy(glossy.color);ocular[i].sclera.material.roughness=.17;pupil.material.color.set('#e8e8a5')}
     eyeY=1.42;pup=1.26;
   }else if(current==='alien@chronid'){
     skull.geometry=chGeo;skull.position.y=0;skull.scale.set(1,1,1);
     jaw.scale.x=.79;
     for(let i=0;i<2;i++){
       const s=i===0?-1:1,{eyeK}=eyesK[i];
       eyeK.position.set(s*.59,.025,.84);eyeK.rotation.y=s*.24;eyeK.scale.x=faceSize*1.24;
       ocular[i].sclera.material.color.set('#fff0cf');
       ocular[i].pupil.material.color.set('#362e30');
       brows[i].position.x=s*.60;brows[i].position.z=.88;
     }
     eyeY=1.31;pup=1.74;
   }else{
     skull.position.y=.015;skull.scale.set(1.17,1.06,.93);if(bodyMesh)bodyMesh.scale.set(1.12,1,.90);
     eyesK.forEach(({eyeK},i)=>{const s=i===0?-1:1;eyeK.position.set(s*.56,-.15,.92);eyeK.scale.x=faceSize*1.25});eyeY=1.17;pup=1.56;
   }
 }
 function pose(t,walk){
   if(!Object.hasOwn(heads,current))return;
   for(let i=0;i<2;i++){
     const e=eyesK[i];if(!e.eyeK.visible)continue;
     e.eyeK.scale.y*=eyeY;e.pupil.scale.x*=pup;e.pupil.scale.y*=pup;
     if(current==='alien@cyclops'){e.pupil.position.x*=2.2;e.pupil.position.y*=1.5;}
   }
   if(current==='alien@cephalid'){third.scale.y=Math.max(.1,eyesK[0].eyeK.scale.y/eyeY);thirdPupil.position.x=eyesK[0].pupil.position.x*.8;}
   const move=walk?.weight??0;
   for(const [i,p] of appendages[current].entries())p.g.rotation[p.axis]=p.angle+p.amp*Math.sin(t*(2.5+move*4)+i*.8);
 }
 return {apply,pose,heads,bodies};
}
