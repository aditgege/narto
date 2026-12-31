// Shot presets for story coverage; the original IDs and camera maths remain intact.
const cinemaShots={
 normal:['Kamera utama','Kamera utama proyek atau framing kustom lama.','Dasar'],
 establishing:['Establishing / wide','Perkenalkan warung, portal, lingkungan dan posisi semua tokoh.','Coverage cerita'],
 twoShot:['Two-shot','Dua tokoh berbicara atau berinteraksi dalam komposisi yang sama.','Coverage cerita'],
 fullShot:['Full body','Seluruh tubuh, cocok untuk berjalan dan aksi fisik.','Coverage cerita'],
 mediumShot:['Medium / pinggang','Dialog dengan gestur tangan serta ekspresi.','Coverage cerita'],
 closeUp:['Close-up wajah','Kejutan, emosi, dialog atau reveal.','Coverage cerita'],
 extremeClose:['Extreme close-up','Detail mata atau reaksi yang sangat kuat.','Coverage cerita'],
 reaction:['Reaction shot','Otomatis pilih lawan bicara; ekspresi memberi punchline.','Coverage cerita'],
 detail:['Detail genggaman','Fokus barang, transaksi, atau benda di tangan.','Coverage cerita'],
 front:['Depan / eye-level','Tampak depan, setinggi mata tokoh.','Arah kamera'],
 rear:['Belakang / third person','Ikuti arah pandang dan langkah tokoh dari belakang.','Arah kamera'],
 profileLeft:['Profil kiri 90°','Siluet, hubungan ruang, gerak menyamping.','Arah kamera'],
 profileRight:['Profil kanan 90°','Siluet, hubungan ruang, gerak menyamping.','Arah kamera'],
 threeQuarterL:['Tiga perempat kiri','Sudut 45° untuk volume wajah dan gerak natural.','Arah kamera'],
 threeQuarterR:['Tiga perempat kanan','Sudut 45° untuk volume wajah dan gerak natural.','Arah kamera'],
 highAngle:['High angle','Kamera sedikit di atas mata untuk situasi rentan.','Arah kamera'],
 overhead:['Bird’s-eye / overhead','Tampak nyaris tegak lurus dari atas untuk peta atau aksi.','Arah kamera'],
 wormEye:['Worm’s-eye / rendah','Kamera dekat lantai menghadap atas, untuk tokoh besar.','Arah kamera'],
 dutch:['Dutch tilt','Horizon miring untuk situasi absurd atau mistis.','Arah kamera'],
 first:['Dari mata tokoh (POV)','Penonton melihat apa yang sedang dilihat tokoh.','Interaksi'],
 shoulder:['Dari bahu tokoh (lama)','Sudut bahu yang kompatibel dengan proyek sebelumnya.','Interaksi'],
 otsLeft:['Over-the-shoulder kiri','Pundak kiri foreground, fokus pada lawan bicara.','Interaksi'],
 otsRight:['Over-the-shoulder kanan','Pundak kanan foreground, fokus pada lawan bicara.','Interaksi'],
 left:['Samping kiri (detail)','Sudut kiri untuk transaksi atau properti.','Sudut lama'],
 right:['Samping kanan (detail)','Sudut kanan untuk transaksi atau properti.','Sudut lama'],
 top:['Dari atas (detail)','Sudut atas untuk transaksi atau properti.','Sudut lama'],
 low:['Dari bawah (detail)','Sudut bawah yang kompatibel dengan proyek lama.','Sudut lama']
};
const legacyCinema=new Set(['normal','detail','first','shoulder','left','right','top','low']);
function installCinemaUI(){
 const select=document.getElementById('pov');if(!select)return;
 const old=select.value,groups={};select.replaceChildren();
 for(const [id,[label,tip,group]] of Object.entries(cinemaShots)){
  const opt=new Option(label,id);if(group==='Dasar')select.append(opt);else{
   let g=groups[group];if(!g){g=document.createElement('optgroup');g.label=group;groups[group]=g;select.append(g)}
   g.append(opt);
  }
 }
 select.value=old in cinemaShots?old:'normal';
 const label=select.closest('label'), panel=document.createElement('div');panel.className='cinema-presets';
 panel.innerHTML='<div class="cinema-heading">SHOT CEPAT <span>Pilih sudut lalu sesuaikan framing</span></div><div class="cinema-grid"></div><p id="cinemaTip" class="cinema-tip"></p>';
 const quick=[['establishing','Wide','M2 4h20v16H2z M4 16l5-6 4 4 4-5 3 4'],['twoShot','Two shot','M2 4h20v16H2z M7 9a2 2 0 1 0 0 .1 M15 9a2 2 0 1 0 0 .1 M4 17v-3q3-3 6 0v3m4 0v-3q3-3 6 0v3'],['mediumShot','Medium','M2 4h20v16H2z M12 8a3 3 0 1 0 0 .1 M6 20v-4q6-5 12 0v4'],['closeUp','Close-up','M2 4h20v16H2z M12 6c-6 0-6 12 0 12s6-12 0-12ZM9 11h1m4 0h1m-5 4h4'],['reaction','Reaction','M2 4h20v16H2z M12 7a5 5 0 1 0 0 .1 M9 11h1m4 0h1m-4 3h2'],['detail','Insert','M2 4h20v16H2z M8 8h8v8H8z M4 17l4-4m8 0 4 4'],['otsLeft','OTS','M2 4h20v16H2z M4 11a4 4 0 1 0 0 .1 M1 20q5-7 9 0 M17 10a3 3 0 1 0 0 .1'],['overhead','Top','M2 4h20v16H2z M12 8v9 M7 12l5 5 5-5']];
 for(const [id,name,d] of quick){const b=document.createElement('button');b.type='button';b.dataset.cinema=id;b.title=cinemaShots[id][1];b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg><span>'+name+'</span>';b.onclick=()=>{select.value=id;select.dispatchEvent(new Event('input',{bubbles:true}))};panel.querySelector('.cinema-grid').append(b)}
 label.after(panel);refreshCinemaUI(select.value)
}
function refreshCinemaUI(id){
 const tip=document.getElementById('cinemaTip');if(tip)tip.textContent=(cinemaShots[id]||cinemaShots.normal)[1];
 document.querySelectorAll('[data-cinema]').forEach(b=>{const sel=b.dataset.cinema===id;b.classList.toggle('active',sel);b.setAttribute('aria-pressed',String(sel))})
}
installCinemaUI();

function cinematicPose({T,V,c,p,aspect,lens,factor,actors,visible,cameraScene}){
 // Scope every new shot to its performer. "Auto" follows the current speaker,
 // except reaction (listener) and wide (everyone). An explicit selection wins.
 const pos=o=>o.getWorldPosition(V()), flat=v=>{v.y=0;return v};
 const visibleActors=visible.map(a=>({a,head:pos(a.head),base:pos(a.root)}));
 const get=a=>visibleActors.find(item=>item.a===a);
 const spoken=get(actors[c.speaker]),explicit=get(actors[c.povActor]);
 const nearest=item=>visibleActors.filter(v=>v!==item).sort((a,b)=>a.base.distanceToSquared(item.base)-b.base.distanceToSquared(item.base))[0];
 let subject=explicit||spoken||get(actors[c.follow])||visibleActors[0];
 if(c.pov==='reaction'&&!explicit)subject=nearest(subject)||subject;
 const other=nearest(subject);
 const head=subject.head,base=subject.base,headSize=subject.a.head.getWorldScale(V(1,1,1));
 const scale=subject.a.root.getWorldScale(V(1,1,1));
 const isUbi=subject.a===actors.ubi, isMbah=subject.a===actors.mbah;
 const radiusX=Math.max(1.05,Math.abs(headSize.x)*(isUbi?1.68:isMbah?1.25:1.51));
 const radiusY=Math.max(1.15,Math.abs(headSize.y)*(isMbah?1.42:1.25));
 const height=Math.max(2.7,head.y-base.y+radiusY+(isMbah?.2:0));
 const orientation=subject.a.root.getWorldQuaternion(new T.Quaternion());
 const forward=flat(V(0,0,1).applyQuaternion(orientation)).normalize();
 if(forward.lengthSq()<.01)forward.set(0,0,1)
 const right=V(forward.z,0,-forward.x);
 const rot=(v,angle)=>v.applyAxisAngle(V(0,1,0),angle);
 const toRad=n=>n*Math.PI/180;
 const turn=toRad(c.angle+(c.travel==='orbit'?42*(p-.5):0));
 const pitch=toRad((c.pitch??16)-16), zoom=c.zoom*factor;
 const tiltClamp=x=>T.MathUtils.clamp(x,-1.48,1.548);
 const target=base.clone().lerp(head,.62),place=lens.position;
 lens.aspect=aspect;lens.near=.09;lens.fov=42;lens.up.set(0,1,0);
 let yaw=0,tilt=0,boxW=radiusX*2.7,boxH=height*1.2,roll=0;
 const shot=c.pov;
 if(shot==='otsLeft'||shot==='otsRight'){
  const ray=other?flat(other.base.clone().sub(base)):forward.clone();
  if(ray.lengthSq()<.1)ray.copy(forward);ray.normalize();
  const side=shot==='otsLeft'?-1:1;
  const across=V(ray.z,0,-ray.x);
  // Shoulder occupies the edge of frame; camera sits just behind head.
  const aim=other?other.head.clone().add(V(0,-.35,0)):head.clone().addScaledVector(ray,5);
  const backward=Math.max(.9,radiusX*1.15);
  place.copy(head).addScaledVector(ray,-backward).addScaledVector(across,side*(radiusX*1.65+.23));
  place.y+=.12*scale.y;
  lens.fov=T.MathUtils.clamp((aspect<.8?66:49)/zoom,28,100);
  // Angle/tilt adjustments maintain the direction the performer is looking.
  const delta=aim.clone().sub(place).applyAxisAngle(V(0,1,0),turn*.5).applyAxisAngle(across,pitch*.4);
  target.copy(place).add(delta);target.y+=c.lift;
  lens.lookAt(target);lens.updateProjectionMatrix();return {target}
 }
 if(shot==='establishing'||shot==='twoShot'){
  // Frame cast as a group, along an axis perpendicular to the conversation.
  // Keeps a two-shot from hiding one participant directly behind the other.
  const crowd=shot==='twoShot'&&other?[subject,other]:visibleActors;
  const center=V();crowd.forEach(v=>center.add(v.base));center.multiplyScalar(1/crowd.length);
  const lane=other?flat(other.base.clone().sub(base)):right.clone();
  const normal=lane.lengthSq()>.1?V(-lane.z,0,lane.x).normalize():forward.clone();
  if(normal.dot(forward)<0)normal.negate();
  if(shot==='establishing')normal.copy(V(0,0,1));
  const horizontal=V(normal.z,0,-normal.x);
  let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity,top=-Infinity,bottom=Infinity;
  for(const o of crowd){
   const v=o.base.clone().sub(center);
   const rx=Math.max(1.35,o.a.head.getWorldScale(V(1,1,1)).x*1.6);
   xmin=Math.min(xmin,v.dot(horizontal)-rx);xmax=Math.max(xmax,v.dot(horizontal)+rx);
   zmin=Math.min(zmin,v.dot(normal)-rx);zmax=Math.max(zmax,v.dot(normal)+rx);
   top=Math.max(top,o.head.y+1.55);bottom=Math.min(bottom,o.base.y);
  }
  target.copy(center);target.y=bottom+(top-bottom)*.54;
  if(shot==='establishing'){boxW=Math.max(11,(xmax-xmin)+3.5);boxH=Math.max(8,(top-bottom)+2.8);tilt=14;lens.fov=48;}
  else {boxW=Math.max(4.9,(xmax-xmin)*1.13);boxH=Math.max(3.9,(top-bottom)*.78);target.y=bottom+(top-bottom)*.68;tilt=2;lens.fov=43;}
  const offset=rot(normal,turn);const t=tiltClamp(toRad(tilt)+pitch);
  offset.multiplyScalar(Math.cos(t));offset.y=Math.sin(t)
  const d=Math.max(boxH,boxW/aspect)/(2*Math.tan(toRad(lens.fov)/2)*zoom)+Math.max(0,zmax-zmin)*.20;
  place.copy(target).addScaledVector(offset,d);
 }else{
  switch(shot){
   case 'front': target.copy(head).add(V(0,-.65*scale.y,0));boxW=radiusX*2.62;boxH=radiusY*2.77;break;
   case 'rear': yaw=180;tilt=5;target.copy(base).lerp(head,.53);break;
   case 'profileLeft': yaw=-90;tilt=3;break;
   case 'profileRight': yaw=90;tilt=3;break;
   case 'threeQuarterL': yaw=-45;tilt=5;break;
   case 'threeQuarterR': yaw=45;tilt=5;break;
   case 'fullShot': tilt=2;target.copy(base);target.y+=height*.48;boxH=height*1.18;boxW=radiusX*2.7;break;
   case 'mediumShot': yaw=15;tilt=0;target.copy(head).add(V(0,-height*.14,0));boxH=height*.69;boxW=radiusX*2.05;lens.fov=39;break;
   case 'closeUp': yaw=10;target.copy(head).add(V(0,.13*radiusY,0));boxH=radiusY*2.28;boxW=radiusX*1.9;lens.fov=34;break;
   case 'reaction': yaw=-12;target.copy(head).add(V(0,.10*radiusY,0));boxH=radiusY*2.38;boxW=radiusX*1.92;lens.fov=35;break;
   case 'extremeClose': target.copy(head).add(V(0,.10*headSize.y,0));boxH=radiusY*1.15;boxW=radiusX*1.36;lens.fov=32;break;
   case 'highAngle': yaw=18;tilt=47;target.copy(base).lerp(head,.58);boxW=radiusX*2.9;break;
   case 'overhead': tilt=87.7;target.copy(base).add(V(0,height*.32,0));boxH=Math.max(5.3,height*1.15);boxW=radiusX*3.45;lens.fov=42;break;
   case 'wormEye': yaw=-13;target.copy(base).lerp(head,.70);boxH=height*.98;boxW=radiusX*2.35;lens.fov=53;tilt=-35;break;
   case 'dutch': yaw=22;tilt=8;target.copy(head).add(V(0,-.60*scale.y,0));boxH=height*.77;boxW=radiusX*2.75;roll=toRad(12);lens.fov=43;break;
  }
  // Avoid the foreground performer in dialogue singles. Their camera-facing
  // side is kept, but the shot shifts to a natural three-quarter when needed.
  if(other&&['mediumShot','closeUp','reaction','extremeClose'].includes(shot)){
   const rel=flat(other.base.clone().sub(base)),forwardGap=rel.dot(forward),crossGap=rel.dot(right);
   if(forwardGap>0&&Math.abs(crossGap)<radiusX*2.1)yaw=crossGap>=0?-43:43;
  }
  const offset=rot(forward.clone(),turn+toRad(yaw));const e=tiltClamp(toRad(tilt)+pitch);
  offset.multiplyScalar(Math.cos(e));offset.y=Math.sin(e);
  const distance=Math.max(boxH,boxW/aspect)/(2*Math.tan(toRad(lens.fov)/2)*zoom);
  place.copy(target).addScaledVector(offset,distance);
  if(shot==='wormEye'){
   // Preserve a genuinely near-floor camera rather than putting it underground.
   const horizontal=flat(offset.clone()).normalize();
   const distance=Math.max(height*.82,Math.max(boxH,boxW/aspect)/(2*Math.tan(toRad(68)/2)*zoom));
   place.copy(target).addScaledVector(horizontal,distance);place.y=Math.max(.28,base.y+.32);
   lens.fov=T.MathUtils.clamp(2*Math.atan(Math.max(boxH,boxW/aspect)/(2*place.distanceTo(target)*zoom))*180/Math.PI,48,87)
  }
  if(shot==='overhead')lens.near=Math.max(.09,place.distanceTo(target)-Math.max(3,height))
 }
 target.y+=c.lift;
 // Respect physical set walls. If space allows, bring the camera inside the
 // room along the same viewing ray, then widen its lens to preserve framing.
 // Never hide or edit scenery; very tight shots may need actor repositioning.
 if(cameraScene?.visible&&['rear','profileLeft','profileRight','threeQuarterL','threeQuarterR','wormEye','mediumShot','closeUp','extremeClose','reaction','front','dutch','highAngle','fullShot'].includes(shot)){
  cameraScene.updateMatrixWorld(true);
  const meshes=[];cameraScene.traverseVisible(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&!m.transparent&&m.opacity>.95)meshes.push(o)});
  const d=place.distanceTo(target),probe=head.clone().add(V(0,.13,0)),headDistance=place.distanceTo(probe);
  const ray=new T.Raycaster(place,probe.clone().sub(place).normalize(),.09,Math.max(.1,headDistance-Math.max(.9,radiusX*.75)));
  const hits=ray.intersectObjects(meshes,false);
  if(hits.length){
   const distance=d*(1-(hits[hits.length-1].distance+.18)/headDistance);
   if(distance>Math.max(2.3,radiusX*1.65)&&distance<d*.99){
    place.copy(target).lerp(place,distance/d);
    lens.fov=T.MathUtils.clamp(2*Math.atan(Math.tan(toRad(lens.fov)/2)*d/distance)*180/Math.PI,28,100)
   }
  }
 }
 lens.lookAt(target);if(roll)lens.rotateZ(roll);lens.updateProjectionMatrix();
 return {target};
}

