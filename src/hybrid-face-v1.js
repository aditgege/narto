// Hybrid facial acting prototype. Flat animated feature artwork, physically projected onto the 3D head.
// No texture painted over the skin, no camera-facing billboard.
const hybridFacePresets={
 neutral:{eye:1.08,brow:0,mouth:'rest',pupil:1},
 deadpan:{eye:.46,brow:0,mouth:'flat',pupil:1},
 joy:{eye:.25,brow:.12,mouth:'smile',pupil:1},
 shock:{eye:1.55,brow:.38,mouth:'O',pupil:.60},
 fear:{eye:1.19,brow:.30,mouth:'fear',pupil:.75},
 angry:{eye:.70,brow:-.28,mouth:'teeth',pupil:.85},
 skeptical:{eye:.67,brow:.05,mouth:'smirk',pupil:.95},
 sad:{eye:.78,brow:.17,mouth:'frown',pupil:1},
 cry:{eye:.45,brow:.22,mouth:'cry',pupil:.96},
 disgust:{eye:.61,brow:-.12,mouth:'disgust',pupil:.92},
 laugh:{eye:.08,brow:.18,mouth:'laugh',pupil:1},
 confused:{eye:.98,brow:.12,mouth:'smirk',pupil:1}
};
const hybridFaceVisemes=['REST','A','E','I','O','U','M','F','L'];
function createHybridFace2D(T,parent,surfaces,{kind='narto',bounds=null,hidden=[],skinColor='#ce935f'}={}){
 const B=bounds|| (kind==='narto'?{left:-.90,right:.90,top:.49,bottom:-.86}:{left:-.61,right:.61,top:.45,bottom:-.55});
 const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=512;const C=texCanvas.getContext('2d'),map=new T.CanvasTexture(texCanvas);
 map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=false;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:true,depthWrite:false,alphaTest:.012,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const ray=new T.Raycaster(),N=36,positions=[],uv=[],indices=[],hits=[];
 parent.updateWorldMatrix(true,true);
 // Ray samples are in head-local XY and travel inward along the actual head transform.
 const origin=new T.Vector3(),end=new T.Vector3(),dir=new T.Vector3();
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const u=i/N,v=j/N,x=B.left+(B.right-B.left)*u,y=B.top+(B.bottom-B.top)*v;
  parent.localToWorld(origin.set(x,y,3));parent.localToWorld(end.set(x,y,-3));dir.copy(end).sub(origin).normalize();ray.set(origin,dir);
  const found=ray.intersectObjects(surfaces,false)[0];let z=.30;
  if(found){const p=parent.worldToLocal(found.point.clone());z=p.z+.018}
  hits.push(!!found);positions.push(x,y,z);uv.push(u,1-v);
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if(hits[a]&&hits[b]&&hits[c])indices.push(a,c,b);if(hits[b]&&hits[c]&&hits[d])indices.push(b,c,d)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,mat);mesh.name='hybrid-face-decal-v1';mesh.renderOrder=8;parent.add(mesh);
 const dark=kind==='narto'?'#35252c':'#3e2730',white='#fff4dc',pupil='#2e2325',lip='#6c332e',pink='#e27266',ink='#39242c',eyeY=kind==='narto'?208:205,noseY=kind==='narto'?281:268,mouthY=kind==='narto'?405:378;
 const state={emotion:'neutral',lookX:0,lookY:0,viseme:'REST',talk:0};
 let last='';
 function path(fn,fill=null,stroke=null,width=5){C.beginPath();fn(C);if(fill){C.fillStyle=fill;C.fill()}if(stroke){C.lineWidth=width;C.strokeStyle=stroke;C.lineCap='round';C.lineJoin='round';C.stroke()}}
 function line(fn,col=dark,w=6){path(fn,null,col,w)}
 function ellipse(x,y,rx,ry,color,stroke=null,width=4){if(rx<.01||ry<.01)return;path(p=>p.ellipse(x,y,rx,ry,0,0,Math.PI*2),color,stroke,width)}
 function eye(s,p,blink,lookX,lookY,emotion){
  const x=256+s*(kind==='narto'?108:106),y=eyeY+(emotion==='confused'&&s<0?-7:0),w=kind==='narto'?84:88;
  const h=Math.max(5,62*p.eye*(1-.91*blink));
  if(h<9||emotion==='laugh'||emotion==='joy'){line(a=>{a.moveTo(x-w*.77,y+6);a.quadraticCurveTo(x,y-45,x+w*.77,y+6)},dark,11);return}
  // Dramatic lines and slanted lids use opaque art clipped to the white eye silhouette.
  const lift=emotion==='angry'?s*21:emotion==='disgust'?s*12:0;
  const outline=a=>{if(!['angry','disgust','deadpan','skeptical','cry'].includes(emotion)){a.ellipse(x,y,w*.95,h,0,0,Math.PI*2);return}a.moveTo(x-w,y+lift);a.bezierCurveTo(x-w*.87,y-h*.82,x+w*.76,y-h*.90,x+w,y-lift);a.bezierCurveTo(x+w*.90,y+h*1.08,x-w*.82,y+h*1.10,x-w,y+lift);a.closePath()};
  C.save();path(outline,white,dark,8.8);C.beginPath();outline(C);C.clip();
  const px=x+lookX*29,py=y+lookY*18,ry=Math.min(39*p.pupil,h*.76);
  ellipse(px,py,27*p.pupil,ry,kind==='narto'?'#6c492d':'#5d3c35');ellipse(px,py,16*p.pupil,ry*.71,pupil);ellipse(px-6,py-ry*.42,5.6,7.5,white);
  if(emotion==='deadpan'||emotion==='skeptical'){C.fillStyle=skinColor;C.fillRect(x-w-3,y-h-12,2*w+6,h*.37);line(a=>{a.moveTo(x-w,y-h*.63);a.lineTo(x+w,y-h*.63)},dark,5)}
  C.restore();
  if(emotion==='cry'||emotion==='sad')line(a=>{a.moveTo(x-w*.63,y+h*.92);a.quadraticCurveTo(x,y+h*1.23,x+w*.52,y+h*.88)},'#553637',4);
 }
 function eyebrow(s,p,e,blink){const x=256+s*105,y=eyeY-82-p.brow*65+(e==='skeptical'&&s===1?-27:0);let sl=e==='angry'?s*31:e==='sad'||e==='cry'||e==='fear'?-s*24:0;
  // Tapered brows, not thick extruded eyebrows.
  path(a=>{a.moveTo(x-66,y+sl);a.quadraticCurveTo(x-23,y-25+sl*.25,x+63,y-sl);a.quadraticCurveTo(x+46,y-sl+22,x+8,y+12);a.quadraticCurveTo(x-39,y+sl+23,x-66,y+sl);a.closePath()},dark)
 }
 function cyclopsEye(p,blink,lookX,lookY,e){
  const x=256,y=194,w=118,h=Math.max(5,85*p.eye*(1-.94*blink));
  if(h<10||e==='laugh'||e==='joy'){line(a=>{a.moveTo(x-w*.84,y+12);a.quadraticCurveTo(x,y-79,x+w*.84,y+12)},dark,12);return}
  let outline=a=>a.ellipse(x,y,w,h,0,0,Math.PI*2);
  if(['angry','disgust','deadpan','skeptical','cry'].includes(e))outline=a=>{a.moveTo(x-w,y-8);a.bezierCurveTo(x-w*.55,y-h*.62,x-w*.32,y-h*.50,x,y+(e==='angry'?h*.15:-h*.55));a.bezierCurveTo(x+w*.32,y-h*.50,x+w*.55,y-h*.62,x+w,y-8);a.bezierCurveTo(x+w*.80,y+h*1.15,x-w*.80,y+h*1.15,x-w,y-8);a.closePath()};
  C.save();path(outline,white,dark,9);C.beginPath();outline(C);C.clip();
  const px=x+lookX*46,py=y+lookY*24,ry=Math.min(52*p.pupil,h*.8),rx=Math.min(43*p.pupil,ry*.85);
  ellipse(px,py,rx,ry,'#65473b');ellipse(px,py,rx*.61,ry*.74,pupil);ellipse(px-rx*.35,py-ry*.35,rx*.16,ry*.19,white);
  C.restore();
  if(e==='angry'){line(a=>{a.moveTo(143,y-h*.95);a.quadraticCurveTo(256,y-h*.13,369,y-h*.95)},dark,11)}
  else{let arc=e==='sad'||e==='cry'||e==='fear'?-14:e==='shock'?40:15;line(a=>{a.moveTo(174,y-h-24);a.quadraticCurveTo(256,y-h-24-arc,338,y-h-24)},dark,10)}
 }

 function drawNose(){line(a=>{a.moveTo(242,noseY-12);a.quadraticCurveTo(222,noseY+11,237,noseY+17);a.quadraticCurveTo(257,noseY+27,279,noseY+14)},'#784b3d',5);ellipse(246,noseY+18,6.5,4.4,'#734436');ellipse(266,noseY+18,6.2,4.4,'#734436')}
 function drawMustache(){const y=332;path(a=>{a.moveTo(255,y-18);a.bezierCurveTo(226,y-25,199,y-17,176,y+5);a.quadraticCurveTo(150,y+32,124,y+20);a.quadraticCurveTo(163,y+51,212,y+37);a.quadraticCurveTo(243,y+28,255,y+12);a.quadraticCurveTo(269,y+29,300,y+37);a.quadraticCurveTo(345,y+49,388,y+20);a.quadraticCurveTo(363,y+32,337,y+5);a.quadraticCurveTo(296,y-26,255,y-18);a.closePath()},dark)}
 function mouth(e,p,viseme,open,round,spread){
  const y=mouthY,x=256;let shape=viseme!=='REST'?viseme:p.mouth;const talk=viseme!=='REST',a=Math.max(0,Math.min(1,open||0));
  if(shape==='flat'||shape==='rest'||shape==='M'){line(q=>{q.moveTo(x-57,y);q.quadraticCurveTo(x,y+(shape==='M'?7:2),x+56,y)},dark,7);return}
  if(shape==='smirk'||shape==='frown'||shape==='disgust'){line(q=>{q.moveTo(x-56,y+(shape==='frown'?13:0));q.quadraticCurveTo(x,y+(shape==='frown'?-19:shape==='disgust'?17:10),x+56,y+(shape==='frown'?13:-13))},dark,8);if(shape==='disgust')line(q=>{q.moveTo(x-14,y+22);q.lineTo(x+22,y+21)},lip,4);return}
  let w=shape==='O'||shape==='U'?49:shape==='I'||shape==='E'?70:shape==='F'?50:shape==='L'?42:shape==='cry'?66:shape==='laugh'?105:shape==='fear'?67:shape==='teeth'?94:shape==='smile'?103:65;
  let h=shape==='O'||shape==='U'?49:shape==='A'?46:shape==='I'?16:shape==='E'?22:shape==='F'?15:shape==='L'?19:shape==='laugh'?50:shape==='cry'?43:shape==='fear'?31:shape==='teeth'?37:shape==='smile'?38:29;
  if(talk){h=Math.max(7,h*(.48+.65*a));w=w*(.9+.16*(spread||0))}
  const curve=shape==='smile'||shape==='laugh'?-18:shape==='cry'||shape==='fear'?12:0;
  let outline=q=>{q.moveTo(x-w,y+curve*.5);q.bezierCurveTo(x-w*.47,y-h*.95,x+w*.47,y-h*.95,x+w,y+curve*.5);q.bezierCurveTo(x+w*.69,y+h*1.19,x-w*.69,y+h*1.19,x-w,y+curve*.5);q.closePath()};
  if(shape==='O'||shape==='U')outline=q=>q.ellipse(x,y,w*.86,h,0,0,Math.PI*2);
  C.save();path(outline,'#30191e',lip,7);C.beginPath();outline(C);C.clip();
  if(h>14&&shape!=='O'&&shape!=='U'){path(q=>{q.moveTo(x-w,y-h);q.lineTo(x+w,y-h);q.lineTo(x+w*.72,y-h*.11);q.quadraticCurveTo(x,y-h*.01,x-w*.72,y-h*.11);q.closePath()},white)}
  if(shape==='teeth'){line(q=>{q.moveTo(x-w,y+1);q.lineTo(x+w,y+1)},'#ae9d83',3);C.restore();return}
  if(h>21){ellipse(x+4,y+h*.78,w*.59,h*.37,pink);line(q=>{q.moveTo(x,y+h*.57);q.lineTo(x+1,y+h*.88)},'#b14648',3)}
  C.restore();
 }
 function highlight(e,t){
   if(e==='cry'){for(let s of [-1,1]){const f=(t*1.2+(s+1)*.14)%1,x=256+s*145,y=eyeY+35+f*118;path(q=>{q.moveTo(x,y-19);q.bezierCurveTo(x-16,y-1,x-20,y+19,x,y+28);q.bezierCurveTo(x+20,y+19,x+16,y-1,x,y-19);q.closePath()},'#6cc9ea','#d8f4ff',3)}}
   if(e==='fear'){path(q=>{q.moveTo(453,109);q.bezierCurveTo(420,153,432,179,452,175);q.bezierCurveTo(474,173,473,147,453,109);q.closePath()},'#71bddd',white,3)}
   if(e==='angry'){for(let s of [-1,1])for(let j=0;j<3;j++)line(q=>{q.moveTo(256+s*(151+j*9),289+j*5);q.lineTo(256+s*(157+j*9),311+j*5)},'#b9473c',4)}
   if(e==='disgust')for(let j=0;j<3;j++)line(q=>{q.moveTo(216+j*19,noseY-12);q.lineTo(220+j*19,noseY-27)},'#775044',3)
 }
 function update({emotion='neutral',viseme='REST',open=0,round=0,spread=0,lookX=0,lookY=0,blink=0,t=0}={}){
   let p=hybridFacePresets[emotion]||hybridFacePresets.neutral;let key=[emotion,viseme,open.toFixed(2),lookX.toFixed(2),lookY.toFixed(2),blink.toFixed(2),emotion==='cry'?t.toFixed(2):''].join('|');if(key===last)return;last=key;
   C.clearRect(0,0,512,512);
   if(kind==='cyclopsSpirit'){cyclopsEye(p,blink,lookX,lookY,emotion)}else{for(let s of [-1,1]){eyebrow(s,p,emotion,blink);eye(s,p,blink,lookX,lookY,emotion)}}
   if(kind!=='spirit'&&kind!=='cyclopsSpirit')drawNose();if(kind==='narto')drawMustache();mouth(emotion,p,viseme,open,round,spread);highlight(emotion,t);
   map.needsUpdate=true
 }
 function setEnabled(v){mesh.visible=v;hidden.forEach(o=>{if(o)o.visible=!v})}
 function cueToViseme(cue){if(!cue||(!cue.speaking&&cue.open<.04))return 'REST';if(cue.press>.45)return 'M';if(cue.round>.65)return 'O';if(cue.round>.33)return 'U';if(cue.spread>.45)return cue.open>.28?'E':'I';return cue.open>.28?'A':'M'}
 update();return {mesh,update,setEnabled,cueToViseme,projectionHits:hits.filter(Boolean).length,projectionTotal:hits.length}
}




