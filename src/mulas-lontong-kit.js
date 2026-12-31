// JOJO MART: reusable banana-leaf wrapping kit, procedural original artwork.
function createLontongKit(T,world){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x));
 const group=p=>{let o=new T.Group();(p||world).add(o);return o},mesh=(p,g,m)=>{let a=new T.Mesh(g,m);p.add(a);return a},M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.87,...o});
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');let g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#294a24');g.addColorStop(.22,'#6f9c40');g.addColorStop(.50,'#416d2b');g.addColorStop(.76,'#7d9e45');g.addColorStop(1,'#2d4c26');c.fillStyle=g;c.fillRect(0,0,512,128);
 for(let i=0;i<68;i++){let x=i*8; c.strokeStyle=i%4===0?'rgba(210,226,137,.34)':'rgba(18,54,21,.24)';c.lineWidth=i%4===0?1.7:1;c.beginPath();c.moveTo(x,64);c.quadraticCurveTo(x+15,29,x+30,0);c.moveTo(x,64);c.quadraticCurveTo(x+15,94,x+30,128);c.stroke()}c.strokeStyle='#b8c278';c.lineWidth=3;c.beginPath();c.moveTo(0,64);c.lineTo(512,64);c.stroke();
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;
 const leaf=M(0xffffff,{map:tex,side:T.DoubleSide,roughness:.82}),leafDark=M(0x809358,{map:tex,side:T.DoubleSide}),twine=M(0xe1c985),rice=M(0xf0ebd0);
 function helical(radius,height,turns=3.1,width=.89){
  const n=144,p=[],uv=[],idx=[];
  for(let j=0;j<=n;j++){let u=j/n,ang=u*turns*2*Math.PI,cy=.46+u*(height-.95),rad=radius*(.84+.105*u+.06*Math.sin(u*Math.PI))+.003*Math.sin(ang*5);
   for(let s of [-1,1]){let y=cy+s*width*.5;p.push(Math.sin(ang)*rad,y,Math.cos(ang)*rad);uv.push(u*turns,(s+1)/2)}if(j<n){let a=j*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return {geo,count:n*6};
 }
 function parcel(radius,height,withHead=false){
  const root=group(world),body=group(root);const {geo,count}=helical(radius,height,withHead?3.25:2.5,withHead?1.08:Math.max(.24,height*.48)),ribbon=mesh(body,geo,leaf);let core=mesh(body,new T.LatheGeometry([new T.Vector2(0,.08),new T.Vector2(radius*.65,.09),new T.Vector2(radius*.75,.28),new T.Vector2(radius*.81,height*.37),new T.Vector2(radius*.78,height-.25),new T.Vector2(radius*.61,height-.07),new T.Vector2(0,height-.06)],32),leafDark);
  const knots=[];for(let y of [height*.22,height*.76]){const t=mesh(body,new T.TorusGeometry(radius*.97,.022+radius*.018,7,36),twine);t.rotation.x=Math.PI/2;t.position.y=y;knots.push(t);let pin=mesh(body,new T.CylinderGeometry(.027,.025,radius*.85,7),twine);pin.rotation.z=1.34;pin.position.set(0,y,radius*.96);knots.push(pin)}
  // folded pointed ends for recognizably Indonesian lontong, not a green pill.
  const ends=[];for(let j=0;j<2;j++){let end=mesh(body,new T.ConeGeometry(radius*.67,radius*.39,4),leafDark);end.position.y=j?height+.015:.08;end.rotation.x=j?0:Math.PI;end.rotation.y=Math.PI/4;ends.push(end)}
  if(withHead)ends[1].visible=false;
  function wrap(u){u=clamp(u);root.visible=u>.005;ribbon.geometry.setDrawRange(0,Math.floor(u*count/6)*6);core.visible=u>.985;knots.forEach(a=>a.visible=u>.94);ends.forEach((a,i)=>a.visible=u>.97&&!(withHead&&i===1))}
  wrap(0);return {root,wrap,body};
 }
 const small=Array.from({length:5},()=>parcel(.31,1.07)),large=[parcel(1.13,3.18,true),parcel(1.27,3.18,true)];
 function cylinder(p,m,rt,rb,h){return mesh(p,new T.CylinderGeometry(rt,rb,h,24),m)}
 const can=group(world);let label=document.createElement('canvas');label.width=256;label.height=128;let lc=label.getContext('2d');lc.fillStyle='#f3e6ca';lc.fillRect(0,0,256,128);lc.fillStyle='#b74838';lc.fillRect(0,10,256,30);lc.fillStyle='#355d8b';lc.fillRect(0,92,256,32);lc.fillStyle='#2c2b27';lc.font='bold 38px Arial';lc.textAlign='center';lc.fillText('SUSU',128,78);let lab=new T.CanvasTexture(label);lab.colorSpace=T.SRGBColorSpace;cylinder(can,M(0xffffff,{map:lab}),.29,.29,.65).position.y=.33;let metal=M(0xb9bfc6,{metalness:.28,roughness:.4});for(let yy of [.02,.65])cylinder(can,metal,.305,.305,.028).position.y=yy;
 const breakfast=group(world);let plate=mesh(breakfast,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.76,0),new T.Vector2(.94,.08),new T.Vector2(.97,.14),new T.Vector2(.80,.18),new T.Vector2(.67,.10),new T.Vector2(0,.09)],36),M(0xf6e4bd));
 for(let j=0;j<4;j++){let p=mesh(breakfast,new T.CylinderGeometry(.25,.25,.17,28),rice);p.position.set((j%2-.5)*.53,.22,Math.floor(j/2)*.42-.18);p.rotation.z=.19*(j-1);let rind=mesh(breakfast,new T.TorusGeometry(.251,.022,6,24),leafDark);rind.rotation.x=Math.PI/2;rind.position.copy(p.position).add(V(0,.04,0))}
 for(let j=0;j<2;j++){let strip=mesh(breakfast,new T.PlaneGeometry(.55,1.15),leaf);strip.rotation.x=-Math.PI/2;strip.rotation.z=.9+j*.8;strip.position.set(-.47+j*.88,.11,.32)}
 // Broad curling ribbon sent from the actual palm. Geometry reused every frame.
 const strands=[];for(let i=0;i<3;i++){let geo=new T.BufferGeometry(),a=new Float32Array(40*2*3),uv=new Float32Array(40*2*2),idx=[];for(let j=0;j<40;j++){uv[j*4]=j/39;uv[j*4+1]=0;uv[j*4+2]=j/39;uv[j*4+3]=1;if(j<39){let n=j*2;idx.push(n,n+2,n+1,n+1,n+2,n+3)}}geo.setAttribute('position',new T.BufferAttribute(a,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);const obj=mesh(world,geo,leaf);obj.frustumCulled=false;strands.push(obj)}
 function fly(a,b,progress,t,power=1){for(let i=0;i<strands.length;i++){let obj=strands[i],pp=clamp(progress-i*.045),start=Math.max(0,pp-.65),d=b.clone().sub(a).normalize();if(pp<=0){obj.visible=false;continue}obj.visible=true;let P=obj.geometry.attributes.position;for(let j=0;j<40;j++){let u=j/39,f=start+(pp-start)*u,center=a.clone().lerp(b,f);center.y+=Math.sin(Math.PI*f)*(.85+i*.26)+.22*Math.sin(t*13+f*8+i);center.z+=.17*Math.sin(f*11+t*4+i);let side=V(-d.z,.32*Math.sin(u*8+t*4+i),d.x).normalize().multiplyScalar((.19+.25*Math.sin(Math.PI*u))*power*(i===0?1:.72));for(let k=0;k<2;k++){let v=center.clone().addScaledVector(side,k?1:-1);P.setXYZ(j*2+k,v.x,v.y,v.z)}}P.needsUpdate=true;obj.geometry.computeVertexNormals()}}
 function reset(){[can,breakfast,...strands].forEach(o=>o.visible=false);small.concat(large).forEach(x=>x.root.visible=false)}
 reset();return {small,large,can,breakfast,fly,reset}
}