// Camera targets are resolved after animation, in world coordinates. No
// smoothing state is kept, so jumps in the timeline and split shots match.
function poseView({T,V,c,p,aspect,lens,kit,pool,world,factor,transferView,cameraScene}){
  const actors={...kit.kits}
  for(let i=0;i<c.extras.length;i++)actors['guest'+i]=pool[i].kit.kits.jaka
  const visible=Object.values(actors).filter(a=>a.root.visible)
  const selected=actors[c.povActor==='auto'&&transferView?c.transfer.from:c.povActor]
  const subject=selected?.root.visible?selected:
    visible.find(a=>a.holder.visible)||visible.find(a=>a===actors[c.follow])||visible[0]
  if(!subject)return
  if(!legacyCinema.has(c.pov))return cinematicPose({T,V,c,p,aspect,lens,factor,actors,visible,cameraScene});
  const pos=o=>o.getWorldPosition(V())
  const head=pos(subject.head),base=pos(subject.root)
  const axis=subject.root.getWorldQuaternion(new T.Quaternion())
  const face=V(0,0,1).applyQuaternion(axis)
  const other=visible.find(a=>a!==subject)
  let focus=subject.holder.visible?pos(subject.focus):null
  let size=subject.holder.visible?subject.focus.userData.span:.87
  if(transferView){focus=transferView.target.clone();size=transferView.size}
  const sale=c.sale&&world.getObjectByName('Jojo Mart · Kasir')
  if(sale?.visible){
    const t=saleTime(c.sale,p)
    const goods=pos(sale.getObjectByName('Barang · '+c.sale.product))
    const pay=pos(sale.getObjectByName('Uang bayar')),change=pos(sale.getObjectByName('Kembalian'))
    const blend=(a,b)=>{const u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
    focus=goods.clone().lerp(pay,blend(4.56,5.35)).lerp(change,blend(7.7,8.24)).lerp(goods,blend(10.52,11.12))
    size=.82+.38*blend(4.56,5.35)*(1-blend(10.52,11.12))
  }
  const pov=c.pov
  const zoom=c.zoom*factor
  const target=focus||base.clone().lerp(head,.72)
  const place=lens.position
  const turn=(c.angle+(c.travel==='orbit'?42*(p-.5):0))*Math.PI/180
  const pitch=((c.pitch??16)-16)*Math.PI/180
  lens.aspect=aspect
  if(pov==='first'||pov==='shoulder'){
    if(!focus)target.copy(other?pos(other.head):head.clone().addScaledVector(face,5))
    if(pov==='first'){
      // The eye is inside the actor's head. Hide its geometry for this draw only.
      place.copy(head).addScaledVector(face,.31)
      lens.fov=T.MathUtils.clamp((aspect<.8?79:62)/zoom,32,108)
    }else{
      const side=subject===actors.mbah?1:-1
      const ray=target.clone().sub(head)
      ray.y=0
      if(ray.lengthSq()<.001)ray.copy(face)
      ray.normalize()
      const across=V(ray.z,0,-ray.x)
      const broad=subject===actors.ubi
      place.copy(head).addScaledVector(across,side*(broad?2.21:1.78)).addScaledVector(ray,focus&&!sale?.visible?.39:-.06)
      place.y+=focus&&!sale?.visible?(broad?-.88:-.38):.17
      lens.fov=T.MathUtils.clamp((aspect<.8?64:49)/zoom,24,104)
    }
    const delta=target.clone().sub(place)
    const right=V(1,0,0).applyQuaternion(axis)
    delta.applyAxisAngle(right,pitch*.4).applyAxisAngle(V(0,1,0),turn*.42)
    target.copy(place).add(delta)
  }else{
    const close=pov==='detail'&&!!focus
    if(!close&&!focus)target.copy(base).lerp(head,.6)
    const direction={left:sale?.visible?-132:-64,right:sale?.visible?52:64,low:14,top:0,detail:0}[pov]||0
    const yaw=turn+direction*Math.PI/180
    const tilt=T.MathUtils.clamp((pov==='top'?81:pov==='low'?-18:17)*Math.PI/180+pitch,-1.25,1.54)
    const offset=V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt))
    if(!sale?.visible&&!transferView)offset.applyQuaternion(axis)
    lens.fov=close?34:42
    const span=close?Math.max(1.47,size+1.03):focus?3.68:5.82
    const dist=span/(2*Math.tan(lens.fov*Math.PI/360)*Math.min(1,aspect)*zoom)
    place.copy(target).addScaledVector(offset,dist)
    if(pov==='low')place.y=Math.max(.27,place.y)
    if(pov==='top'||sale?.visible&&pov!=='detail'){
      lens.near=Math.max(.09,place.distanceTo(target)-(pov==='top'?2.25:3.18))
    }
  }
  target.y+=c.lift
  lens.lookAt(target)
  lens.updateProjectionMatrix()
  return {target,hide:pov==='first'?subject.head:null}
}
