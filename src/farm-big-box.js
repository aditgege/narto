// One continuous sealed carton. No exposed body, hands, feet or face.
function createFarmBigBox(T,world){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),root=new T.Group();world.add(root);
 const carton=new T.Group();root.add(carton);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.9,...o});
 const paper=M(0xb78e60),tape=M(0xd4b685,{roughness:.62}),crease=M(0x8c6744),ink=M(0x705b46),wood=M(0x94673b),steel=M(0x64747d,{metalness:.3,roughness:.45});
 const mesh=(p,g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const W=2.48,H=4.65,D=2.15;
 box(carton,paper,0,H/2,0,W,H,D);
 // The one box has real top folds and tape, not humanoid shapes.
 box(carton,crease,0,H+.003,0,.026,.012,D);
 box(carton,tape,0,H+.016,0,.27,.025,D+.022);
 for(const s of [-1,1]){box(carton,tape,0,H-.46,s*(D/2+.013),.27,.95,.024);box(carton,crease,s*(W/2+.009),H/2,.70,.014,H-.14,.025);box(carton,crease,0,.17,s*(D/2+.008),W-.14,.025,.018);}
 box(carton,tape,-.58,1.12,D/2+.014,.78,.44,.018);
 for(let i=0;i<9;i++)box(carton,ink,-.83+i*.052,1.12,D/2+.026,i%3===0?.027:.013,.24,.012);
 for(let i=0;i<3;i++)box(carton,crease,.77,.38+i*.11,D/2+.016,.34,.018,.014);
 // Hoe shaft emerges from under the carton; no visible anatomy.
 const tool=new T.Group();root.add(tool);mesh(tool,new T.CylinderGeometry(.055,.075,2.36,12),wood,0,.38,0);
 box(tool,steel,0,1.56,.21,.61,.13,.54);box(tool,steel,0,1.60,.46,.64,.05,.08);
 function work(t,mode='work',q=0){
  const phase=((t*1.12)%1+1)%1,cy=phase<.58?phase/.58:(1-phase)/.42, lift=mode==='work'?Math.max(0,Math.sin(Math.PI*.5*cy))**1.3:0;
  const wave=mode==='wave'?Math.sin(Math.PI*q)*Math.sin(q*10):0;
  carton.position.y=.11+.07*lift;carton.rotation.set(.035+.055*lift, .014*Math.sin(t*3)*lift, .028*lift+.065*wave);
  let angle=1.73-.82*lift;tool.position.set(-.10,.43+.32*lift,.99);tool.quaternion.setFromUnitVectors(V(0,1,0),V(0,Math.cos(angle),Math.sin(angle)));
  if(mode==='wave'){tool.position.set(-.10,.43,.99);tool.quaternion.setFromUnitVectors(V(0,1,0),V(.30*wave,.15,.95).normalize());}
  return {max:0,phase,lift};
 }
 return {root,work,head:carton,torso:carton,tool,carton};
}
