// Mulas power-kit: native prop and stylized fantasy effect assets. No paid media.
function createMulasPowerKit(T,world){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.68,...o}),B=(c,o={})=>new T.MeshBasicMaterial({color:c,...o}),group=(p=world)=>{let g=new T.Group();p.add(g);return g},mesh=(p,g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 const sphere=new T.SphereGeometry(1,22,16),ball=(p,m,x,y,z,sx,sy,sz)=>{let a=mesh(p,sphere,m,x,y,z);a.scale.set(sx,sy,sz);return a},tube=(p,pts,r,m)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(12,pts.length*3),r,7,false),m);
 const rng=(n)=>{let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
 const meatMat=M(0xffffff,{vertexColors:true,roughness:.94}),meatGeo=new T.SphereGeometry(1,40,28),mp=meatGeo.attributes.position,mc=[];
 for(let i=0;i<mp.count;i++){let x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i),n=Math.sin(x*19+y*11)*Math.cos(y*17-z*13)*Math.sin(z*16+x*12),n2=Math.sin(x*43+z*39)*Math.cos(y*36-x*13),r=1+.013*n+.008*n2;mp.setXYZ(i,x*r,y*r,z*r);const base=new T.Color(0xb98259),dark=new T.Color(0x78503a),pale=new T.Color(0xe8c49b);base.lerp(n>0?pale:dark,Math.abs(n)*.34).lerp(dark,Math.max(0,n2)*.12);mc.push(base.r,base.g,base.b)}
 meatGeo.setAttribute('color',new T.Float32BufferAttribute(mc,3));meatGeo.computeVertexNormals();
 function meatball(p,x=0,y=0,z=0,r=.15){const m=mesh(p,meatGeo,meatMat,x,y,z);m.scale.set(r,r*.97,r*1.02);return m}
 const cream=M(0xf8e9d2,{roughness:.28}),rimBlue=M(0x385f77,{roughness:.31}),spice=M(0xc52f15,{roughness:.40}),cracker=M(0xf7b06c,{roughness:.62}),cracker2=M(0xe77934,{roughness:.56}),egg=M(0xffedbd),yolk=M(0xffb22a),leaf=M(0x438838,{roughness:.7}),noodle=M(0xe8c373,{roughness:.48}),oil=M(0xff9324,{roughness:.2,metalness:.03}),spoon=M(0xb9c4cd,{roughness:.19,metalness:.75}),sambal=M(0x95331c,{roughness:.5});
 const soft=document.createElement('canvas');soft.width=soft.height=128;const cc=soft.getContext('2d'),gr=cc.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.33,'rgba(255,255,255,.48)');gr.addColorStop(1,'rgba(255,255,255,0)');cc.fillStyle=gr;cc.fillRect(0,0,128,128);const tex=new T.CanvasTexture(soft);
 function sprite(parent,color,opacity,add=false){let a=new T.Sprite(new T.SpriteMaterial({map:tex,color,opacity,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));parent.add(a);return a}
 function bowl(kind){
  const g=group();g.name='meal_'+kind;const broth=M(kind==='seblak'?0xc34414:0xb99152,{roughness:.24});
  const p=[V(.0,-.17),V(.25,-.17),V(.34,-.13),V(.42,-.05),V(.53,.10),V(.59,.22),V(.60,.25),V(.56,.26),V(.54,.20),V(.49,.08),V(.34,-.05),V(0,-.08)].map(v=>new T.Vector2(v.x,v.y));
  mesh(g,new T.LatheGeometry(p,64),cream);let stripe=mesh(g,new T.TorusGeometry(.565,.019,10,64),rimBlue,0,.226,0);stripe.rotation.x=Math.PI/2;
  mesh(g,new T.CylinderGeometry(.54,.54,.023,48),broth,0,.174,0);
  for(let j=0;j<12;j++){let a=j*2.39996,r=.47*Math.sqrt(rng(j+1));ball(g,oil,r*Math.cos(a),.19,r*Math.sin(a),.025+.02*rng(j+90),.007,.018)}
  if(kind==='bakso'){
   for(let j=0;j<5;j++){const a=j*2.39996,r=j===0?0:.32;meatball(g,r*Math.cos(a),.245,r*Math.sin(a),j===0?.177:.132+.012*rng(j))}
   for(let j=0;j<8;j++){let pts=[];for(let k=0;k<12;k++){let a=k*.43+j*.8;pts.push(V(Math.sin(a)*.35+.04*Math.cos(j),.205+.018*Math.sin(k*1.5+j),Math.cos(a)*.28+.07))}tube(g,pts,.015,noodle)}
   ball(g,sambal,.28,.235,-.29,.09,.04,.095);
  }else{
   for(let j=0;j<9;j++){let a=j*2.39996,r=.36*Math.sqrt(rng(20+j)),x=r*Math.cos(a),z=r*Math.sin(a);const geo=new T.SphereGeometry(1,18,10),p=geo.attributes.position;for(let k=0;k<p.count;k++){let X=p.getX(k),Y=p.getY(k),Z=p.getZ(k);p.setXYZ(k,X*.137,Y*.034+.021*Math.sin(X*4+Z*3),Z*.105)}geo.computeVertexNormals();let o=mesh(g,geo,j%3?cracker:cracker2,x,.245+.03*(j%2),z);o.rotation.set(.12*Math.cos(a),a,.24*Math.sin(a))}
   for(let j=0;j<5;j++){let a=j*2.4;ball(g,egg,.25*Math.cos(a),.245,.25*Math.sin(a),.068,.047,.056);ball(g,yolk,.25*Math.cos(a)+.02,.28,.25*Math.sin(a),.036,.026,.037)}
   for(let j=0;j<7;j++){let a=j*2.12,x=.41*Math.sin(a),z=.41*Math.cos(a);tube(g,[V(x,.25,z),V(x+.06,.29,z+.016),V(x+.13,.235,z+.05)],.022,spice);ball(g,yolk,x+.05,.28,z+.03,.012,.008,.012)}
  }
  for(let j=0;j<14;j++){let a=j*2.4,r=.43*Math.sqrt(rng(72+j));let o=ball(g,leaf,r*Math.cos(a),.24+.035*rng(j),r*Math.sin(a),.043,.017,.022);o.rotation.y=a}
  // Stainless spoon, bowl of spoon inside soup and handle rises outward.
  let sg=group(g);sg.position.set(.26,.23,.16);sg.rotation.y=-.57;ball(sg,spoon,0,-.017,0,.097,.022,.139);tube(sg,[V(0,0,.08),V(0,.035,.23),V(0,.05,.46)],.021,spoon);
  const steam=[];for(let j=0;j<7;j++){let a=sprite(g,0xfff3dd,.1);steam.push(a)}
  g.userData.steam=steam;return g;
 }
 function steamAt(g,t){g.userData.steam.forEach((a,i)=>{let u=((t*.65+i*.143)%1+1)%1;a.position.set(Math.sin(i*2.4+t*1.5)*(.17+.13*u),.28+u*.83,Math.cos(i*2.1+t)*.18);a.scale.setScalar(.18+.27*u);a.material.opacity=.17*Math.sin(Math.PI*u)})}
 // Volume of stylized flame with a tapered curved silhouette and graded heat.
 function flame(parent,i){
  let g=group(parent),geo=new T.SphereGeometry(1,22,22),a=geo.attributes.position,cols=[];
  for(let k=0;k<a.count;k++){let x=a.getX(k),y=a.getY(k),z=a.getZ(k),u=(y+1)*.5,r=1-.61*u;let cx=.30*Math.sin(u*Math.PI*1.2)*Math.pow(u,1.2);a.setXYZ(k,x*.43*r+cx,u*1.67,z*.37*r);let c=new T.Color(u<.42?0xfff176:0xffa127).lerp(new T.Color(0xfa3b0b),Math.pow(u,.72));cols.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();let o=mesh(g,geo,new T.MeshBasicMaterial({vertexColors:true}));o.rotation.y=i*2.39996;let core=ball(g,B(0xffeaa2),0,.27,.04,.21,.36,.18),glow=sprite(g,0xff6810,.44,true);glow.position.y=.54;glow.scale.set(1.55,1.8,1);return g;
 }
 const fireGroup=group(),fire=Array.from({length:13},(_,i)=>flame(fireGroup,i));
 const smoke=Array.from({length:14},()=>sprite(world,0x513343,.24));
 const ember=Array.from({length:46},(_,i)=>ball(world,B([0xffde69,0xff941a,0xff4b10][i%3]),0,0,0,.04,.10,.04));
 const fireTail=Array.from({length:12},()=>sprite(world,0xff6715,.42,true));
 const projectiles=Array.from({length:7},()=>{let g=group();meatball(g,0,0,0,.69);let streak=sprite(g,0xe7b66b,.32,true);streak.scale.set(1.8,.42,1);return g});
 const dust=Array.from({length:28},()=>sprite(world,0xcd9b61,.4));
 const rings=Array.from({length:5},()=>{let m=new T.MeshBasicMaterial({color:0xffd282,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});let a=mesh(world,new T.RingGeometry(.83,1,56),m);a.rotation.x=-Math.PI/2;return a});
 const flashes=Array.from({length:3},()=>sprite(world,0xffdc82,.8,true));
 const fragments=Array.from({length:18},(_,i)=>{let a=mesh(world,new T.DodecahedronGeometry(.14+.03*(i%3),0),M(i%3?0x9b6543:0xe3ab69));return a});
 const redBowl=bowl('seblak'),brownBowl=bowl('bakso'),nodes=[fireGroup,...smoke,...ember,...fireTail,...projectiles,...dust,...rings,...flashes,...fragments,redBowl,brownBowl];
 function reset(){for(let a of nodes)a.visible=false}
 function flameAt(center,dir,t,power=1,travel=0){
  fireGroup.visible=true;fireGroup.position.copy(center);fireGroup.rotation.z=dir*travel*-1.34;
  fire.forEach((a,i)=>{let angle=i*2.399+t*5.5,u=((t*1.4+i*.124)%1+1)%1,r=.44*Math.sqrt(rng(i+10));a.position.set(Math.cos(angle)*r,Math.sin(i*1.9)*.20+u*.24,Math.sin(angle)*r);a.scale.setScalar(power*(.51+.55*Math.sin(Math.PI*u))*(i%4===0?1.28:1));a.rotation.z=.36*Math.sin(angle)+dir*travel*.25;});
  smoke.forEach((a,i)=>{let u=((t*.9+i*.09)%1+1)%1;a.visible=true;a.position.copy(center).add(V(-dir*travel*u*2.2+Math.sin(i*2.4)*u*.5,u*1.2+.35,Math.cos(i*2.4)*u*.54));a.scale.setScalar(.44+u*1.4);a.material.opacity=.18*(1-u)*power});
  ember.forEach((a,i)=>{let u=((t*1.7+i*.073)%1+1)%1;a.visible=true;a.position.copy(center).add(V(Math.cos(i*2.399)*u*1.05-dir*travel*u*1.65,u*1.65,Math.sin(i*2.399)*u*1.10));a.scale.set(.035*(1-u)+.019,.09*(1-u)+.03,.035*(1-u)+.019);a.rotation.z=-dir*.75*travel});
  fireTail.forEach((a,i)=>{a.visible=travel>.04;a.position.copy(center).add(V(-dir*i*.27*travel,-.03*i,.1*Math.sin(i+t*9)));let size=1.5-i*.10;a.scale.set(size*1.6,size,1);a.material.opacity=(1-i/13)*.47*travel});
 }
 function shock(center,p,strength=1){p=T.MathUtils.clamp(p,0,1);if(p<=0||p>=1)return;rings.forEach((a,i)=>{let u=p-i*.08;a.visible=u>0&&u<1;a.position.set(center.x,.09+i*.018,center.z);a.scale.setScalar(.4+u*4.5*strength);a.material.opacity=Math.max(0,(1-u)*.71)});flashes.forEach((a,i)=>{a.visible=p<.42;a.position.copy(center).add(V(0,1.5+i*.18,0));a.scale.setScalar(.8+p*7);a.material.opacity=Math.max(0,(1-p/.42)*.92)});dust.forEach((a,i)=>{let angle=i*2.399,r=.4+p*3.8;a.visible=true;a.position.set(center.x+Math.cos(angle)*r,.12+Math.sin(p*Math.PI)*(.4+.5*rng(i)),center.z+Math.sin(angle)*r);let size=.30+p*.72;a.scale.set(size,size*.55,1);a.material.opacity=.4*(1-p)});fragments.forEach((a,i)=>{a.visible=true;let angle=i*2.4,r=.35+p*2.9;a.position.set(center.x+Math.cos(angle)*r,.18+Math.sin(Math.PI*p)*(1.2+1.9*rng(i)),center.z+Math.sin(angle)*r);a.rotation.set(p*8+i,p*6,i);a.scale.setScalar(Math.max(.02,(1-p)*strength))})}
 function baksoAt(origin,dest,q,t,charge=false){projectiles.forEach((a,i)=>{let u=charge?0:(q-i*.09)/.65;a.visible=charge||u>=0&&u<=1.18;if(!a.visible)return;let p=T.MathUtils.clamp(u,0,1);if(charge){let ang=t*4+i*2.399;a.position.copy(origin).add(V(Math.cos(ang)*(.55+.24*(i%2)),.15+Math.sin(ang)*.55,Math.sin(ang)*.55));a.scale.setScalar(.50+.065*i)}else{let hop=Math.abs(Math.sin(p*Math.PI*2))*(1.7-.85*p);a.position.copy(origin).lerp(dest,p);a.position.y=(1-p)*origin.y+p*.68+hop;a.position.z+=Math.sin(i*2.1)*(.30+.43*p);a.scale.setScalar(.75+.06*i);let hit=Math.pow(Math.max(0,1-Math.abs(Math.sin(p*Math.PI*2))*6),2);a.scale.y*=1-.23*hit;a.scale.x*=1+.13*hit;}a.rotation.set(t*6+i,t*4+i,p*8);});}
 reset();return {redBowl,brownBowl,steamAt,reset,flameAt,baksoAt,shock};
}


