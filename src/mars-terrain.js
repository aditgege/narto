/* Reusable Mars landscape, entirely deterministic geometry.
 * Coordinates use Studio units; the complete editing square (+/-24)
 * and maximal normal prop overhang remain at the original y=0 contact plane.
 * No external textures, AI requests or network assets.
 */
function buildMarsTerrain(T){
 const root=new T.Group(); root.name='Mars terrain'; root.visible=false;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 let seed=41239;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const hash=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
 function noise(x,z){let a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)}
 const fb=(x,z)=>noise(x*.105,z*.105)*.54+noise(x*.25+14,z*.25-7)*.30+noise(x*.57,z*.57)*.16;
 const basins=[[-52,11,10.0],[48,-14,9.2],[13,-59,13],[-17,60,10]];
 const mesaHills=[[-44,-44,15,9,8],[49,-47,17,9,7],[-62,32,16,12,7],[51,40,16,10,8],[-12,-76,23,14,8],[60,-3,13,9,5],[12,78,25,17,9]];
 function height(x,z){
  const edge=smooth(36,44,Math.max(Math.abs(x),Math.abs(z)));
  if(edge===0)return -.018;
  let h=(fb(x,z)-.50)*3.05+1.0*Math.sin(x*.115+z*.045)*Math.sin(z*.105);
  for(const [cx,cz,rx,rz,hh] of mesaHills){const d=Math.hypot((x-cx)/rx,(z-cz)/rz);h+=hh*(1-smooth(.35,1.1,d))}
  for(const [cx,cz,r] of basins){const d=Math.hypot(x-cx,z-cz)/r;h+=2.2*Math.exp(-Math.pow((d-.98)/.19,2))-3.6*(1-smooth(.28,.85,d))}
  return -.018+edge*h;
 }
 const base=new T.Color('#a96449'),light=new T.Color('#cb9271'),dark=new T.Color('#75483a');
 function tint(x,z,y){
  const v=fb(x+23,z+5),strata=.5+.5*Math.sin((z+.22*x)*.26+noise(x*.16,z*.16)*4.7);
  const c=base.clone().lerp(v>.5?light:dark,Math.abs(v-.5)*1.65);
  c.lerp(light,.12*strata);if(y>2)c.lerp(dark,smooth(2,9,y)*.23);
  for(const [cx,cz,r] of basins){const d=Math.hypot(x-cx,z-cz)/r;if(d<1.2&&Math.max(Math.abs(x),Math.abs(z))>39)c.lerp(dark,(1-smooth(.25,1.16,d))*.40)}
  return c;
 }
 // Irregular mesh lattice so there is no repeating tile pattern.
 const count=126,extent=113,dx=extent*2/count;
 const pos=[],col=[],indices=[];
 for(let j=0;j<=count;j++)for(let i=0;i<=count;i++){
  const x=-extent+i*dx+(i===0||i===count?0:(rnd()-.5)*dx*.68),z=-extent+j*dx+(j===0||j===count?0:(rnd()-.5)*dx*.68),y=height(x,z);
  pos.push(x,y,z);const c=tint(x,z,y);col.push(c.r,c.g,c.b);
 }
 for(let j=0;j<count;j++)for(let i=0;i<count;i++){let a=j*(count+1)+i,b=a+1,c=a+count+1,d=c+1;
  if((i+j)%2===0)indices.push(a,c,b,b,c,d);else indices.push(a,c,d,a,d,b);
 }
 const ground=new T.BufferGeometry();ground.setAttribute('position',new T.Float32BufferAttribute(pos,3));ground.setAttribute('color',new T.Float32BufferAttribute(col,3));ground.setIndex(indices);ground.computeVertexNormals();
 const terrain=new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:false}));terrain.name='Mars regolith surface';root.add(terrain);
 const far=new T.Mesh(new T.PlaneGeometry(600,600),new T.MeshStandardMaterial({color:'#a96449',roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-5.5;far.name='Mars distant floor';root.add(far);
 // Weathered strata: irregular tapered shelves, not cubes or repeated tiles.
 const bandColors=['#865044','#a2614b','#ba7959','#d59a73','#a6664d'].map(c=>new T.Color(c));
 function mesa(cx,cz,rx,rz,h,angle){
   let sides=11;const g=new T.BufferGeometry(),p=[],c=[],f=[],levels=[0,.13,.28,.34,.54,.61,.80,1],widths=[1,.97,.91,.89,.81,.79,.70,.66];
   const y0=height(cx,cz)-.9,per=Array.from({length:sides},()=>.83+rnd()*.30);
   for(let j=0;j<levels.length;j++)for(let i=0;i<sides;i++){
     const a=angle+i*Math.PI*2/sides,d=per[i]*widths[j];
     const x=cx+Math.cos(a)*rx*d,z=cz+Math.sin(a)*rz*d;
     p.push(x,j===0?height(x,z)-.18:y0+h*levels[j]+(rnd()-.5)*.29,z);
     let shade=bandColors[j%bandColors.length].clone().multiplyScalar(.93+rnd()*.12);c.push(shade.r,shade.g,shade.b);
   }
   for(let j=0;j<levels.length-1;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides,cc=a+sides,d=b+sides;f.push(a,cc,b,b,cc,d)}
   const top=p.length/3;p.push(cx,y0+h+.06,cz);const t=bandColors[3];c.push(t.r,t.g,t.b);for(let i=0;i<sides;i++)f.push(top,(levels.length-1)*sides+(i+1)%sides,(levels.length-1)*sides+i);
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(f);g.computeVertexNormals();
   root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide})));
 }
 [[-46,-43,8.5,5.7,7,.17],[-56,-45,6.6,4.4,5,.69],[49,-46,8.8,6.4,8,.4],[57,-38,5.1,4,4.2,.7],[-60,33,7.6,5.1,6,0],[51,43,8.7,6.2,6.8,.1],[58,48,6.3,4.4,4.6,.3],[-16,-72,11,7,9,.8]].forEach(a=>mesa(...a));
 // Dust fans and dark iron seams sit below the character's feet.
 const patchPos=[],patchColors=[];
 function patch(x,z,rx,rz,rot,color){
  const y=-.0135,co=Math.cos(rot),si=Math.sin(rot),n=8;
  const ring=[];for(let i=0;i<n;i++){const a=i*2*Math.PI/n,r=.66+rnd()*.34;const u=Math.cos(a)*rx*r,v=Math.sin(a)*rz*r;ring.push([x+u*co-v*si,y,z+u*si+v*co])}
  const mid=tint(x,z,y).lerp(color,.36),outside=tint(x,z,y).lerp(color,.04);
  for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n];patchPos.push(x,y,z,...b,...a);patchColors.push(mid.r,mid.g,mid.b,outside.r,outside.g,outside.b,outside.r,outside.g,outside.b)}
 }
 for(let i=0;i<125;i++){const x=(rnd()-.5)*65,z=(rnd()-.5)*65;patch(x,z,1.0+rnd()*3.5,.45+rnd()*1.3,-.43+rnd()*.9,i%3?light:dark)}
 for(const [x,z,rx,rz,a] of [[-24,18,7,4,.2],[-15,-23,8,3,-.55],[21,16,8,3,.7],[20,-22,6,5,.1],[-31,-2,6,3,1.6],[5,29,8,3,-.25]])patch(x,z,rx,rz,a,dark);
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(patchPos,3));pg.setAttribute('color',new T.Float32BufferAttribute(patchColors,3));pg.computeVertexNormals();root.add(new T.Mesh(pg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})));
 // Pebbles are one instanced draw call. Inside the build zone they are
 // flattened as surface granules, never collide with footprints.
 const pebbleGeo=new T.IcosahedronGeometry(1,0),pebbles=new T.InstancedMesh(pebbleGeo,new T.MeshStandardMaterial({roughness:1,flatShading:true}),2650);
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),vp=new T.Vector3(),vs=new T.Vector3();
 for(let i=0;i<2650;i++){
  const near=i<1250;let x,z;
  if(near){x=(rnd()-.5)*68;z=(rnd()-.5)*68}
  else {const a=rnd()*Math.PI*2,r=40+rnd()*51;x=Math.sin(a)*r;z=Math.cos(a)*r;if(i%3===0){const clusters=[[-46,-29],[49,26],[-42,22],[39,-41],[6,-53],[28,52]];const d=clusters[i%clusters.length];x=d[0]+(rnd()-.5)*15;z=d[1]+(rnd()-.5)*15;}if(Math.max(Math.abs(x),Math.abs(z))<38){if(Math.abs(x)>Math.abs(z))x=Math.sign(x)*42;else z=Math.sign(z)*42}}
  const r=near?.025+rnd()*.09:.10+Math.pow(rnd(),2.8)*1.55,s=near?.012+rnd()*.028:r*(.47+rnd()*.36),y=height(x,z);
  vp.set(x,y+(near?-.002:s*.40),z);vs.set(r,s,r*(.7+rnd()*.5));e.set(0,rnd()*6.28,near?0:(rnd()-.5)*.45);q.setFromEuler(e);m.compose(vp,q,vs);pebbles.setMatrixAt(i,m);
  pebbles.setColorAt(i,new T.Color(i%5===0?'#d2a184':i%4===0?'#805044':'#a76b51').multiplyScalar(.86+rnd()*.20));
 }pebbles.instanceMatrix.needsUpdate=true;root.add(pebbles);
 root.userData.surfaceHeight=height;return root;
}
