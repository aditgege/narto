// Reusable native alien ocean vessel. Variant 0 floor, variant 1 on Jojo counter.
// Animation is time-sampled; no geometry allocation in the frame loop.
sceneTypes.alienGalon={family:'warung',label:'Galon Samudra',size:[1.16,1.65,1.16],variants:['Di lantai','Di atas etalase'],colors:['#57bacd','#57bacd'],description:'Tabung pemampat samudra. Varian 0 beralas di tanah, 1 di atas etalase Jojo Mart (Y 2.37). Pusaran internal di-update per waktu klip. Gunakan posisi x/z sesuai meja.'};
function buildAlienGalon(T,parent,color='#57bacd',variant=0){
 const root=new T.Group();parent.add(root);root.position.y=variant?2.37:0;
 const basic=(c,opts={})=>new T.MeshBasicMaterial({color:c,...opts});
 const standard=(c)=> new T.MeshStandardMaterial({color:c,roughness:.38,metalness:.27});
 const mesh=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
 const lathe=(g,profile,mat)=>mesh(g,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48),mat);
 const rim=new T.MeshStandardMaterial({color:0x284a62,metalness:.48,roughness:.28});
 const glass=basic(color,{transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
 // Solid two metal bases anchor the vessel in the scene. The glass never occludes the internal ocean.
 lathe(root,[[0,.00],[.51,.00],[.54,.06],[.54,.16],[.47,.22],[0,.22]],rim);
 lathe(root,[[0,1.39],[.43,1.39],[.51,1.49],[.41,1.57],[.26,1.60],[0,1.60]],rim);
 mesh(root,new T.CylinderGeometry(.21,.25,.15,32),standard(0xb78b4b),0,1.64,0);
 lathe(root,[[.43,.17],[.51,.25],[.51,1.19],[.43,1.36],[.35,1.45]],glass);
 const edge=basic(0x80deea,{transparent:true,opacity:.63,depthWrite:false});
 for(const y of [.16,1.43]){const ring=mesh(root,new T.TorusGeometry(.49,.025,8,48),edge,0,y,0);ring.rotation.x=Math.PI/2;}
 const inside=new T.Group();root.add(inside);const liquid=new T.Group();inside.add(liquid);
 const water=mesh(liquid,new T.CylinderGeometry(.455,.455,.46,48,1,true),basic(0x187996,{transparent:true,opacity:.72,depthWrite:false}),0,.40,0);
 const surfGeo=new T.CircleGeometry(.455,48),a=surfGeo.attributes.position,orig=Float32Array.from(a.array);
 const surf=mesh(liquid,surfGeo,basic(0x69d8d5,{transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false}),0,.63,0);surf.rotation.x=-Math.PI/2;
 const waves=[];for(let k=0;k<3;k++){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(73*3),3));const line=new T.Line(geo,new T.LineBasicMaterial({color:k===0?0xf1f9e4:0x90ece7,transparent:true,opacity:.74}));inside.add(line);waves.push(line);}
 const bubbles=new T.Group();inside.add(bubbles);for(let i=0;i<22;i++)mesh(bubbles,new T.SphereGeometry(.024+(i%4)*.008,8,6),basic(i%3===0?0xe9ffef:0x61dce8,{transparent:true,opacity:.82}),0,0,0);
 for(let i=0;i<3;i++){const m=mesh(root,new T.BoxGeometry(.045,1.18,.055),standard(0xa7d9db),.49*Math.sin(i*Math.PI*2/3),.81,.49*Math.cos(i*Math.PI*2/3));m.rotation.y=i*Math.PI*2/3;}
 const plaque=new T.Group();root.add(plaque);plaque.position.set(0,.94,-.515);plaque.rotation.y=Math.PI;
 mesh(plaque,new T.BoxGeometry(.44,.26,.034),standard(0x30465b));
 // Hieroglyphs: geometric, non-legible, alien maker's mark.
 for(let i=0;i<4;i++){const m=mesh(plaque,new T.TorusGeometry(.032,.007,4,12),basic(0xffd7a0),-.15+i*.1,.03,.022);m.rotation.z=i*.4;}
 mesh(plaque,new T.BoxGeometry(.31,.025,.022),basic(0xf0bc69),0,-.048,.025);
 const glow=new T.PointLight(0x56dbe9,.0,4.6,1.5);root.add(glow);glow.position.set(0,.83,0);
 parent.userData.alienGalon={root,water,surf,orig,waves,bubbles,inside,glow};
 updateAlienGalon(parent,0,.22);return root;
}
function updateAlienGalon(parent,t,energy=.35){
 const g=parent.userData.alienGalon;if(!g)return;
 const a=g.surf.geometry.attributes.position;
 for(let i=0;i<a.count;i++){const x=g.orig[i*3],y=g.orig[i*3+1],r=Math.hypot(x,y);a.setZ(i,.035*Math.sin(11*r-4*t)+.030*energy*Math.sin(Math.atan2(y,x)*3+t*6));}a.needsUpdate=true;
 for(let j=0;j<g.waves.length;j++){const a=g.waves[j].geometry.attributes.position;for(let i=0;i<a.count;i++){const u=i/(a.count-1),th=u*Math.PI*3.4+t*(1.9+energy*3)+j*2.09,r=.09+.35*u;const y=.54+.10*Math.sin(th*2+t*4)+energy*.68*(1-u);a.setXYZ(i,r*Math.cos(th),y,r*Math.sin(th));}a.needsUpdate=true;}
 g.bubbles.children.forEach((m,i)=>{const f=(i*.217+t*(.3+energy*.36))%1,th=i*2.4+t*2.3;m.position.set(Math.cos(th)*(.10+.28*f),.28+.97*f,Math.sin(th)*(.10+.28*f));m.scale.setScalar(Math.sin(Math.PI*f)*.8+.25)});
 g.glow.intensity=.18+energy*1.2;
}
